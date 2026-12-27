## Why

The Lantara Travel pitch demo (public website + CMS + admin dashboard) must run without a
database or server for now. Every screen needs one shared source of truth for destinations,
packages, bookings, customers, content, media, users and settings, plus the business rules
that go with them (pricing, status transitions, references). Without that layer each page
would invent its own data and drift from the spec.

## What Changes

- Add a **versioned localStorage store** (`src/lib/store.ts`) with typed collections seeded
  from `src/lib/seed.ts` on first load, cross-tab sync, and a reset action.
- Add **domain types** mirroring `spec.md §12` (Destination, TravelPackage, PackageItinerary,
  Customer, Booking, BookingStatusHistory, BookingNote, Payment, Media, ContentPage,
  HomepageContent, SiteSetting, ContactInquiry, User, AuditLog).
- Add **shared business rules** (`src/lib/booking.ts`, `src/lib/validation.ts`, `src/lib/format.ts`):
  Zod schemas, booking status state machine, integer-rupiah price totals, booking reference
  generation, phone/email normalization.
- Add the **design foundation**: Tailwind v4 theme tokens (colors, fonts, radius), Playfair
  Display + Manrope via `next/font`, shadcn/ui primitives, `motion`, `react-icons`.
- Add **Unsplash seed imagery** with a graceful image fallback component.

## Capabilities

### New Capabilities
- `demo-persistence`: versioned localStorage store, seed data, shared domain rules and the
  design-system foundation every later phase builds on.

### Modified Capabilities
<!-- none -->

## Impact

- New files under `apps/lantara-travel/src/lib/` and `apps/lantara-travel/src/components/`.
- Dependencies added: shadcn/ui runtime deps (radix, cva, clsx, tailwind-merge), `motion`,
  `react-icons`, `zod`, `react-hook-form`, `@hookform/resolvers`.
- No server, database, API route or environment variable is introduced.

## Non-goals

- Real authentication, server-side authorization, rate limiting, email delivery — deferred
  until the demo moves to a real backend. Demo-only guards are documented as such in code.
