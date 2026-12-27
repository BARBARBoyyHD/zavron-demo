# Tasks — add-public-website

## 1. Shell
- [x] 1.1 `(public)/layout.tsx` with SiteHeader (transparent over hero, solid on scroll, mobile sheet nav) and SiteFooter
- [x] 1.2 Public `not-found.tsx`
- [x] 1.3 Shared components: DestinationCard, PackageCard, SectionHeading, EmptyState

## 2. Landing
- [x] 2.1 Hero + BookingSearch panel (published destinations, future date, travelers ≥ 1) → `/booking`
- [x] 2.2 Explore Destinations grid from published destinations
- [x] 2.3 Featured Travel Packages from published + featured packages
- [x] 2.4 About band from published homepage content
- [x] 2.5 Motion reveals with reduced-motion support

## 3. Destinations
- [x] 3.1 `/destinations` grid with search, region filter, clear filters, empty state
- [x] 3.2 `/destinations/[slug]` hero, description, gallery, highlights, places to visit, packages

## 4. Packages
- [x] 4.1 `/packages` with URL-synced search, destination, duration, price sort
- [x] 4.2 `/packages/[slug]` detail with itinerary, inclusions, exclusions, info, booking CTA

## 5. Booking & success
- [x] 5.1 `/booking` form (react-hook-form + Zod), query prefill, summary sidebar, idempotent submit
- [x] 5.2 `/booking/success/[reference]` status page, unknown reference → not found

## 6. About & contact
- [x] 6.1 `/about` rendered from published ContentPage
- [x] 6.2 `/contact` validated form → ContactInquiry, contact details from settings

## 7. Verify
- [x] 7.1 Booking flow exercised end to end (form → store → success page → visible in admin later)
- [x] 7.2 `npm run lint`, `npm run build` pass; responsive check at 390px / 768px / 1440px
