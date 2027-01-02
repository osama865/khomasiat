# Supabase Backend — Khomasiat

**Project:** ملعب الثغر — شندي  
**Supabase project:** `khomasiat`  
**Project reference:** `znjncsyjinmatvqlxrxa`  
**Region:** `ap-south-1` (Mumbai)  
**Status:** Database created and connected in application code

## 1. Purpose

Supabase provides shared storage for registered teams and public bookings. It replaces browser-only `localStorage` so visitors using different devices see the same teams and availability.

## 2. Application configuration

The React + Vite application reads these variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The URL is:

`https://znjncsyjinmatvqlxrxa.supabase.co`

Copy `.env.example` to `.env.local` for local development and add the project publishable key. Do not commit `.env.local`.

For Cloudflare Pages, add both variables under the project's environment variables for the production deployment, then trigger a new deployment. Add them to Preview only if preview deployments should use the same database.

Never place a Supabase secret or service-role key in frontend environment variables or browser code.

## 3. Database tables

### `teams`

| Column | Purpose |
|---|---|
| `id` | UUID primary key |
| `name` | Team name |
| `captain` | Captain's name |
| `phone` | Captain's contact number |
| `players` | Optional player names |
| `created_at` | Registration timestamp |
| `visibility` | `public` or `private`; defaults to `public` |
| `join_status` | `open` or `locked`; defaults to `open` |
| `is_demo` | Marks seeded demonstration teams; defaults to `false` |

### `team_join_requests`

| Column | Purpose |
|---|---|
| `id` | Request UUID |
| `team_id` | Requested public team |
| `player_id` | Supabase anonymous Auth user who submitted the request |
| `player_name` | Player name snapshot at submission |
| `player_phone` | Player phone snapshot at submission; private to the requester and future team-management permissions |
| `status` | `pending`, `accepted`, or `declined`; new requests are always `pending` |
| `created_at` | Submission timestamp |

A partial unique index prevents more than one pending or accepted request for the same player/team pair. A declined request can be submitted again.

### `bookings`

| Column | Purpose |
|---|---|
| `id` | UUID primary key |
| `team_id` | Reference to the registered team |
| `booking_date` | Playing date |
| `time_slot` | One of 17:00–23:00 |
| `contact_phone` | Optional booking contact |
| `status` | `confirmed` or `cancelled` |
| `created_at` | Booking timestamp |

A partial unique index on `(booking_date, time_slot)` for confirmed bookings prevents double-booking at the database level.

## 4. Public access and security

- Row Level Security is enabled on all three tables.
- Anonymous visitors can read public teams only; Row Level Security excludes private teams.
- Public Data API reads are limited to team ID, name, captain name, creation timestamp, visibility, membership status, and the demo marker. Captain phone numbers and player-name arrays are not publicly readable.
- Anonymous visitors can register public teams with the default `open` membership status. Public clients can insert only team name, captain name, phone, and player names; visibility, join status, and the demo marker are database-controlled.
- Join requests require a Supabase anonymous Auth session. Each player can read only their own requests and can insert only the team, player ID, name, and phone fields for a public team that is currently open. The database supplies the request ID, timestamp, and pending status.
- Anonymous users cannot update or delete requests, cannot read other players' requests, and cannot approve or decline requests. Captain decisions are Stage 3.
- Nine fictional demonstration teams are tagged with `is_demo = true`. Their phone values are non-working placeholders and are not exposed by the public Data API.
- Anonymous sign-ins must be enabled under Supabase Dashboard → Authentication → Providers → Anonymous Sign-Ins. The app creates the guest session when a player first requests to join; the session is persisted by the Supabase client in that browser.
- Anonymous sessions are browser/device-bound. Clearing browser data or switching devices loses access to that guest identity; the browser fingerprint is not used as a database authorization credential.
- Public team discovery displays the team name, captain name, membership availability, and a «فريق تجريبي» marker only for seeded demo rows. It does not display captain phone numbers or individual player names on the discovery card.
- Anonymous visitors can read only the booking date/time columns needed to display availability.
- Anonymous visitors can create bookings but cannot update or delete teams or bookings.
- Booking contact numbers and booking IDs are not granted to the public Data API.
- Captain phone numbers are stored for operational contact but are not publicly readable through the Data API. Player-name arrays are also not publicly readable.
- Realtime is enabled for booking changes so open pages can refresh availability.

This is a public booking MVP, not an authenticated administration system. Add a separate authenticated management workflow before enabling cancellation, editing, or staff-only operations.

## 5. Local development

1. Copy `.env.example` to `.env.local`.
2. Set the Supabase URL and publishable key.
3. Install dependencies with `npm install`.
4. Start the Vite development server with `npm run dev`.

## 6. Deployment checklist

- [ ] Add `VITE_SUPABASE_URL` to Cloudflare Pages.
- [ ] Add `VITE_SUPABASE_PUBLISHABLE_KEY` to Cloudflare Pages.
- [ ] Redeploy the Pages project.
- [ ] Verify teams load from a second device.
- [ ] Register a test team and confirm it appears on another device.
- [ ] Create a test booking and confirm the slot becomes unavailable elsewhere.
- [ ] Attempt a simultaneous duplicate booking and confirm only one succeeds.
- [ ] Confirm public discovery does not expose captain phone numbers or player-name arrays.
- [ ] Build and test the site on desktop and mobile.

## 7. Schema source

The current schema snapshot is maintained in `supabase/schema.sql`. The live database was provisioned through the connected Supabase project tools. Keep this schema snapshot aligned with any future database changes.
