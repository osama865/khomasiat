# Team Accounts, Privacy & Membership — Product Requirements

**Project:** حجز خماسيات  
**Document type:** Product / functional requirements  
**Status:** Initial working specification — requirements documented; implementation not started

## 1. Purpose

Define the next product layer for team management:

- Introduce simple accounts with two account types: **Captain** and **Player**.
- Give captains control over their team's discoverability and whether it accepts membership requests.
- Let players search for teams and request to join.
- Introduce a basic notification system so users can follow important events.

The aim is to add these capabilities without making the booking experience feel like a complicated social network or administration dashboard.

## 2. Important account model clarification

Accounts are intentionally lightweight. The proposed account information is:

- Name.
- Phone number.
- Account type: Captain or Player.

There are no conventional username/password credentials in this proposed model.

**A name and phone number are profile information, not proof of identity.** Unless the phone number is verified or another trusted ownership process is introduced, a person could enter someone else's name and number or claim to be a team's captain. The application must not treat an unverified name/number match as secure authentication or use it alone to grant captain privileges.

Before implementation, the project must decide how a user proves control of an account and how existing teams/captains are claimed. A phone OTP is one possible approach, but it is not assumed to be approved or included in this specification. Until a trusted ownership mechanism exists, captain-only actions must not be exposed as securely protected.

## 3. Account types

### 3.1 Captain

A Captain account represents the person responsible for managing a team.

Expected capabilities:

- Manage the team or teams assigned to that captain, subject to the ownership-verification rules.
- Change the team's visibility between public and private.
- Change whether the team accepts requests to join.
- Review incoming join requests.
- Accept or decline join requests.
- Receive notifications about membership activity and relevant team events.

A captain's privileges apply only to teams they are legitimately associated with as captain. A player must not be able to edit another team's settings or decide its membership.

### 3.2 Player

A Player account represents an individual looking to play with a team.

Expected capabilities:

- Search and browse discoverable teams.
- View the public information made available for a team.
- Request to join a team that is accepting requests.
- See the status of their own join requests.
- Receive notifications about their requests and membership decisions.
- View the teams they have successfully joined.

Players do not have captain-only controls unless they are separately assigned a Captain role through an approved process.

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

- User profiles/accounts.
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

The current website displays captain phone numbers on public team cards. Account introduction is an opportunity to review whether that should remain public, be optional, or be visible only in specific contexts. This needs a product decision before implementation.

## 12. UX principles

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

## 13. Decisions required before implementation

The following points are intentionally unresolved; they should be agreed before database and UI implementation.

1. **Identity and account access:** How does a user prove control of a name/phone account without a password? Is phone OTP approved, or is another trusted process required?
2. **Captain assignment:** How are existing teams and their current captains linked to the first Captain accounts? Who can create or transfer captain ownership?
3. **Account uniqueness:** Can one phone number have only one account? Can one person have both Captain and Player capabilities, or must they choose one account type?
4. **Team ownership:** Can a captain manage multiple teams? Can a team have more than one captain?
5. **Membership rules:** Can a player belong to multiple teams? Can a player leave a team? Can a captain remove a member?
6. **Request lifecycle:** Can a player cancel a pending request? Can a declined player submit another request later? Do requests expire?
7. **Private teams:** Should captains be able to invite people to private teams through a link/code, or should private teams remain accessible only to existing members and the captain?
8. **Booking permissions:** Who is allowed to book for a team after accounts and memberships are introduced?
9. **Phone-number visibility:** Should captain/player phone numbers be public, visible only to members, or hidden except where explicitly shared?
10. **Notifications:** Confirm in-app notifications as the first channel; decide whether any SMS/WhatsApp/push channel is required later.

## 14. Delivery boundary

This document records the intended product behaviour and the unresolved decisions. It does not authorise or describe a completed implementation.

No account system, team privacy controls, team search, join-request workflow, or notification system has been implemented by this document. The existing booking system remains the current working product until these requirements are reviewed and implementation is separately started.

## 15. Acceptance checklist

### Accounts and permissions
- [ ] Captain and Player account types are defined and can be safely associated with users.
- [ ] Account ownership is verified through an approved mechanism.
- [ ] Existing teams can be safely assigned to their legitimate captains.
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
