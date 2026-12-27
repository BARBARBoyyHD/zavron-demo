## Why

The demo needs the operations side of the platform from `spec.md §8`: a guarded admin
area where staff sign in, see real metrics from the store, manage booking requests through
the status machine, record manual payments, view customers, and review an audit trail.

## What Changes

- **Demo auth**: `/admin/login` with seeded accounts (Administrator, Booking Staff, Content
  Editor), session in localStorage, role-gated navigation, logout.
- **Admin shell**: sidebar (permission-filtered), top bar with page title, current user and
  account menu, responsive drawer on mobile.
- **Dashboard**: summary cards (total bookings, pending, confirmed, customers, paid revenue
  from recorded payments only), bookings-over-time and destination popularity charts from
  real store data, recent bookings and upcoming trips with empty states.
- **Bookings**: list with search, status/destination filters, sort, pagination; detail page
  with customer, package, price snapshot, notes, status history, internal notes, status
  transition controls (allowed transitions only), WhatsApp deep link, copy reference.
- **Payments**: record manual payment (amount, date, method, reference, notes) with
  permission check; derive payment status (UNPAID/PARTIALLY_PAID/PAID/REFUNDED) and paid amount.
- **Customers**: list with search and booking counts; detail with contact editing and
  booking history.
- **Audit log**: every status change, payment, content publish, user change and login is
  recorded and listed at `/admin/audit-logs`.

## Capabilities

### New Capabilities
- `admin-operations`: demo authentication, admin shell, dashboard, booking/payment/customer
  operations and audit trail.

### Modified Capabilities
<!-- none -->

## Impact

- Routes under `src/app/(auth)/admin/login` and `src/app/(admin)/admin/*`.
- New components under `src/components/admin/`, shared helpers in `src/lib/`.
- Demo-only auth is explicitly labelled; no real secrets are used.

## Non-goals

- Real password hashing/session server, rate limiting, payment gateway integration.
- Email/WhatsApp automation — WhatsApp is a deep link only.
