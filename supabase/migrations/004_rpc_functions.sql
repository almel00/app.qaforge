-- 004_rpc_functions.sql
-- RPCs for transactional run creation and analytics

create or replace function public.create_run_with_results(
  p_project_id uuid,
  p_name text,
  p_run_by uuid,
  p_environment text,
  p_notes text,
  p_results jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  run_id uuid;
  ws_id uuid;
begin
  select p.workspace_id into ws_id
  from public.projects p
  where p.id = p_project_id;

  if ws_id is null then
    raise exception 'Project not found';
  end if;

  if not public.is_workspace_member(ws_id) then
    raise exception 'Not authorized for workspace';
  end if;

  insert into public.regression_runs (
    workspace_id, project_id, name, run_by, environment, notes
  ) values (
    ws_id, p_project_id, p_name, p_run_by, p_environment, p_notes
  ) returning id into run_id;

  insert into public.regression_run_results (
    workspace_id, run_id, case_id, status, note
  )
  select
    ws_id,
    run_id,
    (item ->> 'case_id')::uuid,
    item ->> 'status',
    item ->> 'note'
  from jsonb_array_elements(coalesce(p_results, '[]'::jsonb)) as item;

  return run_id;
end;
$$;

create or replace function public.stats_by_assignee(
  ws_id uuid,
  proj_id uuid default null
)
returns table (
  member_id uuid,
  display_name text,
  total int,
  passed int,
  failed int,
  pass_rate int
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_workspace_member(ws_id) then
    raise exception 'Not authorized for workspace';
  end if;

  return query
  select
    wm.id as member_id,
    wm.display_name,
    count(tc.id)::int as total,
    count(tc.id) filter (where tc.status = 'Passed')::int as passed,
    count(tc.id) filter (where tc.status = 'Failed')::int as failed,
    case when count(tc.id) > 0
      then round(count(tc.id) filter (where tc.status = 'Passed') * 100.0 / count(tc.id))::int
      else 0
    end as pass_rate
  from public.workspace_members wm
  left join public.test_cases tc on tc.assignee_id = wm.id
  left join public.test_suites ts on tc.suite_id = ts.id
  left join public.projects p on ts.project_id = p.id
  where wm.workspace_id = ws_id
    and wm.status = 'active'
    and (proj_id is null or p.id = proj_id)
  group by wm.id, wm.display_name
  order by pass_rate desc;
end;
$$;

create or replace function public.get_run_trend(
  p_project_id uuid,
  p_limit int default 7
)
returns table (
  run_id uuid,
  run_name text,
  run_date timestamptz,
  total int,
  passed int,
  pass_rate int
)
language plpgsql
security definer
set search_path = public
as $$
declare
  ws_id uuid;
begin
  select p.workspace_id into ws_id
  from public.projects p
  where p.id = p_project_id;

  if ws_id is null then
    raise exception 'Project not found';
  end if;

  if not public.is_workspace_member(ws_id) then
    raise exception 'Not authorized for workspace';
  end if;

  return query
  select
    rr.id as run_id,
    rr.name as run_name,
    rr.created_at as run_date,
    count(res.id)::int as total,
    count(res.id) filter (where res.status = 'Passed')::int as passed,
    case when count(res.id) > 0
      then round(count(res.id) filter (where res.status = 'Passed') * 100.0 / count(res.id))::int
      else 0
    end as pass_rate
  from public.regression_runs rr
  join public.regression_run_results res on res.run_id = rr.id
  where rr.project_id = p_project_id
  group by rr.id, rr.name, rr.created_at
  order by rr.created_at desc
  limit greatest(coalesce(p_limit, 7), 1);
end;
$$;
