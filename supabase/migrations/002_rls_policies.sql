-- 002_rls_policies.sql
-- RLS helpers and policies for workspace-scoped access

create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
      and wm.status = 'active'
  );
$$;

create or replace function public.is_workspace_admin(ws_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
      and wm.status = 'active'
      and wm.role in ('owner', 'admin')
  );
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.projects enable row level security;
alter table public.test_suites enable row level security;
alter table public.test_cases enable row level security;
alter table public.test_steps enable row level security;
alter table public.regression_runs enable row level security;
alter table public.regression_run_results enable row level security;
alter table public.activity_log enable row level security;
alter table public.invitations enable row level security;

-- workspaces
create policy "workspace members can read workspace"
on public.workspaces for select
using (public.is_workspace_member(id));

create policy "workspace owner can create workspace"
on public.workspaces for insert
to authenticated
with check (owner_id = auth.uid());

create policy "workspace admin can update workspace"
on public.workspaces for update
to authenticated
using (public.is_workspace_admin(id))
with check (public.is_workspace_admin(id));

-- workspace_members
create policy "workspace members can read members"
on public.workspace_members for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace admin can add members"
on public.workspace_members for insert
to authenticated
with check (public.is_workspace_admin(workspace_id));

create policy "workspace admin can update members"
on public.workspace_members for update
to authenticated
using (public.is_workspace_admin(workspace_id))
with check (public.is_workspace_admin(workspace_id));

create policy "workspace admin can remove members"
on public.workspace_members for delete
to authenticated
using (public.is_workspace_admin(workspace_id));

-- Generic workspace-scoped tables
create policy "workspace members can read projects"
on public.projects for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert projects"
on public.projects for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update projects"
on public.projects for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete projects"
on public.projects for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read suites"
on public.test_suites for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert suites"
on public.test_suites for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update suites"
on public.test_suites for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete suites"
on public.test_suites for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read cases"
on public.test_cases for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert cases"
on public.test_cases for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update cases"
on public.test_cases for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete cases"
on public.test_cases for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read steps"
on public.test_steps for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert steps"
on public.test_steps for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update steps"
on public.test_steps for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete steps"
on public.test_steps for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read runs"
on public.regression_runs for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert runs"
on public.regression_runs for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update runs"
on public.regression_runs for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete runs"
on public.regression_runs for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read run results"
on public.regression_run_results for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can insert run results"
on public.regression_run_results for insert
to authenticated
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can update run results"
on public.regression_run_results for update
to authenticated
using (public.is_workspace_member(workspace_id))
with check (public.is_workspace_member(workspace_id));

create policy "workspace members can delete run results"
on public.regression_run_results for delete
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "workspace members can read activity"
on public.activity_log for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "no direct insert activity"
on public.activity_log for insert
to authenticated
with check (false);

create policy "no direct update activity"
on public.activity_log for update
to authenticated
using (false)
with check (false);

create policy "no direct delete activity"
on public.activity_log for delete
to authenticated
using (false);

-- invitations
create policy "workspace members can read invites"
on public.invitations for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy "owner or admin can invite"
on public.invitations for insert
to authenticated
with check (public.is_workspace_admin(workspace_id));

create policy "owner or admin can update invites"
on public.invitations for update
to authenticated
using (public.is_workspace_admin(workspace_id))
with check (public.is_workspace_admin(workspace_id));

create policy "owner or admin can delete invites"
on public.invitations for delete
to authenticated
using (public.is_workspace_admin(workspace_id));
