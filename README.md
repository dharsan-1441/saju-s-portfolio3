# Saju's Little Universe

A private, mobile-first journal and NEET study companion built with React, TypeScript, Vite, and Supabase.

## Supabase setup

The app expects these Vite environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Copy `.env.example` to `.env.local` for local development and set both values from the Supabase project's API settings. The frontend uses only the public anon/publishable key; never put a service-role key or database password in frontend code or a `VITE_` variable.

### Apply the database schema

In the Supabase Dashboard, open **SQL Editor → New query**, paste the complete contents of [`supabase/migrations/20261208120000_secure_user_data.sql`](./supabase/migrations/20261208120000_secure_user_data.sql), and run it. This is a standalone, repeatable migration: it creates any missing tables and indexes, adds ownership columns when migrating an existing schema, enables RLS, and replaces existing app-table policies with authenticated per-user policies. It does not delete table records.

Do not run the superseded `20261208100000_make_shared_public.sql` migration. It is intentionally a no-op in this source tree.

If the database already contains records created while the site was public, the migration preserves them with `user_id = NULL`. RLS deliberately keeps these legacy records inaccessible until you assign them to the intended account. Back up the database, create Saju's account, then replace the placeholder UUID below and run the statements for the tables whose old data should be retained:

```sql
update public.folders set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.notes set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.study_tasks set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.subject_progress set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.revision_schedule set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.mock_tests set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.wishes set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
update public.personal_messages set user_id = 'SAJU_AUTH_USER_UUID' where user_id is null;
```

To find an account UUID, use **Authentication → Users** in the Supabase Dashboard. Only assign the legacy records to an account if that person should own all previously public content.

### Configure authentication

Create Saju's user in **Authentication → Users → Add user**. Keep public sign-ups disabled unless you explicitly want to add sign-up functionality. The current app supports email/password sign-in and sign-out; account creation and password management are handled in Supabase Dashboard. Add local and deployed app URLs to **Authentication → URL Configuration → Redirect URLs**.

## Vercel deployment

1. Import the repository into Vercel.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's Production environment (and Preview if used).
3. Use build command `npm run build` and output directory `dist`.
4. Add the final HTTPS domain to Supabase **Authentication → URL Configuration → Site URL and Redirect URLs**.
5. Redeploy after setting or changing environment variables.

Notes, folders, study tasks, subject progress, revisions, mock tests, wishes, and personal messages are scoped to the signed-in user by both frontend filters and database RLS policies.
