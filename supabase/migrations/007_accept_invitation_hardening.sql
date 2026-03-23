-- 007_accept_invitation_hardening.sql
-- Make invitation acceptance deterministic and safe under retries/concurrency

create or replace function public.accept_invitation(p_token text)
returns public.workspace_members
language plpgsql
security definer
set search_path = public, auth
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
  for update;

  if not found then
    raise exception 'Invitation not found';
  end if;

  if invite.status = 'accepted' or invite.accepted_at is not null then
    select *
    into member_row
    from public.workspace_members
    where workspace_id = invite.workspace_id
      and lower(email) = lower(invite.email)
      and status = 'active'
    order by joined_at asc
    limit 1;

    if found then
      return member_row;
    end if;

    raise exception 'Invitation has already been accepted';
  end if;

  if invite.status <> 'pending' then
    raise exception 'Invitation is no longer active';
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
    nullif(auth_user.raw_user_meta_data ->> 'full_name', ''),
    nullif(concat_ws(' ', auth_user.raw_user_meta_data ->> 'first_name', auth_user.raw_user_meta_data ->> 'last_name'), ''),
    auth_user.email
  );

  select *
  into member_row
  from public.workspace_members
  where workspace_id = invite.workspace_id
    and user_id = auth.uid()
  for update;

  if found then
    update public.workspace_members
    set
      email = lower(invite.email),
      role = case when member_row.role = 'owner' then member_row.role else invite.role end,
      status = 'active',
      display_name = coalesce(nullif(member_row.display_name, ''), display_name_value),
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
      lower(invite.email),
      invite.role,
      'active',
      display_name_value,
      now()
    )
    returning * into member_row;
  end if;

  update public.invitations
  set
    status = 'accepted',
    accepted_at = coalesce(accepted_at, now())
  where id = invite.id;

  update public.invitations
  set status = 'revoked'
  where workspace_id = invite.workspace_id
    and lower(email) = lower(invite.email)
    and status = 'pending'
    and id <> invite.id;

  return member_row;
end;
$$;
