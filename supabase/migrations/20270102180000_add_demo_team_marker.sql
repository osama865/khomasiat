alter table public.teams
  add column is_demo boolean not null default false;

revoke select on table public.teams from anon, authenticated;
grant select (id, name, captain, created_at, visibility, join_status, is_demo)
  on table public.teams to anon, authenticated;
