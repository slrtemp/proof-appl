-- Community is authenticated and separate from the public profile.
-- Do not silently hide existing public profiles behind the new static routes.
do $$
begin
  if exists (select 1 from public.profiles where username in ('community', 'community-preview')) then
    raise exception 'A profile uses a reserved community route. Resolve the username conflict before applying this migration.';
  end if;
end;
$$;
alter table public.profiles add constraint profiles_community_route_names
  check (username not in ('community', 'community-preview'));

create table public.community_connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester_id <> recipient_id)
);
create unique index community_connection_pair_idx on public.community_connections
  (least(requester_id, recipient_id), greatest(requester_id, recipient_id));

create table public.community_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  description text not null default '' check (char_length(description) <= 500),
  category text not null check (category in ('cooking', 'developing', 'running', 'markets', 'other')),
  owner_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.community_group_members (
  group_id uuid not null references public.community_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index community_members_user_idx on public.community_group_members(user_id, group_id);
create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.community_groups(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index community_posts_group_created_idx on public.community_posts(group_id, created_at desc);
create table public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  group_id uuid references public.community_groups(id) on delete set null,
  post_id uuid references public.community_posts(id) on delete set null,
  post_body text not null,
  author_username text not null,
  group_name text not null,
  reason text not null check (char_length(btrim(reason)) between 10 and 1000),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.project_collaborators (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);
create index project_collaborators_user_idx on public.project_collaborators(user_id, status);

insert into public.community_groups(name, description, category) values
  ('The Kitchen Table', 'Recipes, experiments, and the joy of making something good.', 'cooking'),
  ('Dev Studio', 'A place for code, curious ideas, and works in progress.', 'developing'),
  ('The Running Club', 'Every pace, every distance, every reason to show up.', 'running'),
  ('Market Notes', 'Share research and learning about the markets, not financial advice.', 'markets');

alter table public.community_connections enable row level security;
alter table public.community_groups enable row level security;
alter table public.community_group_members enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_reports enable row level security;
alter table public.project_collaborators enable row level security;

create function public.community_is_member(target_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.community_group_members m where m.group_id = target_group and m.user_id = auth.uid()
  );
$$;
create function public.community_is_project_collaborator(target_project uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.project_collaborators c
    where c.project_id = target_project and c.user_id = auth.uid() and c.status = 'accepted'
  );
$$;
create policy "Participants read connections" on public.community_connections for select to authenticated
  using (auth.uid() in (requester_id, recipient_id));
create policy "Members discover groups" on public.community_groups for select to authenticated using (true);
create policy "Members see group membership" on public.community_group_members for select to authenticated
  using (public.community_is_member(group_id));
create policy "Members read group posts" on public.community_posts for select to authenticated
  using (public.community_is_member(group_id));
create policy "Project participants see invitations" on public.project_collaborators for select to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid()));

-- Only username and public profile details are exposed in community search.
create function public.community_search_people(search_term text)
returns table (id uuid, username text, full_name text, is_public boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.username, case when p.is_public then p.full_name else null end, p.is_public
  from public.profiles p
  where auth.uid() is not null and p.id <> auth.uid()
    and char_length(btrim(search_term)) between 2 and 32
    and position(lower(btrim(search_term)) in lower(p.username)) > 0
  order by p.username limit 30;
$$;

create function public.community_related_people()
returns table (id uuid, username text, full_name text, is_public boolean)
language sql stable security definer set search_path = '' as $$
  select distinct p.id, p.username, case when p.is_public then p.full_name else null end, p.is_public
  from public.profiles p
  where auth.uid() is not null and (
    p.id = auth.uid()
    or exists (select 1 from public.community_connections c
      where auth.uid() in (c.requester_id, c.recipient_id) and p.id in (c.requester_id, c.recipient_id))
    or exists (select 1 from public.community_group_members mine
      where mine.user_id = auth.uid() and (
        exists (select 1 from public.community_group_members other where other.group_id = mine.group_id and other.user_id = p.id)
        or exists (select 1 from public.community_posts post where post.group_id = mine.group_id and post.author_id = p.id)
      ))
    or exists (select 1 from public.project_collaborators c join public.projects project on project.id = c.project_id
      where (c.user_id = auth.uid() and project.user_id = p.id)
         or (project.user_id = auth.uid() and c.user_id = p.id))
  );
$$;
create function public.community_pending_project_invites()
returns table (project_id uuid, title text, owner_id uuid)
language sql stable security definer set search_path = '' as $$
  select p.id, p.title, p.user_id from public.project_collaborators c
  join public.projects p on p.id = c.project_id
  where auth.uid() is not null and c.user_id = auth.uid() and c.status = 'pending';
$$;
create function public.community_export_own_data()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'connections', coalesce((select jsonb_agg(to_jsonb(c)) from public.community_connections c
      where auth.uid() in (c.requester_id, c.recipient_id)), '[]'::jsonb),
    'memberships', coalesce((select jsonb_agg(to_jsonb(m)) from public.community_group_members m
      where m.user_id = auth.uid()), '[]'::jsonb),
    'ownedGroups', coalesce((select jsonb_agg(to_jsonb(g)) from public.community_groups g
      where g.owner_id = auth.uid()), '[]'::jsonb),
    'posts', coalesce((select jsonb_agg(to_jsonb(p)) from public.community_posts p
      where p.author_id = auth.uid()), '[]'::jsonb),
    'reports', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'post_id', r.post_id, 'reason', r.reason, 'created_at', r.created_at))
      from public.community_reports r where r.reporter_id = auth.uid()), '[]'::jsonb),
    'projectCollaborations', coalesce((select jsonb_agg(to_jsonb(c)) from public.project_collaborators c
      where c.user_id = auth.uid()), '[]'::jsonb)
  ) where auth.uid() is not null;
$$;

create function public.community_request_connection(target_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or target_user is null or target_user = auth.uid() then raise exception 'Choose another member.'; end if;
  if not exists (select 1 from public.profiles p where p.id = target_user) then raise exception 'Member not found.'; end if;
  insert into public.community_connections(requester_id, recipient_id) values (auth.uid(), target_user);
end;
$$;
create function public.community_respond_connection(connection_id uuid, accept_request boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or accept_request is null then raise exception 'Sign in and choose a response.'; end if;
  if accept_request then
    update public.community_connections set status = 'accepted'
    where id = connection_id and recipient_id = auth.uid() and status = 'pending';
  else
    delete from public.community_connections
    where id = connection_id and recipient_id = auth.uid() and status = 'pending';
  end if;
  if not found then raise exception 'Request not found.'; end if;
end;
$$;
create function public.community_remove_connection(connection_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to manage connections.'; end if;
  delete from public.community_connections where id = connection_id
    and (requester_id = auth.uid() or (recipient_id = auth.uid() and status = 'accepted'));
  if not found then raise exception 'Connection not found.'; end if;
end;
$$;

create function public.community_create_group(group_name text, group_description text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to create a group.'; end if;
  if not exists (
    select 1 from public.subscriptions s where s.user_id = auth.uid() and s.plan = 'pro'
    and (s.founder_access or (s.status in ('active', 'trialing', 'canceled') and s.current_period_end > now())
      or (s.status = 'past_due' and s.current_period_end + interval '7 days' > now()))
  ) then raise exception 'Pro is required to create a group.'; end if;
  if group_name is null or char_length(btrim(group_name)) not between 1 and 60
    or group_description is null or char_length(group_description) > 500 then raise exception 'Check the group name and description.'; end if;
  insert into public.community_groups(name, description, category, owner_id)
  values (btrim(group_name), btrim(group_description), 'other', auth.uid()) returning id into new_id;
  insert into public.community_group_members(group_id, user_id) values (new_id, auth.uid());
  return new_id;
end;
$$;
create function public.community_join_group(target_group uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to join a group.'; end if;
  insert into public.community_group_members(group_id, user_id) values (target_group, auth.uid()) on conflict do nothing;
end;
$$;
create function public.community_leave_group(target_group uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to leave a group.'; end if;
  if exists (select 1 from public.community_groups where id = target_group and owner_id = auth.uid()) then
    raise exception 'Group owners cannot leave their own group.';
  end if;
  delete from public.community_group_members where group_id = target_group and user_id = auth.uid();
  if not found then raise exception 'Membership not found.'; end if;
end;
$$;
create function public.community_remove_member(target_group uuid, target_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or target_user = auth.uid() or not exists (
    select 1 from public.community_groups where id = target_group and owner_id = auth.uid()
  ) then raise exception 'Only the group owner can remove another member.'; end if;
  delete from public.community_group_members where group_id = target_group and user_id = target_user;
  if not found then raise exception 'Membership not found.'; end if;
end;
$$;
create function public.community_add_post(target_group uuid, post_body text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if not public.community_is_member(target_group) then raise exception 'Join this group to post.'; end if;
  if post_body is null or char_length(btrim(post_body)) not between 1 and 2000 then raise exception 'Write an update of up to 2000 characters.'; end if;
  insert into public.community_posts(group_id, author_id, body) values (target_group, auth.uid(), btrim(post_body)) returning id into new_id;
  return new_id;
end;
$$;
create function public.community_remove_post(target_post uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to remove a post.'; end if;
  delete from public.community_posts p where p.id = target_post and (
    p.author_id = auth.uid() or exists (select 1 from public.community_groups g where g.id = p.group_id and g.owner_id = auth.uid())
  );
  if not found then raise exception 'Post not found or unavailable.'; end if;
end;
$$;
create function public.community_report_post(target_post uuid, report_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare found_post public.community_posts;
begin
  if auth.uid() is null or report_reason is null or char_length(btrim(report_reason)) not between 10 and 1000 then
    raise exception 'Give a reason between 10 and 1000 characters.';
  end if;
  select * into found_post from public.community_posts p where p.id = target_post;
  if not found or not public.community_is_member(found_post.group_id) then raise exception 'Post not found or unavailable.'; end if;
  perform 1 from public.profiles where id = auth.uid() for update;
  if (select count(*) from public.community_reports r where r.reporter_id = auth.uid() and r.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Please wait before submitting another report.';
  end if;
  insert into public.community_reports(reporter_id, group_id, post_id, post_body, author_username, group_name, reason)
    select auth.uid(), found_post.group_id, found_post.id, found_post.body, p.username, g.name, btrim(report_reason)
    from public.profiles p join public.community_groups g on g.id = found_post.group_id
    where p.id = found_post.author_id;
end;
$$;

create function public.community_invite_collaborator(target_project uuid, target_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.projects p where p.id = target_project and p.user_id = auth.uid()) then
    raise exception 'Only the project owner can invite collaborators.';
  end if;
  if not exists (select 1 from public.community_connections c where c.status = 'accepted'
    and least(c.requester_id, c.recipient_id) = least(auth.uid(), target_user)
    and greatest(c.requester_id, c.recipient_id) = greatest(auth.uid(), target_user)) then
    raise exception 'Connect with this member first.';
  end if;
  insert into public.project_collaborators(project_id, user_id) values (target_project, target_user);
end;
$$;
create function public.community_respond_project_invite(target_project uuid, accept_invite boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or accept_invite is null then raise exception 'Sign in and choose a response.'; end if;
  if accept_invite then
    update public.project_collaborators set status = 'accepted' where project_id = target_project and user_id = auth.uid() and status = 'pending';
  else
    delete from public.project_collaborators where project_id = target_project and user_id = auth.uid() and status = 'pending';
  end if;
  if not found then raise exception 'Invitation not found.'; end if;
end;
$$;
create function public.community_remove_collaborator(target_project uuid, target_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not (target_user = auth.uid() or exists (
    select 1 from public.projects p where p.id = target_project and p.user_id = auth.uid()
  )) then raise exception 'Only project participants can remove access.'; end if;
  delete from public.project_collaborators where project_id = target_project and user_id = target_user;
  if not found then raise exception 'Collaborator not found.'; end if;
end;
$$;

create policy "Collaborators read projects" on public.projects for select to authenticated using (public.community_is_project_collaborator(id));
create policy "Collaborators edit projects" on public.projects for update to authenticated
  using (public.community_is_project_collaborator(id)) with check (public.community_is_project_collaborator(id));
create policy "Collaborators read project updates" on public.project_updates for select to authenticated using (public.community_is_project_collaborator(project_id));
create policy "Collaborators add project updates" on public.project_updates for insert to authenticated with check (public.community_is_project_collaborator(project_id));
create policy "Collaborators edit project updates" on public.project_updates for update to authenticated
  using (public.community_is_project_collaborator(project_id)) with check (public.community_is_project_collaborator(project_id));

create function public.community_guard_project_owner_fields()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and auth.uid() <> old.user_id and (
    new.id is distinct from old.id or new.user_id is distinct from old.user_id or
    new.is_public is distinct from old.is_public or new.is_featured is distinct from old.is_featured or
    new.theme is distinct from old.theme or new.created_at is distinct from old.created_at
  ) then raise exception 'Only the project owner can change publication and ownership settings.'; end if;
  return new;
end;
$$;
create trigger projects_community_guard before update on public.projects
  for each row execute function public.community_guard_project_owner_fields();

create function public.community_guard_project_update_identity()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and (new.id is distinct from old.id or new.project_id is distinct from old.project_id
    or new.created_at is distinct from old.created_at) then
    raise exception 'Project update identity cannot be changed.';
  end if;
  return new;
end;
$$;
create trigger project_updates_community_guard before update on public.project_updates
  for each row execute function public.community_guard_project_update_identity();

revoke all on public.community_connections, public.community_groups, public.community_group_members,
  public.community_posts, public.community_reports, public.project_collaborators from anon, authenticated;
grant select on public.community_connections, public.community_groups, public.community_group_members,
  public.community_posts, public.project_collaborators to authenticated;
grant all on public.community_connections, public.community_groups, public.community_group_members,
  public.community_posts, public.community_reports, public.project_collaborators to service_role;
revoke all on function public.community_is_member(uuid), public.community_is_project_collaborator(uuid),
  public.community_search_people(text), public.community_related_people(), public.community_pending_project_invites(), public.community_export_own_data(),
  public.community_request_connection(uuid), public.community_respond_connection(uuid, boolean),
  public.community_remove_connection(uuid), public.community_create_group(text, text), public.community_join_group(uuid),
  public.community_leave_group(uuid), public.community_remove_member(uuid, uuid), public.community_add_post(uuid, text),
  public.community_remove_post(uuid), public.community_report_post(uuid, text), public.community_invite_collaborator(uuid, uuid),
  public.community_respond_project_invite(uuid, boolean), public.community_remove_collaborator(uuid, uuid) from public;
grant execute on function public.community_is_member(uuid), public.community_is_project_collaborator(uuid),
  public.community_search_people(text), public.community_related_people(), public.community_pending_project_invites(), public.community_export_own_data(),
  public.community_request_connection(uuid), public.community_respond_connection(uuid, boolean),
  public.community_remove_connection(uuid), public.community_create_group(text, text), public.community_join_group(uuid),
  public.community_leave_group(uuid), public.community_remove_member(uuid, uuid), public.community_add_post(uuid, text),
  public.community_remove_post(uuid), public.community_report_post(uuid, text), public.community_invite_collaborator(uuid, uuid),
  public.community_respond_project_invite(uuid, boolean), public.community_remove_collaborator(uuid, uuid) to authenticated;
