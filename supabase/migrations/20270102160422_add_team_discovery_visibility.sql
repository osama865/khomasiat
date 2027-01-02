alter table public.teams
  add column visibility text not null default 'public'
    constraint teams_visibility_check check (visibility in ('public', 'private')),
  add column join_status text not null default 'open'
    constraint teams_join_status_check check (join_status in ('open', 'locked'));

drop policy if exists "Public can view registered teams" on public.teams;
create policy "Public can view public teams"
  on public.teams for select to anon, authenticated
  using (visibility = 'public');

drop policy if exists "Public can register a team" on public.teams;
create policy "Public can register public open teams"
  on public.teams for insert to anon, authenticated
  with check (visibility = 'public' and join_status = 'open');
