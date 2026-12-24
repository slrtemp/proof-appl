create table if not exists public.weekly_recap_answers (
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  answer text not null check (char_length(answer) <= 280),
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start)
);

alter table public.weekly_recap_answers enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_policies
    where schemaname = 'public' and tablename = 'weekly_recap_answers'
      and policyname = 'Owners read recap answers'
  ) then
    create policy "Owners read recap answers" on public.weekly_recap_answers
      for select to authenticated using (user_id = (select auth.uid()));
  end if;
end;
$$;
revoke all on public.weekly_recap_answers from anon, authenticated;
grant select on public.weekly_recap_answers to authenticated;
grant all on public.weekly_recap_answers to service_role;

create table if not exists public.demo_ship_imports (
  user_id uuid not null references public.profiles(id) on delete cascade,
  draft_id uuid not null,
  ship_id uuid not null references public.ships(id) on delete cascade,
  primary key (user_id, draft_id)
);
alter table public.demo_ship_imports enable row level security;
revoke all on public.demo_ship_imports from anon, authenticated;

create or replace function public.import_demo_ship(draft_id uuid, ship_body text, ship_category text)
returns public.ships
language plpgsql security definer set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_timezone text;
  local_today date;
  saved_ship public.ships;
begin
  if current_user_id is null then raise exception 'Sign in to save a ship.'; end if;
  if draft_id is null or ship_body is null or char_length(btrim(ship_body)) not between 1 and 280 then raise exception 'Invalid demo ship.'; end if;
  if ship_category not in ('Code', 'Design', 'Marketing', 'Launch', 'Learning') or ship_category is null then raise exception 'Invalid category.'; end if;

  select timezone into current_timezone from public.profiles where id = current_user_id for update;
  if not found then raise exception 'Profile not found.'; end if;
  select s.* into saved_ship from public.demo_ship_imports i
    join public.ships s on s.id = i.ship_id
    where i.user_id = current_user_id and i.draft_id = import_demo_ship.draft_id;
  if found then return saved_ship; end if;

  local_today := (now() at time zone current_timezone)::date;
  if exists (select 1 from public.rest_days where user_id = current_user_id and rest_on = local_today) then
    raise exception 'Today is marked as a rest day.';
  end if;
  if exists (select 1 from public.ships where user_id = current_user_id and shipped_on = local_today) then
    raise exception 'A ship is already logged for today.';
  end if;
  insert into public.ships (user_id, body, category, shipped_on)
    values (current_user_id, btrim(ship_body), ship_category, local_today) returning * into saved_ship;
  insert into public.demo_ship_imports (user_id, draft_id, ship_id)
    values (current_user_id, draft_id, saved_ship.id);
  return saved_ship;
end;
$$;
revoke all on function public.import_demo_ship(uuid, text, text) from public;
grant execute on function public.import_demo_ship(uuid, text, text) to authenticated;
