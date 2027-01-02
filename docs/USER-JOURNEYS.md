# User Journeys & UX Requirements

**Project:** حجز خماسيات  
**Document type:** Product / UX requirements  
**Status:** Working specification for implementation

## 1. Purpose

Define two straightforward user journeys for the Khomasiat website:

1. A first-time visitor who has just arrived at the website.
2. A returning visitor who already has a registered team and wants to book a playing time.

The interface should remain simple, direct, Arabic-first, and suitable for phone screens. Avoid unnecessary steps, duplicate information, and dashboard-like complexity for ordinary visitors.

## 2. Core UX principles

- Make the visitor's next action obvious.
- Separate the two main paths on the homepage.
- Do not make returning teams repeat the introduction or team-registration process.
- Keep forms short and ask only for information needed at that step.
- Show unavailable times clearly and prevent selecting them.
- Use familiar, natural Sudanese Arabic wording.
- Make the mobile experience a priority.
- After completing an action, show clear feedback and the next useful action.

## 3. Journey A — First-time visitor

### Goal

Help a new visitor understand the service, discover existing teams, register a team if needed, and reach the booking process without confusion.

### Step A1 — Landing page

The homepage is the main decision point. It should introduce the venue briefly and present two clear paths:

**Path 1: «عندك فريق ومسجّل معانا؟»**
- Supporting text: «أختار فريقك واحجز الزمن المناسب.»
- Primary action: «احجز لفريقك»
- This leads directly to the existing-team booking flow.

**Path 2: «أول مرة تزورنا؟»**
- Supporting text: «شوف الفرق الموجودة أو سجّل فريقك الجديد.»
- Primary action: «استكشف الفرق»
- This leads to the teams discovery / registration area.

Suggested landing-page content:
- Brand name: «حجز خماسيات»
- Main heading: «جاهز للكورة؟»
- Supporting line: «احجز زمنك وتعال ألعب.»
- A concise indication of the playing hours, where accurate.

Do not overload the landing page with administrative statistics or secondary information. The two actions should be visually prominent.

### Step A2 — Discover existing teams

Show a simple, searchable list of **public** teams.

Each team card should show only the information needed for discovery:
- Team name.
- Captain name.
- Membership availability: open or currently closed.

Provide a search field that filters by team name as the visitor types. Search results must never include private teams. Do not expose captain phone numbers or individual player names on discovery cards.

A player can request to join a team that is open. If the player has not entered their name and phone yet, the profile step opens first and the request continues after the profile is saved. The player can see their own request status (pending, accepted, or declined) under «طلبات الانضمام». A declined request can be submitted again. Captain review and the ability to change team availability are handled in the later captain-management stage.

Provide a clear action to register a new team, such as «سجّل فريقك».

### Step A3 — Register a new team

Keep team registration straightforward. Collect:
- Team name.
- Captain name.
- Captain phone number (required).
- Player names (optional; each player has a separate input, with add and remove controls and no fixed limit).
- A «الكابتن أنا» checkbox. When selected, automatically fill the captain name and phone from the visitor's saved profile; the fields remain editable.

The captain's phone number is required so the venue can contact the responsible person about the team and its booking. Validate the format at a basic level and display a helpful error if it is invalid.

Do not describe basic phone-number collection as verified identity or ownership. SMS/OTP verification would be a separate future capability.

### Step A4 — Continue directly to booking

After successful team registration:
- Show a clear success message, for example: «تمام، الفريق اتضاف.»
- Present an immediate action: «احجز زمن لفريقك».
- Carry the newly created team into the booking flow as the selected team.

Do not force the user to return to the homepage, find the team again, or repeat the registration details.

## 4. Journey B — Returning visitor with an existing team

### Goal

Allow a returning team to book a date and available time with as few steps as practical.

### Step B1 — Choose the existing-team path

From the homepage, the visitor selects «عندك فريق ومسجّل معانا؟» / «احجز لفريقك».

Take the visitor directly to booking. Do not require them to browse the teams list first.

### Step B2 — Select the team

Show registered teams in a simple selector or list.

- The visitor selects the team making the booking.
- Display the selected team clearly in the booking summary.
- If no teams are available, explain that a team must be registered first and provide a direct link/action to register one.

### Step B3 — Select date and time

- Allow selection of today or a future date; past dates must not be bookable.
- Show the available time slots for the selected date.
- Clearly distinguish available and booked slots.
- Disable booked slots so they cannot be selected.
- When the date changes, update the availability display for that date.
- If the previously selected time is unavailable on the newly selected date, select a valid available time or ask the visitor to choose another.

The current playing hours are 05:00 through 23:00, with hourly slots. Treat these as configurable product data rather than wording that should be duplicated throughout the interface.

### Step B4 — Review and confirm

Before confirmation, show a compact summary:
- Team name.
- Selected date.
- Selected time.
- Captain/contact details where useful.

The visitor should be able to correct the date, time, or team before confirming.

On submission:
- Check availability again before creating the booking.
- Prevent a duplicate booking for an already occupied date/time.
- If the time has become unavailable, explain this and let the visitor choose another.
- If successful, save the booking and show a clear confirmation.

### Step B5 — Confirmation

Use concise, friendly wording, for example:

«تمام، حجز فريقك اتسجّل.»

Show the booking details:
- Team name.
- Date.
- Time.

Provide a simple way to return to the homepage or view the booking. Do not imply that a booking has been manually reviewed or separately approved unless that process exists.

## 5. Shared interface and behaviour requirements

| Area | Requirement |
|---|---|
| Homepage | Present the two journeys as the main choices. |
| Navigation | Keep navigation minimal and labels understandable. |
| Team registration | Require captain phone number; player list remains optional and unlimited. |
| Booking | Require team, date, and available time. |
| Availability | Booked times are visibly unavailable and cannot be selected. |
| Feedback | Show clear success and error messages close to the relevant action. |
| Mobile | Forms, buttons, time slots, and team cards must work comfortably on narrow screens. |
| Language | Use consistent, natural Sudanese Arabic throughout the visitor experience. |
| Continuity | After team creation, carry the new team directly into booking. |

## 6. Suggested wording

Use wording consistently and avoid switching between multiple labels for the same action.

| Purpose | Suggested Arabic wording |
|---|---|
| Main welcome | «يا مرحب بيك» |
| Main heading | «جاهز للكورة؟» |
| Main supporting line | «احجز زمنك وتعال ألعب.» |
| Existing team path | «عندك فريق ومسجّل معانا؟» |
| Existing team action | «احجز لفريقك» |
| New visitor path | «أول مرة تزورنا؟» |
| Explore teams | «استكشف الفرق» |
| Register team | «سجّل فريقك» |
| Continue after registration | «احجز زمن لفريقك» |
| Unavailable slot | «محجوز» |
| Available slot | «متاح» |
| Booking success | «تمام، حجز فريقك اتسجّل.» |

## 7. Shared database and current technical boundaries

The visitor journeys are now connected to a shared Supabase Postgres database.

- Teams are stored in the `teams` table and are visible across devices.
- Bookings are stored in the `bookings` table and are visible across devices.
- Availability is loaded from the database for the selected date.
- Supabase Realtime notifies connected pages when booking rows change.
- A database unique index prevents more than one confirmed booking for the same date and time, including simultaneous booking attempts.
- Public visitors can register teams and create bookings, but cannot update or delete existing records.
- Public booking reads expose only the date and time columns; contact phone numbers and internal booking identifiers are not exposed through the public Data API.
- Captain phone numbers and player-name arrays are not publicly readable through the Data API; public discovery cards show only team name, captain name, and membership availability.

The website uses a Supabase publishable key. Row Level Security and explicit table/column grants are enabled; a service-role or secret key must never be placed in browser code.

The captain phone number is collected for contact purposes, but basic format validation does not verify that the person owns or controls the number. SMS/OTP verification is not currently included.

A private management workflow for cancellations, edits, and administrative oversight is not yet implemented. Public users cannot cancel or edit bookings themselves.

## 8. Acceptance checklist

### First-time visitor
- [ ] Homepage clearly presents the existing-team and first-time-visitor paths.
- [ ] New visitor can view the registered teams.
- [ ] New visitor can open team registration.
- [ ] Team registration requires team name, captain name, and captain phone number.
- [ ] Player names are optional, each in its own input, with simple add/remove controls and no fixed limit.
- [ ] «الكابتن أنا» fills the captain name and phone from the saved visitor profile.
- [ ] The captain name and phone can still be edited after autofill.
- [ ] Invalid phone-number input produces a clear message.
- [ ] Successful registration offers an immediate route to booking.
- [ ] Newly registered team is already selected in the booking flow.

### Returning team
- [ ] Existing-team path opens booking directly.
- [ ] Visitor can select a registered team.
- [ ] Empty team list provides a clear registration route.
- [ ] Visitor can choose a valid date.
- [ ] Availability corresponds to the selected date.
- [ ] Booked slots are disabled and labelled.
- [ ] Visitor can review team, date, and time before confirmation.
- [ ] Duplicate or unavailable booking is rejected with a helpful message.
- [ ] Successful booking displays the booking details.

### Overall experience
- [ ] Both journeys are usable on mobile.
- [ ] The interface remains visually simple and avoids unnecessary steps.
- [ ] Arabic wording is consistent and natural.
- [ ] The interface does not claim shared, live, or verified behaviour that the current implementation does not support.

## 9. Implementation guidance

Use this document as the reference when changing the homepage, team registration, booking form, and confirmation states. Keep the implementation aligned with the existing React + Vite structure and current visual direction.

A shared backend stores teams and bookings. Keep public visitor journeys free of sign-in requirements. Any future private management interface must use a separate authenticated access model and narrowly scoped permissions. SMS verification, payments, and automated notifications remain separate future features.
