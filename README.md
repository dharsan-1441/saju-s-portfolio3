# Saju's Little Universe

A public, shared journal and NEET study companion built with React, TypeScript, Vite, and Supabase.

## Important: shared public data

There is no sign-in. Anyone who can open the website can view, add, edit, and delete the same notes, study records, wishes, and messages. Do not put private, sensitive, or identifying information in this app.

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project's API settings. Never put a service-role key in frontend code.
3. For a new database, run the SQL files in `supabase/migrations/` in filename order in the Supabase SQL editor.
4. Run `npm install`, then `npm run dev`.

The database policies intentionally allow anonymous visitors to read and modify shared records. This is required for the no-login public site; it is not appropriate for private data.

### Convert an existing private database

If you already applied the earlier private schema, run `supabase/migrations/20261208100000_make_shared_public.sql` in the SQL editor. It removes the account allowlist and per-user ownership columns while retaining the existing records, which then become visible and editable to anyone using the app. Make a database backup first if you may want to restore the previous access model.

## Deploy to Vercel

1. Import this repository into Vercel and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for the Production (and Preview, if needed) environment.
2. Use the defaults: build command `npm run build`, output directory `dist`.
3. Deploy. The app does not use authentication redirects; Vite serves it at `/`. The included service worker and manifest provide install support and an offline fallback.

Only the Supabase URL and public anon key belong in frontend environment variables. Never expose the service-role key in Vercel `VITE_` variables.
