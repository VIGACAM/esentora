create table public.subscriptions (
  user_id uuid primary key,
  plan text not null default 'monthly' check (plan in ('monthly','yearly')),
  status text not null default 'active' check (status in ('active','canceled')),
  current_period_end timestamptz not null,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "Users read own subscription" on public.subscriptions for select to authenticated using (auth.uid() = user_id);

create or replace function public.is_premium(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.subscriptions where user_id = _user_id and current_period_end > now()) $$;

create or replace function public.cancel_my_subscription()
returns void language sql security definer set search_path = public
as $$ update public.subscriptions set cancel_at_period_end = true, status = 'canceled', updated_at = now() where user_id = auth.uid() $$;
revoke execute on function public.cancel_my_subscription() from anon;

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  title text not null default 'Meu currículo',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.resumes to authenticated;
grant all on public.resumes to service_role;
alter table public.resumes enable row level security;
create policy "Own resumes select" on public.resumes for select to authenticated using (auth.uid() = user_id);
create policy "Own resumes insert" on public.resumes for insert to authenticated with check (auth.uid() = user_id);
create policy "Own resumes update" on public.resumes for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own resumes delete" on public.resumes for delete to authenticated using (auth.uid() = user_id);

create table public.resume_adaptations (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references public.resumes(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  job_title text not null default '',
  job_description text not null,
  suggestions text not null,
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.resume_adaptations to authenticated;
grant all on public.resume_adaptations to service_role;
alter table public.resume_adaptations enable row level security;
create policy "Own adaptations select" on public.resume_adaptations for select to authenticated using (auth.uid() = user_id);
create policy "Own adaptations insert" on public.resume_adaptations for insert to authenticated with check (auth.uid() = user_id and exists (select 1 from public.resumes r where r.id = resume_id and r.user_id = auth.uid()));
create policy "Own adaptations delete" on public.resume_adaptations for delete to authenticated using (auth.uid() = user_id);

create or replace function public.enforce_resume_limit()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_premium(new.user_id) and (
    select count(*) from public.resumes
    where user_id = new.user_id and created_at >= date_trunc('month', now())
  ) >= 2 then
    raise exception 'FREE_LIMIT: O plano grátis permite 2 currículos por mês.';
  end if;
  return new;
end $$;
create trigger resumes_limit before insert on public.resumes for each row execute function public.enforce_resume_limit();

create or replace function public.enforce_adaptation_limit()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_premium(new.user_id) then
    raise exception 'PREMIUM_ONLY: Adaptação para vagas é exclusiva do Premium.';
  end if;
  if (select count(*) from public.resume_adaptations where resume_id = new.resume_id) >= 5 then
    raise exception 'ADAPT_LIMIT: Cada currículo aceita até 5 adaptações.';
  end if;
  return new;
end $$;
create trigger adaptations_limit before insert on public.resume_adaptations for each row execute function public.enforce_adaptation_limit();

comment on table public.ai_usage is 'DEPRECATED: replaced by resume_adaptations';