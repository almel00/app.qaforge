alter table public.workspace_members
add column if not exists avatar_url text;

create or replace function public.update_my_profile(
  p_member_id uuid,
  p_display_name text,
  p_avatar_color text default null,
  p_avatar_url text default null
)
returns public.workspace_members
language plpgsql
security definer
set search_path = public
as $$
declare
  target_member public.workspace_members%rowtype;
begin
  select *
  into target_member
  from public.workspace_members
  where id = p_member_id
    and user_id = auth.uid()
    and status = 'active';

  if not found then
    raise exception 'Profile not found or not accessible';
  end if;

  update public.workspace_members
  set
    display_name = nullif(trim(coalesce(p_display_name, '')), ''),
    avatar_color = nullif(trim(coalesce(p_avatar_color, '')), ''),
    avatar_url = nullif(trim(coalesce(p_avatar_url, '')), ''),
    updated_at = now()
  where id = p_member_id
  returning *
  into target_member;

  return target_member;
end;
$$;

grant execute on function public.update_my_profile(uuid, text, text, text) to authenticated;
