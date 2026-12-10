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

Both migrations, in filename order:

| File | Effect |
|---|---|
| `20261209120000_purge_estate_schema.sql` | Drops the estate schema, re-points `lead_type` |
| `20261209160000_fleet_lead_fields.sql` | Adds the fleet lead columns. Additive only |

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

- **`src/app/admin/leads/page.tsx`** renders eleven columns that do not exist
  (`vehicle_make`, `vehicle_model`, `vehicle_year`, `vehicle_value`,
  `vehicle_type`, `keyless_entry`, `overnight_storage`, `existing_tracker`,
  `installation_address`, `installation_postcode`, `preferred_contact_time`).
  It survives today only because it selects `*`, so they come back undefined
  and render blank. After the purge they will still not exist: the purge no
  longer creates them, because they describe the consumer product. Replace
  them with the fleet columns.

- **`src/components/pages/GetQuotePage.tsx`** currently writes the fleet
  answers into `leads.message` as text, and sends `lead_type: 'enquiry'`,
  because that is all production supports. Once both migrations are applied
  it can write `company_name`, `fleet_size`, `industry`,
  `fleet_vehicle_types`, `products_interested` and `current_provider`
  directly, and use `lead_type: 'quote'`. The message summary can stay as a
  readable fallback.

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
- all three SQL files parse against the real PostgreSQL grammar (`pglast`)

Not checked:

- the SQL has never been executed, against this database or any other.
  There is no Postgres, Docker or Supabase CLI on this machine, so it has
  been parsed but not run. Apply it to a branch or a restored copy first if
  you want certainty before touching production.
- row counts. They are unreadable from here, which is what the preflight is for.
