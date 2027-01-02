revoke select on table public.teams from anon, authenticated;
grant select (id, name, captain, created_at, visibility, join_status)
  on table public.teams to anon, authenticated;
