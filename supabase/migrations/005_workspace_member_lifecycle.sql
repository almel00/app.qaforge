-- 005_workspace_member_lifecycle.sql
-- Align member/invitation lifecycle with the backend spec

update public.workspace_members
set status = case
  when status = 'invited' then 'pending'
  when status = 'disabled' then 'removed'
  else status
end
where status in ('invited', 'disabled');

alter table public.workspace_members
drop constraint if exists workspace_members_status_check;

alter table public.workspace_members
add constraint workspace_members_status_check
check (status in ('active', 'pending', 'removed'));

alter table public.invitations
alter column expires_at set default (now() + interval '48 hours');

create or replace function public.accept_invitation(p_token text)
returns public.workspace_members
language plpgsql
security definer
set search_path = public
as $$
declare
  invite public.invitations%rowtype;
  member_row public.workspace_members%rowtype;
  auth_user auth.users%rowtype;
  display_name_value text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select *
  into invite
  from public.invitations
  where token = p_token
    and status = 'pending'
    and accepted_at is null
  limit 1;

  if not found then
    raise exception 'Invitation not found';
  end if;

  if invite.expires_at < now() then
    update public.invitations
    set status = 'expired'
    where id = invite.id;

    raise exception 'Invitation expired';
  end if;

  select *
  into auth_user
  from auth.users
  where id = auth.uid();

  if not found then
    raise exception 'Authenticated user not found';
  end if;

  if lower(coalesce(auth_user.email, '')) <> lower(invite.email) then
    raise exception 'Invitation email does not match signed-in user';
  end if;

  display_name_value := coalesce(
    auth_user.raw_user_meta_data ->> 'full_name',
    concat_ws(' ', auth_user.raw_user_meta_data ->> 'first_name', auth_user.raw_user_meta_data ->> 'last_name'),
    auth_user.email
  );

  select *
  into member_row
  from public.workspace_members
  where workspace_id = invite.workspace_id
    and user_id = auth.uid()
  limit 1;

  if found then
    update public.workspace_members
    set
      email = invite.email,
      role = case when member_row.role = 'owner' then member_row.role else invite.role end,
      status = 'active',
      display_name = coalesce(member_row.display_name, nullif(display_name_value, '')),
      joined_at = coalesce(member_row.joined_at, now())
    where id = member_row.id
    returning * into member_row;
  else
    insert into public.workspace_members (
      workspace_id,
      user_id,
      email,
      role,
      status,
      display_name,
      joined_at
    ) values (
      invite.workspace_id,
      auth.uid(),
      invite.email,
      invite.role,
      'active',
      nullif(display_name_value, ''),
      now()
    )
    returning * into member_row;
  end if;

  update public.invitations
  set status = 'accepted',
      accepted_at = now()
  where id = invite.id;

  return member_row;
end;
$$;

create or replace function public.remove_workspace_member(p_member_id uuid)
returns public.workspace_members
language plpgsql
security definer
set search_path = public
as $$
declare
  target_member public.workspace_members%rowtype;
  actor_role text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select *
  into target_member
  from public.workspace_members
  where id = p_member_id
  limit 1;

  if not found then
    raise exception 'Member not found';
  end if;

  select wm.role
  into actor_role
  from public.workspace_members wm
  where wm.workspace_id = target_member.workspace_id
    and wm.user_id = auth.uid()
    and wm.status = 'active'
  limit 1;

  if actor_role not in ('owner', 'admin') then
    raise exception 'Not authorized to remove member';
  end if;

  if target_member.role = 'owner' then
    raise exception 'Workspace owner cannot be removed';
  end if;

  update public.test_cases
  set assignee_id = null
  where assignee_id = target_member.id
    and status in ('Not Run', 'In Progress', 'Blocked');

  update public.workspace_members
  set status = 'removed'
  where id = target_member.id
  returning * into target_member;

  return target_member;
end;
$$;

create or replace function public.update_workspace_member_role(
  p_member_id uuid,
  p_role text
)
returns public.workspace_members
language plpgsql
security definer
set search_path = public
as $$
declare
  target_member public.workspace_members%rowtype;
  actor_role text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_role not in ('admin', 'member') then
    raise exception 'Invalid role';
  end if;

  select *
  into target_member
  from public.workspace_members
  where id = p_member_id
  limit 1;

  if not found then
    raise exception 'Member not found';
  end if;

  select wm.role
  into actor_role
  from public.workspace_members wm
  where wm.workspace_id = target_member.workspace_id
    and wm.user_id = auth.uid()
    and wm.status = 'active'
  limit 1;

  if actor_role <> 'owner' then
    raise exception 'Only workspace owner can update roles';
  end if;

  if target_member.role = 'owner' then
    raise exception 'Workspace owner role cannot be changed';
  end if;

  update public.workspace_members
  set role = p_role
  where id = target_member.id
  returning * into target_member;

  return target_member;
end;
$$;
