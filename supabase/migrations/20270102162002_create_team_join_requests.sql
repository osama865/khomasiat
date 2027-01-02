create table public.team_join_requests (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  player_name text not null
    constraint team_join_requests_player_name_length check (char_length(btrim(player_name)) between 2 and 80),
  player_phone text not null
    constraint team_join_requests_player_phone_format check (player_phone ~ '^[+0-9()[:space:]-]{9,18}$'),
  status text not null default 'pending'
    constraint team_join_requests_status_check check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create unique index team_join_requests_one_active_per_player_idx
  on public.team_join_requests (team_id, player_id)
  where status in ('pending', 'accepted');
create index team_join_requests_player_created_idx
  on public.team_join_requests (player_id, created_at desc);
create index team_join_requests_team_status_idx
  on public.team_join_requests (team_id, status, created_at desc);

alter table public.team_join_requests enable row level security;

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
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false)
    and exists (
      select 1
      from public.teams t
      where t.id = team_join_requests.team_id
        and t.visibility = 'public'
        and t.join_status = 'open'
    )
  );

revoke all on table public.team_join_requests from public, anon, authenticated;
grant select, insert on table public.team_join_requests to authenticated;
