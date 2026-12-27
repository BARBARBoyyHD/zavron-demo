# admin-operations Specification

## Purpose
TBD - created by archiving change add-admin-operations. Update Purpose after archive.
## Requirements
### Requirement: Demo authentication guards the admin area
`/admin/login` SHALL authenticate against seeded users, store the session in localStorage and
redirect to `/admin/dashboard`. Every `/admin/*` route SHALL redirect unauthenticated
visitors to the login page. The login page SHALL show the demo accounts and SHALL describe
the flow as a demo login. Logout SHALL clear the session. Failed logins SHALL show a generic
error that does not reveal whether the email exists.

#### Scenario: Unauthenticated visitor is redirected
- **WHEN** a visitor without a session opens `/admin/bookings`
- **THEN** they are redirected to `/admin/login`

#### Scenario: Wrong password shows generic error
- **WHEN** a user submits a valid email with a wrong password
- **THEN** a generic "invalid email or password" message is shown and no session is created

### Requirement: Navigation respects roles
The sidebar SHALL show only routes permitted for the signed-in role: Administrator sees
everything; Booking Staff sees dashboard, bookings, customers; Content Editor sees
dashboard, destinations, packages, website content, media library. Direct navigation to a
forbidden admin route SHALL render a forbidden state, not the screen.

#### Scenario: Content editor cannot open bookings
- **WHEN** a Content Editor opens `/admin/bookings` directly
- **THEN** an access-denied state is shown and no booking data is rendered

### Requirement: Dashboard metrics come from real records
`/admin/dashboard` SHALL compute summary cards, bookings over time (7d/30d/12m), destination
popularity, recent bookings and upcoming confirmed trips from store records. Paid revenue
SHALL sum recorded payments only. Empty stores SHALL show empty states, never fabricated values.

#### Scenario: Revenue equals recorded payments
- **WHEN** a booking has one recorded payment of IDR 5.000.000
- **THEN** the paid revenue metric includes exactly IDR 5.000.000, not the booking estimate

### Requirement: Booking management enforces the status machine
`/admin/bookings` SHALL list bookings with search, status filter, destination filter, sort
and pagination. The detail page SHALL show customer, package, travel date, travelers, price
snapshot, notes, status history and allow adding internal notes. Status changes SHALL only
offer and accept allowed transitions:
PENDING→{CONTACTED,CONFIRMED,CANCELLED}, CONTACTED→{CONFIRMED,CANCELLED},
CONFIRMED→{COMPLETED,CANCELLED}; COMPLETED and CANCELLED are terminal. Each change SHALL
append a BookingStatusHistory row and an AuditLog entry.

#### Scenario: Confirmed booking can be completed
- **WHEN** staff changes a CONFIRMED booking to COMPLETED
- **THEN** status becomes COMPLETED, history records the transition and no further transitions are offered

#### Scenario: Cancelled booking is terminal
- **WHEN** staff opens a CANCELLED booking
- **THEN** no status transition action is available

### Requirement: Manual payment recording drives payment status
The booking detail SHALL allow recording a payment with amount (> 0), date, method (Bank
Transfer, Cash, Other), external reference and notes. Paid amount SHALL be the sum of
recorded payments; payment status SHALL be derived: 0 → UNPAID, below estimate → PARTIALLY_PAID,
at or above estimate → PAID. Refund recording SHALL be restricted to Administrator. A booking
SHALL NOT be marked paid without a payment record.

#### Scenario: Partial payment updates status
- **WHEN** a payment of IDR 3.000.000 is recorded on a booking estimated at IDR 14.500.000
- **THEN** payment status becomes PARTIALLY_PAID and paid amount shows IDR 3.000.000

#### Scenario: Zero or negative amount is rejected
- **WHEN** a payment of 0 is submitted
- **THEN** validation fails and no payment is recorded

### Requirement: Customer management
`/admin/customers` SHALL list customers with search and booking counts; `/admin/customers/[id]`
SHALL show contact details, allow editing name/email/phone, and list that customer's booking
history.

#### Scenario: Customer shows booking history
- **WHEN** staff opens a customer with bookings
- **THEN** all bookings belonging to that customer are listed with status and travel date

### Requirement: Audit trail records operational changes
The store SHALL append an AuditLog entry for login, logout, booking status change, payment
recording, content publish, destination/package changes, user changes and settings changes.
The audit log SHALL include action, entity type/id, actor, timestamp and safe metadata — never
passwords or tokens. `/admin/audit-logs` SHALL list entries newest-first with actor and action.

#### Scenario: Status change is audited
- **WHEN** staff moves a booking from PENDING to CONTACTED
- **THEN** an audit entry with action `booking.status_changed` and the actor id is visible at `/admin/audit-logs`

