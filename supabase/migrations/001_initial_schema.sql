-- 001_initial_schema.sql
-- QAForge core schema for Supabase Postgres

create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'enterprise')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  status text not null default 'active' check (status in ('active', 'invited', 'disabled')),
  display_name text,
  avatar_color text,
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists idx_workspace_members_workspace on public.workspace_members(workspace_id);
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  url text,
  color_idx integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_workspace on public.projects(workspace_id);

create table if not exists public.test_suites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  tag text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_test_suites_workspace on public.test_suites(workspace_id);
create index if not exists idx_test_suites_project on public.test_suites(project_id);

create table if not exists public.test_cases (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  suite_id uuid not null references public.test_suites(id) on delete cascade,
  title text not null,
  priority text not null default 'Medium' check (priority in ('High', 'Medium', 'Low')),
  status text not null default 'Not Run' check (status in ('Passed', 'Failed', 'In Progress', 'Blocked', 'Not Run')),
  assignee_id uuid references public.workspace_members(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_test_cases_workspace on public.test_cases(workspace_id);
create index if not exists idx_test_cases_project on public.test_cases(project_id);
create index if not exists idx_test_cases_suite on public.test_cases(suite_id);
create index if not exists idx_test_cases_assignee on public.test_cases(assignee_id);

create table if not exists public.test_steps (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  case_id uuid not null references public.test_cases(id) on delete cascade,
  step_order integer not null default 1,
  action text not null default '',
  expected text not null default '',
  status text not null default 'Not Run' check (status in ('Passed', 'Failed', 'In Progress', 'Blocked', 'Not Run')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_id, step_order)
);

create index if not exists idx_test_steps_workspace on public.test_steps(workspace_id);
create index if not exists idx_test_steps_case on public.test_steps(case_id);

create table if not exists public.regression_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  run_by uuid references public.workspace_members(id) on delete set null,
  environment text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_regression_runs_workspace on public.regression_runs(workspace_id);
create index if not exists idx_regression_runs_project on public.regression_runs(project_id);

create table if not exists public.regression_run_results (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  run_id uuid not null references public.regression_runs(id) on delete cascade,
  case_id uuid not null references public.test_cases(id) on delete cascade,
  status text not null check (status in ('Passed', 'Failed', 'In Progress', 'Blocked', 'Not Run')),
  note text,
  created_at timestamptz not null default now(),
  unique (run_id, case_id)
);

create index if not exists idx_run_results_workspace on public.regression_run_results(workspace_id);
create index if not exists idx_run_results_run on public.regression_run_results(run_id);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_member_id uuid references public.workspace_members(id) on delete set null,
  entity_type text not null check (entity_type in ('project', 'suite', 'case')),
  entity_id uuid not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_workspace on public.activity_log(workspace_id);
create index if not exists idx_activity_entity on public.activity_log(entity_type, entity_id);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  invited_by uuid references public.workspace_members(id) on delete set null,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);

create index if not exists idx_invitations_workspace on public.invitations(workspace_id);
create unique index if not exists idx_invitations_pending_unique
  on public.invitations(workspace_id, lower(email))
  where status = 'pending';
