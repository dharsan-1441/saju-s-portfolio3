create extension if not exists pgcrypto;

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  category text not null default 'Random Thoughts',
  tags text[] not null default '{}',
  folder_id uuid references public.folders(id) on delete set null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  target_time time not null,
  completed boolean not null default false,
  completed_at timestamptz,
  task_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.subject_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  completed integer not null default 0 check (completed >= 0),
  total integer not null default 0 check (total >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.revision_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter text not null,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  revision_date date not null,
  revised boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  test_date date not null,
  physics_score integer not null default 0 check (physics_score >= 0),
  chemistry_score integer not null default 0 check (chemistry_score >= 0),
  biology_score integer not null default 0 check (biology_score >= 0),
  reflection text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.personal_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  title text not null,
  content text not null,
  updated_at timestamptz not null default now()
);

alter table public.folders
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.notes
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.study_tasks
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.subject_progress
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.revision_schedule
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.mock_tests
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.wishes
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.personal_messages
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

do $$
declare
  table_name text;
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.notes'::regclass and conname = 'notes_folder_id_fkey'
  ) then
    alter table public.notes
      add constraint notes_folder_id_fkey
      foreign key (folder_id) references public.folders(id) on delete set null;
  end if;

  foreach table_name in array array[
    'notes', 'folders', 'study_tasks', 'subject_progress',
    'revision_schedule', 'mock_tests', 'wishes', 'personal_messages'
  ]
  loop
    if not exists (
      select 1 from pg_constraint
      where conrelid = to_regclass('public.' || table_name)
        and conname = table_name || '_user_id_required'
    ) then
      execute format(
        'alter table public.%I add constraint %I check (user_id is not null) not valid',
        table_name, table_name || '_user_id_required'
      );
    end if;
  end loop;
end;
$$;

alter table public.folders drop constraint if exists folders_name_key;
alter table public.subject_progress drop constraint if exists subject_progress_subject_key;
alter table public.personal_messages drop constraint if exists personal_messages_slug_key;
drop index if exists public.folders_name_key;
drop index if exists public.subject_progress_subject_key;
drop index if exists public.personal_messages_slug_key;

create unique index if not exists folders_user_name_key on public.folders (user_id, name);
create unique index if not exists subject_progress_user_subject_key on public.subject_progress (user_id, subject);
create unique index if not exists personal_messages_user_slug_key on public.personal_messages (user_id, slug);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at before update on public.notes
for each row execute function public.set_updated_at();

drop trigger if exists subject_progress_set_updated_at on public.subject_progress;
create trigger subject_progress_set_updated_at before update on public.subject_progress
for each row execute function public.set_updated_at();

drop trigger if exists personal_messages_set_updated_at on public.personal_messages;
create trigger personal_messages_set_updated_at before update on public.personal_messages
for each row execute function public.set_updated_at();

alter table public.notes enable row level security;
alter table public.folders enable row level security;
alter table public.study_tasks enable row level security;
alter table public.subject_progress enable row level security;
alter table public.revision_schedule enable row level security;
alter table public.mock_tests enable row level security;
alter table public.wishes enable row level security;
alter table public.personal_messages enable row level security;

grant usage on schema public to authenticated;

do $$
declare
  target_table text;
  policy_name text;
begin
  foreach target_table in array array[
    'notes', 'folders', 'study_tasks', 'subject_progress',
    'revision_schedule', 'mock_tests', 'wishes', 'personal_messages'
  ]
  loop
    for policy_name in
      select policyname
      from pg_policies as existing_policy
      where existing_policy.schemaname = 'public'
        and existing_policy.tablename = target_table
    loop
      execute format('drop policy %I on public.%I', policy_name, target_table);
    end loop;
  end loop;
end;
$$;

create or replace function public.ensure_note_folder_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.folder_id is not null and not exists (
    select 1
    from public.folders
    where id = new.folder_id and user_id = new.user_id
  ) then
    raise exception 'Folder must belong to the same user as the note'
      using errcode = '23503';
  end if;
  return new;
end;
$$;

drop trigger if exists notes_folder_owner_check on public.notes;
create trigger notes_folder_owner_check
before insert or update of folder_id, user_id on public.notes
for each row execute function public.ensure_note_folder_owner();

create policy "Users manage their own notes" on public.notes
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own folders" on public.folders
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own study tasks" on public.study_tasks
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own subject progress" on public.subject_progress
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own revisions" on public.revision_schedule
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own mock tests" on public.mock_tests
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own wishes" on public.wishes
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage their own personal messages" on public.personal_messages
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

revoke all on
  public.notes,
  public.folders,
  public.study_tasks,
  public.subject_progress,
  public.revision_schedule,
  public.mock_tests,
  public.wishes,
  public.personal_messages
from public, anon;

grant select, insert, update, delete on
  public.notes,
  public.folders,
  public.study_tasks,
  public.subject_progress,
  public.revision_schedule,
  public.mock_tests,
  public.wishes,
  public.personal_messages
to authenticated;

create index if not exists notes_user_updated_idx on public.notes (user_id, updated_at desc);
create index if not exists folders_user_name_idx on public.folders (user_id, name);
create index if not exists study_tasks_user_date_idx on public.study_tasks (user_id, task_date desc);
create index if not exists revisions_user_date_idx on public.revision_schedule (user_id, revision_date);
create index if not exists mock_tests_user_date_idx on public.mock_tests (user_id, test_date desc);
create index if not exists wishes_user_created_idx on public.wishes (user_id, created_at desc);
create index if not exists personal_messages_user_slug_idx on public.personal_messages (user_id, slug);

notify pgrst, 'reload schema';
