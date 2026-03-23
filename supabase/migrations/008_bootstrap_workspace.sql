-- 008_bootstrap_workspace.sql
-- Ensures authenticated users can bootstrap a personal workspace even if
-- the auth signup trigger was missing or failed previously.

create or replace function public.ensure_current_user_workspace()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  auth_user auth.users%rowtype;
  existing_workspace_id uuid;
  existing_member public.workspace_members%rowtype;
  ws_name text;
  ws_slug text;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select *
  into auth_user
  from auth.users
  where id = current_user_id;

  if auth_user.id is null then
    raise exception 'Authenticated user not found';
  end if;

  select wm.*
  into existing_member
  from public.workspace_members wm
  where wm.user_id = current_user_id
  order by
    case when wm.status = 'active' then 0 else 1 end,
    case when wm.role = 'owner' then 0 else 1 end,
    wm.joined_at asc
  limit 1;

  if existing_member.workspace_id is not null then
    if existing_member.status <> 'active' then
      update public.workspace_members
      set
        status = 'active',
        role = case when role = 'member' then 'owner' else role end,
        email = auth_user.email,
        display_name = coalesce(auth_user.raw_user_meta_data ->> 'full_name', auth_user.email),
        joined_at = coalesce(joined_at, now()),
        updated_at = now()
      where id = existing_member.id
      returning workspace_id into existing_workspace_id;
    else
      existing_workspace_id := existing_member.workspace_id;
    end if;

    if existing_workspace_id is not null then
      return existing_workspace_id;
    end if;
  end if;

  select w.id
  into existing_workspace_id
  from public.workspaces w
  where w.owner_id = current_user_id
  order by w.created_at asc
  limit 1;

  if existing_workspace_id is null then
    ws_name := coalesce(
      auth_user.raw_user_meta_data ->> 'workspace_name',
      auth_user.raw_user_meta_data ->> 'full_name',
      split_part(auth_user.email, '@', 1) || ' Workspace',
      'My Workspace'
    );

    ws_slug := public.slugify(coalesce(
      auth_user.raw_user_meta_data ->> 'workspace_slug',
      ws_name,
      auth_user.email
    ));

    if ws_slug = '' then
      ws_slug := 'workspace-' || substr(replace(current_user_id::text, '-', ''), 1, 12);
    end if;

    ws_slug := ws_slug || '-' || substr(replace(current_user_id::text, '-', ''), 1, 6);

    insert into public.workspaces (name, slug, owner_id, plan)
    values (ws_name, ws_slug, current_user_id, 'free')
    returning id into existing_workspace_id;
  end if;

  insert into public.workspace_members (
    workspace_id,
    user_id,
    email,
    role,
    status,
    display_name,
    joined_at
  )
  values (
    existing_workspace_id,
    current_user_id,
    auth_user.email,
    'owner',
    'active',
    coalesce(auth_user.raw_user_meta_data ->> 'full_name', auth_user.email),
    now()
  )
  on conflict (workspace_id, user_id)
  do update set
    email = excluded.email,
    role = 'owner',
    status = 'active',
    display_name = excluded.display_name,
    joined_at = coalesce(public.workspace_members.joined_at, excluded.joined_at),
    updated_at = now();

  return existing_workspace_id;
end;
$$;

grant execute on function public.ensure_current_user_workspace() to authenticated;
