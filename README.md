# Saju's Little Universe

A no-login public journal and NEET study companion built with React, TypeScript, Vite, and Supabase.

## Public data warning

This site is intentionally unrestricted. Anyone who can reach the site can read, insert, edit, and delete records in all eight app tables: `subject_progress`, `revision_schedule`, `wishes`, `study_tasks`, `mock_tests`, `personal_messages`, `notes`, and `folders`. Do not store private, sensitive, or identifying information.

## Supabase setup

The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from its Vite environment. Copy `.env.example` to `.env.local` for local development and set both values from the Supabase project's API settings. The frontend uses only the public publishable/anon key; never put a service-role key or database password in frontend code or a `VITE_` variable.

### Apply the SQL migrations

In the Supabase Dashboard, open **SQL Editor → New query**.

- If the app tables already exist, run the complete [`20261208190000_public_anon_access.sql`](./supabase/migrations/20261208190000_public_anon_access.sql) migration.
- For a new Supabase database, first run [`20261208120000_secure_user_data.sql`](./supabase/migrations/20261208120000_secure_user_data.sql) to create the tables, then run [`20261208190000_public_anon_access.sql`](./supabase/migrations/20261208190000_public_anon_access.sql) to enable public anonymous access.

These migrations preserve existing records and the notes-to-folders relationship. The public-access migration makes `user_id` nullable for anonymous inserts but keeps the existing column and foreign keys. It replaces existing table policies with `anon`/`authenticated` CRUD policies and grants the necessary table privileges.

The older `20261208000000_initial_schema.sql` and `20261208100000_make_shared_public.sql` files are superseded no-ops; do not use them to provision the database.

### Vercel deployment

1. Import the repository into Vercel.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's Production environment (and Preview if used).
3. Use build command `npm run build` and output directory `dist`.
4. Redeploy after setting or changing environment variables.

The app has no authentication flow or redirect configuration. Public table access is granted by the migration; confirm that the `public` schema is exposed in Supabase API settings.
