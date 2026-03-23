-- 006_archival_and_ordering.sql
-- Add project archiving and explicit ordering for suites/cases

alter table public.projects
add column if not exists is_archived boolean not null default false;

alter table public.test_suites
add column if not exists position integer not null default 0;

alter table public.test_suites
add column if not exists is_archived boolean not null default false;

alter table public.test_cases
add column if not exists position integer not null default 0;

do $$
begin
  with ranked as (
    select id, row_number() over (partition by project_id order by created_at asc, id asc) - 1 as new_position
    from public.test_suites
  )
  update public.test_suites ts
  set position = ranked.new_position
  from ranked
  where ts.id = ranked.id
    and ts.position = 0;

  with ranked as (
    select id, row_number() over (partition by suite_id order by created_at asc, id asc) - 1 as new_position
    from public.test_cases
  )
  update public.test_cases tc
  set position = ranked.new_position
  from ranked
  where tc.id = ranked.id
    and tc.position = 0;
end $$;

create index if not exists idx_projects_workspace_archived
  on public.projects(workspace_id, is_archived);

create index if not exists idx_test_suites_project_position
  on public.test_suites(project_id, position);

create index if not exists idx_test_cases_suite_position
  on public.test_cases(suite_id, position);

create or replace function public.reorder_suite(
  p_suite_id uuid,
  p_new_position integer
)
returns setof public.test_suites
language plpgsql
security definer
set search_path = public
as $$
declare
  target public.test_suites%rowtype;
  ids uuid[];
  clamped integer;
begin
  select *
  into target
  from public.test_suites
  where id = p_suite_id
    and is_archived = false
  limit 1;

  if not found then
    raise exception 'Suite not found';
  end if;

  if not public.is_workspace_member(target.workspace_id) then
    raise exception 'Not authorized for workspace';
  end if;

  select array_agg(id order by position asc, created_at asc, id asc)
  into ids
  from public.test_suites
  where project_id = target.project_id
    and is_archived = false;

  ids := array_remove(ids, p_suite_id);
  clamped := greatest(0, least(coalesce(p_new_position, 0), coalesce(array_length(ids, 1), 0)));
  ids := array_insert(ids, clamped + 1, p_suite_id);

  for i in 1..coalesce(array_length(ids, 1), 0) loop
    update public.test_suites
    set position = i - 1
    where id = ids[i];
  end loop;

  return query
  select *
  from public.test_suites
  where project_id = target.project_id
    and is_archived = false
  order by position asc, created_at asc;
end;
$$;

create or replace function public.reorder_case(
  p_case_id uuid,
  p_new_position integer
)
returns setof public.test_cases
language plpgsql
security definer
set search_path = public
as $$
declare
  target public.test_cases%rowtype;
  ids uuid[];
  clamped integer;
begin
  select *
  into target
  from public.test_cases
  where id = p_case_id
  limit 1;

  if not found then
    raise exception 'Case not found';
  end if;

  if not public.is_workspace_member(target.workspace_id) then
    raise exception 'Not authorized for workspace';
  end if;

  select array_agg(id order by position asc, created_at asc, id asc)
  into ids
  from public.test_cases
  where suite_id = target.suite_id;

  ids := array_remove(ids, p_case_id);
  clamped := greatest(0, least(coalesce(p_new_position, 0), coalesce(array_length(ids, 1), 0)));
  ids := array_insert(ids, clamped + 1, p_case_id);

  for i in 1..coalesce(array_length(ids, 1), 0) loop
    update public.test_cases
    set position = i - 1
    where id = ids[i];
  end loop;

  return query
  select *
  from public.test_cases
  where suite_id = target.suite_id
  order by position asc, created_at asc;
end;
$$;
