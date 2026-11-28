-- Project stories are private until their owner publishes them.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 100),
  summary text not null default '' check (char_length(summary) <= 500),
  outcome text not null default '' check (char_length(outcome) <= 1000),
  is_public boolean not null default false,
  is_featured boolean not null default false,
  theme text not null default 'classic' check (theme in ('classic', 'editorial', 'contrast')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  link text check (link is null or (char_length(link) <= 2048 and link ~ '^https?://')),
  created_at timestamptz not null default now()
);

create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);
create index if not exists project_updates_project_created_idx on public.project_updates(project_id, created_at desc);

create or replace function public.guard_project_pro_features()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.is_featured or new.theme <> 'classic' then
    if (tg_op = 'INSERT' or new.is_featured is distinct from old.is_featured or new.theme is distinct from old.theme)
      and not exists (
        select 1 from public.subscriptions s
        where s.user_id = new.user_id and s.plan = 'pro' and (
          s.founder_access
          or (s.status in ('active', 'trialing', 'canceled') and s.current_period_end > now())
          or (s.status = 'past_due' and s.current_period_end + interval '7 days' > now())
        )
      ) then
      raise exception 'Pro is required for featured projects and portfolio themes';
    end if;
  end if;
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists projects_pro_guard on public.projects;
create trigger projects_pro_guard before insert or update on public.projects
  for each row execute function public.guard_project_pro_features();

alter table public.projects enable row level security;
alter table public.project_updates enable row level security;

drop policy if exists "Project visibility" on public.projects;
create policy "Project visibility" on public.projects for select using (
  user_id = (select auth.uid()) or (
    is_public and exists (select 1 from public.profiles where id = projects.user_id and is_public)
  )
);
drop policy if exists "Owners manage projects" on public.projects;
create policy "Owners manage projects" on public.projects for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Project update visibility" on public.project_updates;
create policy "Project update visibility" on public.project_updates for select using (
  exists (
    select 1 from public.projects p join public.profiles profile on profile.id = p.user_id
    where p.id = project_updates.project_id
      and (p.user_id = (select auth.uid()) or (p.is_public and profile.is_public))
  )
);
drop policy if exists "Owners manage project updates" on public.project_updates;
create policy "Owners manage project updates" on public.project_updates for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.user_id = (select auth.uid())));

revoke all on public.projects, public.project_updates from anon, authenticated;
grant select on public.projects, public.project_updates to anon, authenticated;
grant insert, update, delete on public.projects, public.project_updates to authenticated;
grant all on public.projects, public.project_updates to service_role;
