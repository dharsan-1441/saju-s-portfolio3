-- Allow the no-login app to use the existing shared tables through Supabase's
-- publishable/anon key. Existing rows and table relationships are preserved.

do $$
declare
  target_table text;
  policy_name text;
begin
  foreach target_table in array array[
    'subject_progress',
    'revision_schedule',
    'wishes',
    'study_tasks',
    'mock_tests',
    'personal_messages',
    'notes',
    'folders'
  ]
  loop
    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and information_schema.columns.table_name = target_table
        and column_name = 'user_id'
    ) then
      execute format(
        'alter table public.%I alter column user_id drop not null',
        target_table
      );
      execute format(
        'alter table public.%I drop constraint if exists %I',
        target_table,
        target_table || '_user_id_required'
      );
    end if;

    for policy_name in
      select existing_policy.policyname
      from pg_policies as existing_policy
      where existing_policy.schemaname = 'public'
        and existing_policy.tablename = target_table
    loop
      execute format('drop policy %I on public.%I', policy_name, target_table);
    end loop;
  end loop;
end;
$$;

-- Folder ownership is no longer a security boundary. The existing foreign key
-- still guarantees that a note's folder_id references a real folder.
create or replace function public.ensure_note_folder_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  return new;
end;
$$;

create policy "Public access to subject_progress" on public.subject_progress
for all to anon, authenticated using (true) with check (true);

create policy "Public access to revision_schedule" on public.revision_schedule
for all to anon, authenticated using (true) with check (true);

create policy "Public access to wishes" on public.wishes
for all to anon, authenticated using (true) with check (true);

create policy "Public access to study_tasks" on public.study_tasks
for all to anon, authenticated using (true) with check (true);

create policy "Public access to mock_tests" on public.mock_tests
for all to anon, authenticated using (true) with check (true);

create policy "Public access to personal_messages" on public.personal_messages
for all to anon, authenticated using (true) with check (true);

create policy "Public access to notes" on public.notes
for all to anon, authenticated using (true) with check (true);

create policy "Public access to folders" on public.folders
for all to anon, authenticated using (true) with check (true);

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.subject_progress,
  public.revision_schedule,
  public.wishes,
  public.study_tasks,
  public.mock_tests,
  public.personal_messages,
  public.notes,
  public.folders
to anon, authenticated;

notify pgrst, 'reload schema';
