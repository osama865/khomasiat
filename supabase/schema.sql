-- Khomasiat public booking schema
-- Applied to Supabase project: znjncsyjinmatvqlxrxa

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  captain text not null check (char_length(btrim(captain)) between 2 and 80),
  phone text not null check (char_length(btrim(phone)) between 9 and 18),
  constraint teams_phone_format check (phone ~ '^[+0-9()[:space:]-]{9,18}
  players text[] not null default '{}',
  created_at timestamptz not null default now()
);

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

create policy "Public can view registered teams"
  on public.teams for select to anon, authenticated
  using (true);

create policy "Public can register a team"
  on public.teams for insert to anon, authenticated
  with check (true);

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
grant select, insert on public.teams to anon, authenticated;
grant select (booking_date, time_slot) on public.bookings to anon, authenticated;
grant insert (team_id, booking_date, time_slot, contact_phone) on public.bookings to anon, authenticated;

alter publication supabase_realtime add table public.bookings;
),
  players text[] not null default '{}',
  created_at timestamptz not null default now()
);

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

create policy "Public can view registered teams"
  on public.teams for select to anon, authenticated
  using (true);

create policy "Public can register a team"
  on public.teams for insert to anon, authenticated
  with check (true);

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
grant select, insert on public.teams to anon, authenticated;
grant select (booking_date, time_slot) on public.bookings to anon, authenticated;
grant insert (team_id, booking_date, time_slot, contact_phone) on public.bookings to anon, authenticated;

alter publication supabase_realtime add table public.bookings;
