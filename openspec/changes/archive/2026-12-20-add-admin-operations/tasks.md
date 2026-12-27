# Tasks — add-admin-operations

## 1. Auth & shell
- [x] 1.1 `useSession` (localStorage) + seeded demo users + `/admin/login` page with demo accounts
- [x] 1.2 `(admin)/admin/layout.tsx` guard: redirect unauthenticated, forbidden state for role, sidebar + top bar + mobile sheet
- [x] 1.3 Admin UI primitives: StatCard, DataTable toolbar, StatusBadge, PageHeader, ConfirmDialog

## 2. Dashboard
- [x] 2.1 Summary cards from store data
- [x] 2.2 Bookings-over-time chart (7d / 30d / 12m toggle) and destination popularity chart
- [x] 2.3 Recent bookings table and upcoming trips list with empty states

## 3. Bookings
- [x] 3.1 `/admin/bookings` list with search, status/destination filter, sort, pagination
- [x] 3.2 `/admin/bookings/[id]` detail: info, snapshot, notes, status history, internal notes, transition controls, WhatsApp link, copy reference
- [x] 3.3 Record payment dialog (amount, date, method, reference, notes); derive payment status; refund admin-only

## 4. Customers & audit
- [x] 4.1 `/admin/customers` list + `/admin/customers/[id]` profile edit and booking history
- [x] 4.2 `/admin/audit-logs` list newest-first

## 5. Verify
- [x] 5.1 Booking created from public site appears in admin; status transitions append history + audit
- [x] 5.2 `npm run lint`, `npm run build` pass
