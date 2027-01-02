# Team Accounts, Privacy & Membership — Product Requirements

**Project:** حجز خماسيات  
**Document type:** Product / functional requirements  
**Status:** Stages 1–2 implemented on the current feature branch; Stages 3–4 remain future work

## 1. Purpose

Define the next product layer for team management:

- Introduce lightweight user accounts identified by a name and phone number.
- Assign **Captain** and **Player** roles per team membership, not as mutually exclusive global account types.
- Give captains control over each team's discoverability and whether it accepts membership requests.
- Let players search for teams and request to join.
- Introduce a fixed selection of 10 ready-made male 3D avatars, with no customisation in the initial version.
- Introduce a basic notification system so users can follow important events.

The aim is to add these capabilities without making the booking experience feel like a complicated social network or administration dashboard.

## 2. Important account model clarification

Accounts are intentionally lightweight. The proposed account profile contains:

- Name.
- Phone number.
- A user-selected 3D avatar.

There are no conventional username/password credentials in this proposed model. Captain and Player are **team-specific roles**, not mutually exclusive global account types. A person may be a captain in one team and a player in another, and may participate in multiple teams.

### Browser fingerprinting and account recognition

Browser fingerprinting remains a client-side recognition hint, not an authorization credential. For database-backed membership requests, the app creates a Supabase anonymous Auth session automatically, without asking for an email, password, OTP, or additional form step. Request ownership is enforced with the authenticated user ID (`auth.uid()`) and Row Level Security.

Anonymous Auth must be enabled in Supabase Auth provider settings. An anonymous session persists in the same browser, but it cannot be recovered after browser data is cleared or on another device. Cross-device account recovery would require a future account-linking or phone-verification decision.

Existing teams still need an initial assignment process so their current captains are associated with the correct accounts.

## 3. Account types

### 3.1 Captain

A user acting as a Captain is assigned responsibility for managing a particular team.

Expected capabilities:

- Manage the team or teams assigned to that captain, subject to the ownership-verification rules.
- Change the team's visibility between public and private.
- Change whether the team accepts requests to join.
- Review incoming join requests.
- Accept or decline join requests.
- Receive notifications about membership activity and relevant team events.

A user's Captain or Player role is evaluated separately for each team. The same user can captain Team A, play for Team B, and captain or play for additional teams. Captain privileges apply only to teams for which the user has an explicitly assigned captain membership. A player role in one team does not grant captain privileges in another.

### 3.2 Player

A user acting as a Player is a member of a particular team without captain privileges for that team.

Expected capabilities:

- Search and browse discoverable teams.
- View the public information made available for a team.
- Request to join a team that is accepting requests.
- See the status of their own join requests.
- Receive notifications about their requests and membership decisions.
- View the teams they have successfully joined.

A user can be a Player in one team and a Captain in another at the same time. Captain controls are available only in the context of teams where that user has the Captain role.

## 4. Team visibility: Public and Private

Each team has a visibility setting controlled by its captain.

### Public team

- Appears in the teams list.
- Can appear in team search results.
- Can be discovered by visitors looking for a team.
- May receive join requests if its join-request setting is also enabled.

### Private team

- Does not appear in public team listings.
- Does not appear in team search results.
- Does not appear in public available-team discovery.
- Must not be exposed through public search, list, or discovery queries.
- Remains manageable by its legitimate captain.
- Its existing bookings must remain intact when visibility changes.

Making a team private is a discoverability setting. It does not, by itself, mean that the team is deleted, that its existing members are removed, or that its existing bookings are cancelled.

The product still needs a deliberate way for a captain to share a private team with invited people if private-team invitations are desired. An invite link/code is a possible future design, not a confirmed requirement in this initial scope.

## 5. Team joining: Open and Locked

Each team has a separate setting controlling whether it accepts join requests.

### Open to requests

- Eligible players can submit a request to join.
- The captain receives a notification about the new request.
- The request appears in the captain's membership-request area.
- The captain can accept or decline it.
- The player receives a notification when the request is decided.

### Locked to requests

- Players cannot submit new requests to join.
- The team should communicate clearly that it is not accepting requests.
- Existing members remain members.
- Existing bookings and team data remain unchanged.
- The captain can unlock the team later to accept requests again.

**Visibility and join availability are independent settings.** This creates four possible states:

| Visibility | Join setting | Expected public behaviour |
|---|---|---|
| Public | Open | Discoverable; eligible players can request to join. |
| Public | Locked | Discoverable; players can see that requests are closed and cannot submit one. |
| Private | Open | Hidden from public discovery. Public users cannot find it to request membership. |
| Private | Locked | Hidden from public discovery and not accepting requests. |

A private team being technically set to Open does not make it publicly requestable because the team is not discoverable. Any future invitation mechanism must define whether invited players can request or accept membership privately.

## 6. Team search and discovery

A team-search feature will allow users to find teams.

Initial requirements:

- Search only teams that are Public.
- Private teams must never appear in search results.
- Search results should use a concise team card and avoid exposing unnecessary personal information.
- A result should communicate whether the team is accepting join requests.
- If the team is Locked, the join-request action must be unavailable and the reason should be clear.
- Search should remain simple and usable on mobile.

The exact search fields, filters, ranking, and empty-state wording can be decided during UX design. Team name is the natural minimum search field.

## 7. Join-request journey

### Player journey

1. The player opens team discovery/search.
2. The player searches or browses public teams.
3. The player opens a team's public details.
4. If the team is Open, the player chooses the request-to-join action.
5. The system creates a pending request associated with the player and team.
6. The player sees confirmation that the request was sent.
7. The player can see whether the request is Pending, Accepted, or Declined.
8. The player receives a notification when the captain makes a decision.

The system should prevent duplicate active requests from the same player to the same team. The player should not be able to submit a request while the team is Locked.

### Captain journey

1. The captain opens the team's management area.
2. The captain sees pending join requests.
3. The captain opens a request and reviews the player's permitted profile information.
4. The captain accepts or declines the request.
5. The request status is updated.
6. The player is notified of the decision.
7. If accepted, the player becomes a member of that team.

The captain must not be able to accept or decline requests for a team they do not manage.

## 8. Basic notification system

The initial notification system should focus on useful, actionable events rather than frequent or promotional messages.

### Initial notification events

| Recipient | Event | Notification purpose |
|---|---|---|
| Captain | A player submits a join request | Tell the captain that a new request needs review. |
| Player | Captain accepts the request | Confirm that the player has joined the team. |
| Player | Captain declines the request | Communicate the decision clearly. |
| Player | Request status changes for another valid reason | Keep the player informed of the current state. |

Initial product direction: an **in-app notification inbox/list** is the simplest baseline. SMS, WhatsApp, push notifications, and email are not included unless separately approved.

Notifications should:

- Be linked to the relevant team or join request.
- Show whether they have been read.
- Be stored so users can see them after leaving and returning to the site.
- Avoid exposing private team details to users who are not authorised to see them.
- Be generated from successful database events, not merely from a button being clicked.

The exact notification UI (badge, list, unread count, and navigation) can be designed later.

## 9. Relationship to the existing booking system

The current public booking journey must remain straightforward.

- Team privacy and membership features must not break existing bookings.
- A team becoming Private must not delete or cancel its bookings.
- Locking a team must not remove current members or affect bookings.
- The project must decide whether booking a team requires the booker to be its captain, an accepted member, or simply a person with the team's booking access. This is not settled by the current requirements.
- The current public booking flow allows visitors to select registered teams. Once private teams exist, public booking selectors must not expose private teams. The authorised captain's booking path must still be defined.
- Existing teams and their current captain details need a safe migration/claiming path when accounts are introduced.

## 10. Data and permission concepts

The implementation will likely need separate records for:

- User profiles/accounts, including avatar selection/configuration.
- Team memberships with a role per user-team relationship (Captain or Player).
- Team-to-captain ownership or captain assignment.
- Team membership.
- Join requests and their status/history.
- Notifications and read state.
- Team visibility and join-request settings.

These are conceptual data requirements, not a final database schema. Exact tables, constraints, indexes, and policies must be designed against the existing Supabase schema before implementation.

Permissions must be enforced by the backend/database, not only by hiding buttons in the interface. In particular:

- Only the legitimate captain can change their team's visibility or join setting.
- Only the legitimate captain can decide requests for their team.
- Players can create and view their own requests, not alter another player's requests.
- Private teams must be excluded by database access rules as well as the UI.
- Users must not be able to read another user's private account information or notifications.
- The browser must never receive a Supabase secret/service-role key.

## 11. Privacy and personal information

A phone number is personal contact information.

- Do not expose every account's phone number in public team search by default.
- Only display contact details where there is a clear product need and an intentional visibility rule.
- A player viewing a team should see only the information intended for public team discovery.
- Notification content should not reveal private team information to unauthorised users.
- Account and membership data should be protected with narrowly scoped database policies.

The earlier public MVP displayed captain phone numbers on team cards. Stage 1 discovery now hides captain phone numbers and player-name arrays from public Data API reads and displays only the team name, captain name, and membership availability. The phone remains stored for operational contact, but public visibility is not enabled.

## 12. User avatars

Users will choose from a fixed set of **10 ready-made male 3D avatars**. The player base for this product is exclusively male, so the initial avatar collection will contain male characters only.

Initial requirements:

- Provide exactly 10 ready-made avatars in one consistent 3D visual style.
- Users choose one avatar from the collection; they cannot customise facial features, hair, clothing, or other attributes in this version.
- The avatars should have varied skin tones, hairstyles, facial hair, and accessories so users can select a character that broadly resembles them.
- Use the visual direction of the Instagram reference shared by the product owner, where accessible; the intended result is a friendly, stylised 3D character rather than a photograph or realistic portrait.
- Make one avatar the default for users who do not make a selection.
- Store the selected avatar with the user's account so it remains consistent across devices.
- Show the selected avatar in relevant places such as team member lists, player profiles, join requests, and notifications where appropriate.

### Initial avatar collection

1. Dark-skinned, bald, clean-shaven.
2. Dark-skinned, full/thick hair, clean-shaven.
3. Light-skinned, wearing glasses.
4. Light-skinned, with a beard.
5. Dark-skinned, with a beard.
6. Dark-skinned, short curly hair, clean-shaven.
7. Dark-skinned, short hair with a fade, clean-shaven.
8. Dark-skinned, medium-length curly hair, clean-shaven.
9. Light-skinned, short dark hair, clean-shaven.
10. Light-skinned, bald, clean-shaven.

The list defines the initial character concepts. The final artwork should keep the same proportions, rendering quality, lighting, and overall style across all ten options.

## 13. UX principles

- Keep account creation short: name and phone number, with only essential additional steps.
- Clearly distinguish Captain and Player without introducing unnecessary complexity.
- Make captain controls easy to find but keep them out of ordinary player journeys.
- Use clear labels for Public/Private and Open/Locked.
- Explain the effect of a setting before or when the captain changes it.
- Keep team search focused and fast.
- Make join-request status understandable at a glance.
- Make notifications concise and actionable.
- Prioritise mobile layouts and natural Sudanese Arabic wording.
- Preserve the existing direct booking experience.

## 14. Decisions required before implementation

The following points are intentionally unresolved; they should be agreed before database and UI implementation.

1. **Captain assignment:** How are existing teams and their current captains linked to the first accounts? Who can create or transfer captain membership?
2. **Account uniqueness:** Can one phone number have only one account? How are duplicate profiles or shared phone numbers handled?
3. **Team roles:** Can a team have more than one captain, or exactly one? (A user can already hold different roles across different teams.)
4. **Membership rules:** Can a player belong to multiple teams? Can a player leave a team? Can a captain remove a member?
5. **Request lifecycle:** Can a player cancel a pending request? Can a declined player submit another request later? Do requests expire?
6. **Private teams:** Should captains be able to invite people to private teams through a link/code, or should private teams remain accessible only to existing members and the captain?
7. **Booking permissions:** Who is allowed to book for a team after accounts and memberships are introduced?
8. **Phone-number visibility:** Should captain/player phone numbers be public, visible only to members, or hidden except where explicitly shared?
9. **Notifications:** Confirm in-app notifications as the first channel; decide whether any SMS/WhatsApp/push channel is required later?

## 15. Delivery boundary

This document records the intended product behaviour and the unresolved decisions. The staged delivery sequence and acceptance criteria are tracked in [Team Discovery, Membership & Notifications — Delivery Roadmap](TEAM-DISCOVERY-AND-MEMBERSHIP-ROADMAP.md).

Stage 1 (public team discovery, team-name search, public/private visibility filtering, and open/locked membership status display) is implemented on the current feature branch. It has not been merged to the production branch or deployed as part of this work.

Stages 2–4 (player join requests, captain management, and in-app notifications) remain future work. Persistent account identity, verified captain ownership, and the complete membership system are not yet implemented. The existing booking flow remains in place and must be preserved.

## 16. Acceptance checklist

### Accounts and permissions
- [ ] Lightweight user profiles store name, phone number, and avatar configuration.
- [ ] Browser fingerprinting is used as the agreed account-recognition mechanism for the initial version.
- [ ] Existing teams can be safely assigned to their legitimate captains.
- [ ] Captain and Player roles are stored per team membership.
- [ ] A user can captain one team and play in another, and can belong to multiple teams.
- [ ] Captain-only actions are enforced by backend permissions.

### Privacy and team settings
- [ ] Captains can set their team to Public or Private.
- [ ] Private teams do not appear in public lists or search.
- [ ] Captains can set join requests to Open or Locked.
- [ ] Locked teams cannot receive new join requests.
- [ ] Existing memberships and bookings remain intact when settings change.

### Search and joining
- [ ] Players can search public teams.
- [ ] Search does not reveal private teams.
- [ ] Players can submit a request to an Open team.
- [ ] Duplicate active requests are prevented.
- [ ] Captains can review and decide requests for their own teams only.
- [ ] Players can see their request status and resulting membership.

### Avatars
- [ ] Users can choose from exactly 10 ready-made male 3D avatars.
- [ ] Avatar customisation is not included in the initial version.
- [ ] Avatar selection persists across devices.
- [ ] A default avatar is available.
- [ ] All avatars share a consistent visual style and appear in relevant team and membership views.

### Notifications
- [ ] Captains are notified about new join requests.
- [ ] Players are notified about acceptance or decline.
- [ ] Notifications persist and have read/unread state.
- [ ] Notification access is private to the intended recipient.

### Existing booking experience
- [ ] Existing booking journeys continue to work.
- [ ] Public booking selectors do not expose private teams.
- [ ] Booking permissions for captains and members are explicitly defined.
- [ ] Team settings do not silently alter or cancel existing bookings.
