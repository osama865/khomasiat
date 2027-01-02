# Team Discovery, Membership & Notifications — Delivery Roadmap

**Project:** حجز خماسيات  
**Document type:** Product roadmap and implementation specification  
**Status:** Stages 1–2 implemented on the current feature branch; preview/browser verification remains pending; Stages 3–4 remain future work

## 1. Purpose and delivery order

This document breaks the next team-management features into four sequential stages. Each stage should be implemented and verified before moving to the next one.

1. Team Discovery
2. Player Join Requests
3. Captain's Team Management
4. In-App Notifications

The experience must remain Arabic-first, mobile-friendly, and straightforward. These features should extend the existing public booking product without making ordinary visitors navigate a complex social or administrative dashboard.

## 2. Stage 1 — Team Discovery

### Goal

Let visitors browse and find public teams by name, while making it clear whether a team is open to new members.

### Visitor experience

- The visitor opens «الفرق الموجودة» / «استكشف الفرق».
- Public teams appear in a simple list.
- The visitor can type a team name into a search field; results update as they type.
- The visitor can identify the captain and whether the team is accepting new members.
- If there are no public teams, show a helpful empty state and a direct «سجّل فريقك» action.
- If the search has no matches, show a distinct no-results message and allow the visitor to edit or clear the search.
- Team discovery remains usable on narrow mobile screens.

### Team card information

Show only:
- Team name.
- Captain name.
- Membership availability: «مفتوح للانضمام» or «مغلق حالياً».

Do not show captain phone numbers or individual player names on public discovery cards. Do not add a join button in this stage; join requests are Stage 2.

### Visibility and availability rules

- Only teams with `visibility = 'public'` may appear in public discovery.
- Teams with `visibility = 'private'` must not appear in the public list or search results.
- Membership availability is independent of visibility:
  - `join_status = 'open'`: show that the team is open to new members.
  - `join_status = 'locked'`: show that the team is currently closed.
- A private team remains hidden regardless of its join status.
- Existing teams are initially public and open so current team discovery and booking behaviour is preserved.
- Until captain controls are implemented in Stage 3, public team registration creates teams with the default public/open values. Visitors cannot set or change these fields through the public registration form.

### Data and access requirements

The `teams` table needs:
- `visibility`: `public` or `private`, default `public`.
- `join_status`: `open` or `locked`, default `open`.

Database Row Level Security must enforce public visibility. Filtering only in React is not sufficient: a public API query must not be able to retrieve private team rows. Public team registration must only create public/open teams until an authenticated captain-management flow exists.

### Stage 1 acceptance checklist

- [ ] Public teams are listed from the shared database.
- [ ] Search filters by team name as the visitor types.
- [ ] Search is case-insensitive and handles an empty query by showing all public teams.
- [ ] Private teams are excluded by database policy and application query.
- [ ] Team cards show the team name, captain, and membership availability only.
- [ ] Open and locked states have distinct, understandable labels.
- [ ] No join-request action is shown before Stage 2.
- [ ] Empty-list and no-search-results states are distinct.
- [ ] A clear team-registration action remains available.
- [ ] Existing booking and team-registration flows continue to work.
- [ ] The layout works on mobile.

## 3. Stage 2 — Player Join Requests

### Goal

Allow a player to request membership in a public team that is open to requests, and let the player follow the request's status.

### Player journey

1. Browse or search public teams.
2. Open or select a team.
3. Choose «طلب الانضمام» only when the team is open.
4. See confirmation that the request is pending.
5. View the request status later: Pending, Accepted, or Declined.
6. Become a member if the captain accepts the request.

### Rules

- A player cannot request to join a private team through public discovery.
- A player cannot submit a request to a locked team.
- Prevent duplicate active requests from the same player to the same team.
- The player can see their own requests only.
- The player cannot approve, decline, or otherwise alter the request decision.
- Players cannot cancel a pending request in Stage 2.
- A declined request can be submitted again; a pending or accepted request cannot be duplicated.
- Request submission uses a Supabase anonymous Auth session. No password, OTP, or extra login form is shown.
- The app stores the requester's name and phone as a private snapshot on the request.
- Captain review and status changes remain Stage 3.

### Stage 2 acceptance checklist

- [x] A player can request to join an open public team.
- [x] A player can see their own request statuses, including pending, accepted, and declined.
- [x] A player can reapply after a declined request.
- [x] Anonymous Auth sessions establish request ownership; RLS uses `auth.uid()` rather than trusting a browser-supplied fingerprint.
- [x] Duplicate pending/accepted requests are blocked by a database unique index.
- [x] Locked teams clearly show that requests are closed and provide no request action.
- [x] Private teams remain undiscoverable.
- [x] Duplicate active requests are prevented at the database level.
- [x] A player can see their own pending/accepted/declined requests.
- [ ] A successful acceptance creates the appropriate team membership (Stage 3).
- [x] A player cannot read or modify another player's requests.

## 4. Stage 3 — Captain's Team Management

### Goal

Give each captain a simple place to manage only the team or teams for which they hold the Captain role.

### Captain experience

- View incoming pending join requests.
- Review the requesting player's permitted profile information.
- Accept or decline each request.
- View current team members.
- Remove a member when necessary.
- Set team visibility to Public or Private.
- Set membership availability to Open or Locked.

### Rules

- Captain authority is team-specific, not a global account role.
- A user may captain one team and be a player in another.
- Only the legitimate captain of a team can manage its settings, requests, or members.
- A captain cannot manage a team merely because they are a member of it.
- Private visibility and join availability remain independent.
- Changing visibility or availability must not delete members, bookings, or team data.
- Removing a member must not delete their profile or alter historical bookings.
- The existing captain-to-account assignment process must be settled before granting management privileges to existing teams.

### Stage 3 acceptance checklist

- [ ] A captain can access management for their own team(s) only.
- [ ] A captain can see pending requests for their team.
- [ ] A captain can accept or decline a request.
- [ ] An accepted player becomes a member.
- [ ] A captain can view current members and remove a member.
- [ ] A captain can switch visibility between Public and Private.
- [ ] A captain can switch join availability between Open and Locked.
- [ ] Database permissions prevent one captain from managing another captain's team.
- [ ] Existing bookings and memberships remain intact after settings changes.
- [ ] Public discovery and booking selectors do not reveal private teams.

## 5. Stage 4 — In-App Notifications

### Goal

Keep players and captains informed about membership activity without adding unnecessary communication channels.

### Initial notification events

| Recipient | Event | Purpose |
|---|---|---|
| Captain | New join request | Prompt the captain to review the request. |
| Player | Request accepted | Confirm membership. |
| Player | Request declined | Communicate the decision. |

### Rules

- Notifications are stored in the database and persist across visits/devices.
- Each notification belongs to one intended recipient.
- Each notification links to the relevant team or request where appropriate.
- Read/unread state is stored.
- Notifications are created only after the related database operation succeeds.
- Users can read only their own notifications.
- Do not include SMS, WhatsApp, push, or email notifications in this stage unless separately approved.

### Stage 4 acceptance checklist

- [ ] Captains receive a notification for a new join request.
- [ ] Players receive a notification after acceptance or decline.
- [ ] Notifications persist after reload and across devices.
- [ ] Unread count and read/unread state are clear.
- [ ] A user cannot read another user's notifications.
- [ ] Notification links lead to the relevant team or request.
- [ ] No external messaging channel is added without approval.

## 6. Shared product and technical constraints

- Preserve the existing public booking journey.
- Keep the current lightweight profile approach and team-specific Captain/Player roles.
- Keep private-team filtering in database policies as well as the UI.
- Do not expose personal phone numbers in public discovery by default.
- Enforce permissions in Supabase, not only by hiding interface controls.
- Do not place Supabase secret or service-role keys in browser code.
- Use migrations for schema changes and keep the repository's schema documentation aligned.
- Keep Arabic wording consistent and natural for the target audience.
- Do not implement multiple stages at once. Complete and verify each stage before starting the next.

## 7. Demo data

Nine clearly marked demonstration teams are seeded in the connected database so the discovery and join-request experience has realistic sample content. Their names and captain names are fictional; their contact numbers are non-working placeholders and are never exposed through public team reads. They are tagged with `is_demo = true` so they can be identified and removed later without touching real teams.

## 8. Current scope

Stage 1 (Team Discovery) and Stage 2 (Player Join Requests) have been implemented on the current feature branch. Stage 3 and Stage 4 remain future work and must not be represented as implemented until their respective acceptance criteria have been verified.

Stage 2 depends on Supabase Anonymous Sign-Ins being enabled in the project's Auth provider settings (Dashboard → Authentication → Providers → Anonymous Sign-Ins). This setting must be confirmed in the preview/browser test before the stage is considered fully verified.

The Stage 2 checkboxes above record the implemented code and database controls. They do not mean that the browser flow has passed end-to-end testing.

The existing booking flow, team registration, and profile experience must continue to work throughout the staged delivery.
