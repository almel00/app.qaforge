-- 003_triggers.sql
-- Utility, onboarding, timestamps, and activity triggers

create or replace function public.slugify(input text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(input, '')), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws_id uuid;
  ws_name text;
  ws_slug text;
begin
  ws_name := coalesce(
    new.raw_user_meta_data ->> 'workspace_name',
    new.raw_user_meta_data ->> 'full_name',
    'My Workspace'
  );

  ws_slug := public.slugify(coalesce(
    new.raw_user_meta_data ->> 'workspace_slug',
    ws_name,
    new.email
  ));

  if ws_slug = '' then
    ws_slug := 'workspace-' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;

  ws_slug := ws_slug || '-' || substr(replace(new.id::text, '-', ''), 1, 6);

  insert into public.workspaces (name, slug, owner_id, plan)
  values (ws_name, ws_slug, new.id, 'free')
  returning id into ws_id;

  insert into public.workspace_members (
    workspace_id, user_id, email, role, status, display_name, joined_at
  ) values (
    ws_id,
    new.id,
    new.email,
    'owner',
    'active',
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    now()
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.jsonb_diff(old_row jsonb, new_row jsonb)
returns jsonb
language sql
immutable
as $$
  select coalesce(jsonb_object_agg(n.key, n.value), '{}'::jsonb)
  from jsonb_each(new_row) as n
  left join jsonb_each(old_row) as o on o.key = n.key
  where o.value is distinct from n.value;
$$;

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

-- updated_at triggers

drop trigger if exists trg_workspaces_updated_at on public.workspaces;
create trigger trg_workspaces_updated_at
before update on public.workspaces
for each row execute function public.handle_updated_at();

drop trigger if exists trg_workspace_members_updated_at on public.workspace_members;
create trigger trg_workspace_members_updated_at
before update on public.workspace_members
for each row execute function public.handle_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.handle_updated_at();

drop trigger if exists trg_test_suites_updated_at on public.test_suites;
create trigger trg_test_suites_updated_at
before update on public.test_suites
for each row execute function public.handle_updated_at();

drop trigger if exists trg_test_cases_updated_at on public.test_cases;
create trigger trg_test_cases_updated_at
before update on public.test_cases
for each row execute function public.handle_updated_at();

drop trigger if exists trg_test_steps_updated_at on public.test_steps;
create trigger trg_test_steps_updated_at
before update on public.test_steps
for each row execute function public.handle_updated_at();

-- activity triggers

drop trigger if exists trg_projects_activity on public.projects;
create trigger trg_projects_activity
after insert or update or delete on public.projects
for each row execute function public.log_activity();

drop trigger if exists trg_test_suites_activity on public.test_suites;
create trigger trg_test_suites_activity
after insert or update or delete on public.test_suites
for each row execute function public.log_activity();

drop trigger if exists trg_test_cases_activity on public.test_cases;
create trigger trg_test_cases_activity
after insert or update or delete on public.test_cases
for each row execute function public.log_activity();
