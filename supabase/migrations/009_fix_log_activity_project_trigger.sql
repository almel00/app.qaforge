-- 009_fix_log_activity_project_trigger.sql
-- Prevent polymorphic field access errors in the activity trigger.

create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws_id uuid;
  actor_member uuid;
  payload jsonb := '{}'::jsonb;
  entity text;
  ent_id uuid;
  row_data jsonb;
begin
  if tg_table_name = 'projects' then
    entity := 'project';
  elsif tg_table_name = 'test_suites' then
    entity := 'suite';
  else
    entity := 'case';
  end if;

  if tg_op = 'INSERT' then
    ws_id := new.workspace_id;
    ent_id := new.id;
    row_data := to_jsonb(new);
    payload := jsonb_strip_nulls(
      jsonb_build_object(
        'name', coalesce(row_data->>'name', row_data->>'title'),
        'status', row_data->>'status',
        'priority', row_data->>'priority',
        'tag', row_data->>'tag'
      )
    );
  elsif tg_op = 'UPDATE' then
    ws_id := new.workspace_id;
    ent_id := new.id;
    payload := public.jsonb_diff(to_jsonb(old), to_jsonb(new));
  else
    ws_id := old.workspace_id;
    ent_id := old.id;
    row_data := to_jsonb(old);
    payload := jsonb_strip_nulls(
      jsonb_build_object(
        'name', coalesce(row_data->>'name', row_data->>'title'),
        'status', row_data->>'status',
        'priority', row_data->>'priority',
        'tag', row_data->>'tag'
      )
    );
  end if;

  select wm.id
  into actor_member
  from public.workspace_members wm
  where wm.workspace_id = ws_id
    and wm.user_id = auth.uid()
    and wm.status = 'active'
  limit 1;

  insert into public.activity_log (
    workspace_id, actor_member_id, entity_type, entity_id, action, payload
  ) values (
    ws_id,
    actor_member,
    entity,
    ent_id,
    lower(tg_op),
    coalesce(payload, '{}'::jsonb)
  );

  return coalesce(new, old);
end;
$$;
