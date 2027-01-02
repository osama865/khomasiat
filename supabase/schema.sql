-- Khomasiat public booking schema snapshot
-- Applied to Supabase project: znjncsyjinmatvqlxrxa
-- Keep this file aligned with the live database and committed migrations.

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  captain text not null check (char_length(btrim(captain)) between 2 and 80),
  phone text not null check (char_length(btrim(phone)) between 9 and 18),
  players text[] not null default '{}',
  created_at timestamptz not null default now(),
  visibility text not null default 'public'
    constraint teams_visibility_check check (visibility in ('public', 'private')),
  join_status text not null default 'open'
    constraint teams_join_status_check check (join_status in ('open', 'locked')),
  is_demo boolean not null default false,
  constraint teams_phone_format check (phone ~ '^[+0-9()[:space:]-]{9,18}$')
);

create table public.team_join_requests (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  player_name text not null check (char_length(btrim(player_name)) between 2 and 80),
  player_phone text not null check (player_phone ~ '^[+0-9()[:space:]-]{9,18}
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete restrict,
  booking_date date not null,
  time_slot text not null check (time_slot in ('17:00','18:00','19:00','20:00','21:00','22:00','23:00')),
  contact_phone text,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now(),
  constraint bookings_not_in_past check (booking_date >= (now() at time zone 'Africa/Khartoum')::date),
  constraint bookings_contact_phone_length check (contact_phone is null or char_length(contact_phone) <= 30)
);

create unique index bookings_one_confirmed_slot_per_day
  on public.bookings (booking_date, time_slot)
  where status = 'confirmed';
create index bookings_team_id_idx on public.bookings(team_id);

alter table public.teams enable row level security;
alter table public.bookings enable row level security;
alter table public.team_join_requests enable row level security;

create policy "Public can view public teams"
  on public.teams for select to anon, authenticated
  using (visibility = 'public');

create policy "Public can register public open teams"
  on public.teams for insert to anon, authenticated
  with check (visibility = 'public' and join_status = 'open');

create policy "Players can read their own join requests"
  on public.team_join_requests for select to authenticated
  using (player_id = (select auth.uid()) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false));

create policy "Anonymous players can request open public teams"
  on public.team_join_requests for insert to authenticated
  with check (
    player_id = (select auth.uid())
    and status = 'pending'
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false)
    and exists (
      select 1 from public.teams t
      where t.id = team_join_requests.team_id
        and t.visibility = 'public'
        and t.join_status = 'open'
    )
  );

create policy "Public can view confirmed booking availability"
  on public.bookings for select to anon, authenticated
  using (status = 'confirmed');

create policy "Public can create bookings"
  on public.bookings for insert to anon, authenticated
  with check (
    status = 'confirmed'
    and booking_date >= (now() at time zone 'Africa/Khartoum')::date
    and time_slot in ('17:00','18:00','19:00','20:00','21:00','22:00','23:00')
  );

revoke all privileges on table public.teams from public, anon, authenticated;
revoke all privileges on table public.bookings from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert on public.teams to anon, authenticated;
grant select (id, name, captain, created_at, visibility, join_status, is_demo) on public.teams to anon, authenticated;
grant select, insert on public.team_join_requests to authenticated;
grant select (booking_date, time_slot) on public.bookings to anon, authenticated;
grant insert (team_id, booking_date, time_slot, contact_phone) on public.bookings to anon, authenticated;

alter publication supabase_realtime add table public.bookings;
),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

create unique index team_join_requests_one_active_per_player_idx
  on public.team_join_requests (team_id, player_id)
  where status in ('pending', 'accepted');
create index team_join_requests_player_created_idx
  on public.team_join_requests (player_id, created_at desc);
create index team_join_requests_team_status_idx
  on public.team_join_requests (team_id, status, created_at desc);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete restrict,
  booking_date date not null,
  time_slot text not null check (time_slot in ('17:00','18:00','19:00','20:00','21:00','22:00','23:00')),
  contact_phone text,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now(),
  constraint bookings_not_in_past check (booking_date >= (now() at time zone 'Africa/Khartoum')::date),
  constraint bookings_contact_phone_length check (contact_phone is null or char_length(contact_phone) <= 30)
);

create unique index bookings_one_confirmed_slot_per_day
  on public.bookings (booking_date, time_slot)
  where status = 'confirmed';
create index bookings_team_id_idx on public.bookings(team_id);

alter table public.teams enable row level security;
alter table public.bookings enable row level security;

create policy "Public can view public teams"
  on public.teams for select to anon, authenticated
  using (visibility = 'public');

create policy "Public can register public open teams"
  on public.teams for insert to anon, authenticated
  with check (visibility = 'public' and join_status = 'open');

create policy "Public can view confirmed booking availability"
  on public.bookings for select to anon, authenticated
  using (status = 'confirmed');

create policy "Public can create bookings"
  on public.bookings for insert to anon, authenticated
  with check (
    status = 'confirmed'
    and booking_date >= (now() at time zone 'Africa/Khartoum')::date
    and time_slot in ('17:00','18:00','19:00','20:00','21:00','22:00','23:00')
  );

revoke all privileges on table public.teams from public, anon, authenticated;
revoke all privileges on table public.bookings from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert on public.teams to anon, authenticated;
grant select (id, name, captain, created_at, visibility, join_status) on public.teams to anon, authenticated;
grant select (booking_date, time_slot) on public.bookings to anon, authenticated;
grant insert (team_id, booking_date, time_slot, contact_phone) on public.bookings to anon, authenticated;

alter publication supabase_realtime add table public.bookings;
