## Why

The pitch demo needs the customer-facing travel website from `spec.md §7` built on the
provided Stitch designs (`docs/ui/travel/lantara-travel/*.html`): a cinematic landing page,
destination and package discovery, a booking request flow, and about/contact pages — reading
from the shared demo store.

## What Changes

- **Shell**: transparent-to-solid fixed header with mobile sheet navigation, footer with
  published contact details and live social links only.
- **Landing page (`/`)**: full-bleed hero with booking search panel, destinations grid,
  featured packages, about band, all fed by published store data.
- **Destinations**: `/destinations` with search, region filter, clear filters, empty state;
  `/destinations/[slug]` with gallery, highlights, places to visit, related packages.
- **Packages**: `/packages` with search, destination, duration filter, price sort persisted
  in URL params; `/packages/[slug]` with itinerary, included/excluded services, booking summary.
- **Booking**: `/booking` with validated form (react-hook-form + Zod), live summary and
  server-rule-equivalent totals; `/booking/success/[reference]` reading the created booking.
- **About & Contact**: CMS-managed about page, contact form storing `ContactInquiry`.
- **Motion**: `motion/react` reveals and hero entrance, respecting `prefers-reduced-motion`.

## Capabilities

### New Capabilities
- `public-website`: public discovery, booking request and contact experience.

### Modified Capabilities
<!-- none -->

## Impact

- Routes under `apps/lantara-travel/src/app/(public)/`.
- Public components under `src/components/site/`.
- SEO metadata via route `metadata` exports; admin routes are not part of this change.

## Non-goals

- Live availability/inventory, real email/WhatsApp sending, payment gateway.
- Admin/CMS screens (delivered in the admin changes).
