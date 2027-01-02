drop policy if exists "Players can read their own join requests" on public.team_join_requests;
drop policy if exists "Anonymous players can request open public teams" on public.team_join_requests;

create policy "Players can read their own join requests"
  on public.team_join_requests
  for select to authenticated
  using (
    player_id = (select auth.uid())
    and coalesce((((select auth.jwt()) ->> 'is_anonymous')::boolean), false)
  );

create policy "Anonymous players can request open public teams"
  on public.team_join_requests
  for insert to authenticated
  with check (
    player_id = (select auth.uid())
    and status = 'pending'
    and coalesce((((select auth.jwt()) ->> 'is_anonymous')::boolean), false)
    and exists (
      select 1 from public.teams t
      where t.id = team_join_requests.team_id
        and t.visibility = 'public'
        and t.join_status = 'open'
    )
  );
