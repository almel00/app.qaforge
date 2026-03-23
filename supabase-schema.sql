create table if not exists public.qa_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  payload jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists qa_workspaces_set_updated_at on public.qa_workspaces;
create trigger qa_workspaces_set_updated_at
before update on public.qa_workspaces
for each row
execute function public.set_updated_at();
