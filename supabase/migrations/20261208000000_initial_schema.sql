create extension if not exists pgcrypto;

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  content text not null default '',
  category text not null default 'Random Thoughts',
  tags text[] not null default '{}',
  folder_id uuid,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.notes
  add constraint notes_folder_id_fkey
  foreign key (folder_id) references public.folders(id) on delete set null;

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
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
  subject text not null unique check (subject in ('Physics', 'Chemistry', 'Biology')),
  completed integer not null default 0 check (completed >= 0),
  total integer not null default 0 check (total >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.revision_schedule (
  id uuid primary key default gen_random_uuid(),
  chapter text not null,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Biology')),
  revision_date date not null,
  revised boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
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
  content text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.personal_messages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content text not null,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger notes_set_updated_at before update on public.notes
for each row execute function public.set_updated_at();

create trigger subject_progress_set_updated_at before update on public.subject_progress
for each row execute function public.set_updated_at();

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

create index notes_updated_idx on public.notes (updated_at desc);
create index study_tasks_created_idx on public.study_tasks (created_at desc);
create index revisions_date_idx on public.revision_schedule (revision_date);
create index mock_tests_date_idx on public.mock_tests (test_date desc);
