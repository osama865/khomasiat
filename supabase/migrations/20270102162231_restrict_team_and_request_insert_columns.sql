revoke insert on table public.teams from anon, authenticated;
grant insert (name, captain, phone, players) on table public.teams to anon, authenticated;

revoke insert on table public.team_join_requests from authenticated;
grant insert (team_id, player_id, player_name, player_phone)
  on table public.team_join_requests to authenticated;
