# Travio GPS

Marketing site and admin CMS for **Travio** — Thatcham-certified GPS trackers for
supercars, luxury SUVs, motorhomes, caravans and motorcycles.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript**, **Tailwind CSS**, **shadcn/ui** (Radix primitives)
- **Supabase** — Postgres, auth, storage and edge functions
- **GSAP ScrollTrigger**, **Lenis**, **Framer Motion** for motion
- Deployed on **Vercel**

## Getting started

```sh
npm install
npm run dev
```

The dev server runs at <http://localhost:3000>.

### Environment

Copy `.env.example` to `.env.local` and fill in your Supabase project values:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key |
| `NEXT_PUBLIC_SUPABASE_PROJECT_ID` | Supabase project ref |

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |

## Layout

```
src/app/              Routes. Page files hold `metadata`; markup lives in components.
src/app/admin/        Admin CMS, gated behind Supabase auth + the `is_staff` RPC.
src/components/pages/ Page bodies for the public marketing site.
src/components/ui/    shadcn/ui primitives.
src/integrations/     Supabase client and generated database types.
supabase/migrations/  Database schema.
supabase/functions/   Edge functions (AI content generator, market analyser).
```

## Database

The schema lives in `supabase/migrations`. Note that
`20261209120000_purge_estate_schema.sql` removes the legacy estate-agency tables
this project was originally forked from and re-shapes `leads` around vehicles.
It is destructive — back the project up before applying it:

```sh
supabase db push
```

After any schema change, regenerate the types:

```sh
supabase gen types typescript --project-id <project-ref> > src/integrations/supabase/types.ts
```
