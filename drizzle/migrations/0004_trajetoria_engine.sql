alter table public.profiles add column if not exists story jsonb not null default '{}'::jsonb;

create table public.story_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  chapter text not null default 'geral',
  field text not null default '',
  original text not null default '',
  suggestion text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.story_suggestions to authenticated;
grant all on public.story_suggestions to service_role;
alter table public.story_suggestions enable row level security;
create policy "members manage own suggestions" on public.story_suggestions
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  company text not null default '',
  role text not null default '',
  link text not null default '',
  status text not null default 'interesse',
  resume_id uuid null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.job_applications to authenticated;
grant all on public.job_applications to service_role;
alter table public.job_applications enable row level security;
create policy "members manage own applications" on public.job_applications
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

alter table public.resumes
  add column if not exists model text,
  add column if not exists job_title text,
  add column if not exists score integer,
  add column if not exists data jsonb;