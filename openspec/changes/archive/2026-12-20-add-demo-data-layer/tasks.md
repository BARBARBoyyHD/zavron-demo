# Tasks — add-demo-data-layer

## 1. Dependencies & theme
- [x] 1.1 Install runtime deps: `motion`, `react-icons`, `zod`, `react-hook-form`, `@hookform/resolvers`
- [x] 1.2 Initialize shadcn/ui and add: button, card, input, textarea, select, label, badge, dialog, dropdown-menu, sheet, table, tabs, switch, separator, skeleton, sonner
- [x] 1.3 Define Tailwind v4 tokens in `globals.css` and load Playfair Display + Manrope in `layout.tsx`

## 2. Domain & rules
- [x] 2.1 `src/lib/types.ts` — entities from spec §12, status enums, HomepageContent shape
- [x] 2.2 `src/lib/format.ts` — rupiah integer formatting, date formatting (Asia/Jakarta), slugify, phone normalization
- [x] 2.3 `src/lib/booking.ts` — status transition map, price calculation, reference generator, paid/outstanding calculation
- [x] 2.4 `src/lib/validation.ts` — Zod schemas for booking, contact, login, destination, package, content, settings, user

## 3. Store & seed
- [x] 3.1 `src/lib/seed.ts` — 5 destinations, 6 packages with itineraries, users, customers, bookings, payments, content pages, homepage content, settings, media, audit log
- [x] 3.2 `src/lib/store.ts` — versioned localStorage store, `useStore` hook via `useSyncExternalStore`, actions for all entities, reset
- [x] 3.3 `src/lib/brand.ts` — brand name, contact strings, nav links (single rename point)

## 4. Shared UI
- [x] 4.1 `AppImage` with fallback placeholder
- [x] 4.2 `Toaster` (sonner) mounted in root layout
- [x] 4.3 Remove create-next-app boilerplate page and assets

## 5. Verify
- [x] 5.1 `npm run lint` and `npm run build` pass
- [x] 5.2 Store round-trip works in the browser (mutation survives reload, reset restores seed)
