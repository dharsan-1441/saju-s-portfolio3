drop policy if exists "Users manage their own notes" on public.notes;
drop policy if exists "Users manage their own folders" on public.folders;
drop policy if exists "Users manage their own study tasks" on public.study_tasks;
drop policy if exists "Users manage their own subject progress" on public.subject_progress;
drop policy if exists "Users manage their own revisions" on public.revision_schedule;
drop policy if exists "Users manage their own mock tests" on public.mock_tests;
drop policy if exists "Users manage their own wishes" on public.wishes;
drop policy if exists "Users manage their own personal messages" on public.personal_messages;
drop policy if exists "Anyone can manage notes" on public.notes;
drop policy if exists "Anyone can manage folders" on public.folders;
drop policy if exists "Anyone can manage study tasks" on public.study_tasks;
drop policy if exists "Anyone can manage subject progress" on public.subject_progress;
drop policy if exists "Anyone can manage revisions" on public.revision_schedule;
drop policy if exists "Anyone can manage mock tests" on public.mock_tests;
drop policy if exists "Anyone can manage wishes" on public.wishes;
drop policy if exists "Anyone can manage personal messages" on public.personal_messages;

drop table if exists public.profiles;
drop function if exists public.is_authorized_user();
drop schema if exists private cascade;

alter table public.notes drop column if exists user_id cascade;
alter table public.folders drop column if exists user_id cascade;
alter table public.study_tasks drop column if exists user_id cascade;
alter table public.subject_progress drop column if exists user_id cascade;
alter table public.revision_schedule drop column if exists user_id cascade;
alter table public.mock_tests drop column if exists user_id cascade;
alter table public.wishes drop column if exists user_id cascade;
alter table public.personal_messages drop column if exists user_id cascade;

alter table public.folders drop constraint if exists folders_user_id_name_key;
alter table public.subject_progress drop constraint if exists subject_progress_user_id_subject_key;
alter table public.personal_messages drop constraint if exists personal_messages_user_id_slug_key;

create unique index if not exists folders_name_key on public.folders (name);
create unique index if not exists subject_progress_subject_key on public.subject_progress (subject);
create unique index if not exists personal_messages_slug_key on public.personal_messages (slug);

create policy "Anyone can manage notes" on public.notes
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage folders" on public.folders
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage study tasks" on public.study_tasks
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage subject progress" on public.subject_progress
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage revisions" on public.revision_schedule
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage mock tests" on public.mock_tests
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage wishes" on public.wishes
for all to anon, authenticated using (true) with check (true);
create policy "Anyone can manage personal messages" on public.personal_messages
for all to anon, authenticated using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.notes,
  public.folders,
  public.study_tasks,
  public.subject_progress,
  public.revision_schedule,
  public.mock_tests,
  public.wishes,
  public.personal_messages
to anon, authenticated;

create index if not exists notes_updated_idx on public.notes (updated_at desc);
create index if not exists study_tasks_created_idx on public.study_tasks (created_at desc);
create index if not exists revisions_date_idx on public.revision_schedule (revision_date);
create index if not exists mock_tests_date_idx on public.mock_tests (test_date desc);
