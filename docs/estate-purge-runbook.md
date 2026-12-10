# Estate purge runbook

Takes the database from the inherited estate-agency schema to the one
the site actually needs. Nothing here has been run.

## Why this is needed

`src/integrations/supabase/types.ts` describes a database that does not
exist. It declares `vehicle_make`, `vehicle_type`, `installation_postcode`
and `preferred_contact_time`, and `lead_type` values of `quote` and `demo`.
Probing the live REST API shows none of them are real. Production still has
`property_id`, `valuation_address`, and `lead_type` of
`enquiry | general | valuation | viewing`.

The types were generated as though the purge had already run. The effect is
that wrong code compiles and then fails at runtime: that is exactly how the
quote form failed its first live submission, with a 400.

## Important: you cannot judge this from the app

Every estate table reports **zero rows** through the anon key, because row
level security hides them. That reading is not trustworthy. We know it is
wrong, because `leads` also reports zero while provably containing rows.

Only the SQL editor (service role) sees real counts. Use the preflight.

## Order

### 1. Back up

Dashboard → Database → Backups → take a manual backup. Wait for it to finish.
The purge drops seven tables; without this there is no way back.

### 2. Preflight

Run `supabase/scripts/preflight_estate_purge.sql` in the SQL editor. It is
read only. It reports:

- how many rows each table being dropped holds
- which leads reference a property, and the spread of `lead_type`
- anything still depending on the estate enums
- how many storage objects will be deleted

If anything there matters, export it before going further.

### 3. Apply

All three migrations, in filename order:

| File | Effect |
|---|---|
| `20261209120000_purge_estate_schema.sql` | Drops the estate schema, re-points `lead_type` |
| `20261209160000_fleet_lead_fields.sql` | Adds the fleet lead columns. Additive only |
| `20261210120000_private_lead_fields.sql` | Adds the private vehicle lead columns. Additive only |

**Apply the two lead-field migrations together.** `src/lib/leads.ts` writes
one row containing the contact fields, `preferred_contact_time` and whichever
detail set the enquiry needs. PostgREST rejects an insert naming any column
that does not exist, so with only one of the two applied every enquiry falls
back to the summary-in-`message` path. Nothing is lost when that happens, but
neither audience gets typed columns until both are in place.

```bash
supabase db push
```

`db push` wraps each migration in a transaction, so a failure rolls that
migration back rather than leaving the schema half-converted. If you run the
SQL by hand in the editor instead, wrap it yourself in `BEGIN; ... COMMIT;`.

**The guard.** The purge refuses to run while the estate tables hold data.
That is deliberate, because nobody can tell from the application whether
they are empty. Once you have a backup and have read the preflight:

```sql
BEGIN;
SET LOCAL travio.confirm_purge = 'yes';
-- paste the migration here
COMMIT;
```

**The enums are dropped without `CASCADE`.** If something still depends on
`property_type` or its siblings, the migration stops and tells you, instead
of quietly dropping a column you did not know about. Preflight query 4 lists
those dependencies in advance.

### 4. Regenerate the types

This is the step that stops the problem recurring. Until it runs, the types
still describe the old fiction.

```bash
supabase gen types typescript --project-id <project-id> > src/integrations/supabase/types.ts
```

Then `npx tsc --noEmit -p tsconfig.app.json`. Expect errors, and treat them
as the point of the exercise: each one is code written against a column that
was never there.

### 5. Code that needs to follow

Known already, from reading the current source:

Nothing, as of the code in this repository. Both items that used to sit here
have been done, and done so that they work either side of the migrations
rather than only after them:

- **`src/app/admin/leads/page.tsx`** no longer renders the eleven columns
  that never existed. It reads through `selectLeads`, which asks for the
  detail columns and silently drops them if the database refuses, and it
  shows a Vehicle & Risk block or a Fleet & Requirements block depending on
  what came back. Before the migrations it shows a line telling the reader
  the details are in the message instead.

- **`src/components/pages/GetQuotePage.tsx`** and `/book-demo` both go
  through `submitLead`, which tries the typed columns first and falls back
  to the summary. They need no edit when the migrations land: the next
  enquiry simply arrives in columns.

So after applying, the only required step is regenerating the types above.
Confirm the switch happened by submitting an enquiry and checking that
`vehicle_category` is populated rather than `NULL`.

### 6. Verify

```sql
SELECT column_name FROM information_schema.columns
WHERE table_schema='public' AND table_name='leads' ORDER BY 1;

SELECT enumlabel FROM pg_enum e
JOIN pg_type t ON t.oid = e.enumtypid
WHERE t.typname = 'lead_type' ORDER BY 1;

SELECT to_regclass('public.properties') AS should_be_null;
```

Then submit a real enquiry through `/get-quote` and confirm it arrives.

## What has been checked, and what has not

Checked:

- every table and column the migration touches exists, probed against the
  live REST API
- the live `lead_type` enum is `enquiry | general | valuation | viewing`
- `visitor_sessions.pages_viewed` already exists, so the migration folds
  `properties_viewed` into it rather than dropping the contents
- all four SQL files parse against the real PostgreSQL grammar (`pglast`)
- none of the seven columns `20261210120000_private_lead_fields.sql` adds
  exists on the live database today, so `ADD COLUMN IF NOT EXISTS` creates
  all of them rather than silently skipping one with a different type

Not checked:

- the SQL has never been executed, against this database or any other.
  There is no Postgres, Docker or Supabase CLI on this machine, so it has
  been parsed but not run. Apply it to a branch or a restored copy first if
  you want certainty before touching production.
- row counts. They are unreadable from here, which is what the preflight is for.
