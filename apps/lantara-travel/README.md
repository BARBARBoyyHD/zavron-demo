# Lantara Travel — Jelajah Indonesia (pitch demo)

Travel booking platform demo: public website + admin dashboard + CMS, built from
`docs/spec/lantara-travel/spec.md` and the Stitch UI exports in `docs/ui/travel/lantara-travel/`.

All data lives in **browser localStorage** (seeded on first load) so the demo pitches without a
database or backend. Nothing here is production auth — the login is a clearly-labelled demo
sign-in with seeded accounts.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 (see `.env`-free setup — no environment variables are needed).

```bash
npm run lint       # eslint
npm run build      # production build
npx tsc --noEmit   # type check
```

## Demo accounts (admin at `/admin/login`)

| Role | Email | Password | Access |
|---|---|---|---|
| Administrator | `admin@jelajahindonesia.id` | `admin123` | Everything, including users, settings, refunds and demo reset |
| Booking Staff | `staff@jelajahindonesia.id` | `staff123` | Dashboard, bookings, customers |
| Content Editor | `editor@jelajahindonesia.id` | `editor123` | Dashboard, destinations, packages, homepage, pages, inquiries, media |

The login page has "Use" buttons that fill the form for each role.

## Routes

**Public** — `/`, `/destinations`, `/destinations/[slug]`, `/packages`, `/packages/[slug]`,
`/booking`, `/booking/success/[reference]`, `/about`, `/contact`.

**Admin** — `/admin/login`, `/admin/dashboard`, `/admin/bookings`, `/admin/bookings/[id]`,
`/admin/customers`, `/admin/customers/[id]`, `/admin/destinations` (+ `new`, `[id]/edit`),
`/admin/packages` (+ `new`, `[id]/edit`), `/admin/content/homepage`, `/admin/content/pages`,
`/admin/content/inquiries`, `/admin/media`, `/admin/users`, `/admin/settings`, `/admin/audit-logs`.

## Stack

- Next.js 16.5 (App Router, Turbopack, `cacheComponents`) · React 19 · TypeScript strict
- Tailwind CSS v4 (design tokens in `src/app/globals.css`) · shadcn/ui · `motion` · `react-icons`
- Zod + react-hook-form · sonner toasts
- Images from Unsplash with a graceful `AppImage` fallback

## Where things live

```text
src/
  app/
    (public)/        public website routes
    (auth)/admin/login
    (admin)/admin/   admin dashboard + CMS routes
  components/
    ui/              shadcn/ui primitives
    shared/          AppImage, Reveal, cards, header/footer, status badges
    admin/           AdminShell, forms, media picker, ordered picker, dialogs
  lib/
    types.ts         domain model (mirrors spec §12)
    seed.ts          seeded demo data (destinations, packages, bookings, content, users)
    store.ts         versioned localStorage store + typed actions (single source of truth)
    booking.ts       status state machine, price rules, reference generation
    validation.ts    Zod schemas shared by every form
    auth.ts          demo session, roles, per-area access map
    format.ts        IDR / date / phone helpers
    brand.ts         brand strings (single rename point)
```

## Demo behaviour notes

- Booking requests are `PENDING` and `UNPAID` until staff moves them through the allowed status
  transitions (PENDING → CONTACTED/CONFIRMED/CANCELLED, CONTACTED → CONFIRMED/CANCELLED,
  CONFIRMED → COMPLETED/CANCELLED) and records manual payments. Payment status is derived from
  recorded payments only; booking totals are snapshots taken at creation time.
- Homepage content has separate draft/published versions; drafts never appear publicly until
  published.
- Media uploads accept JPEG/PNG/WebP up to 2 MB and are stored as data URLs in localStorage.
- `Settings → Reset demo data` (Administrator only) restores the seeded state.

## OpenSpec

Specs and archived change history live in the repo root under `openspec/`
(`openspec/specs/*`, `openspec/changes/archive/*`). Run `openspec list --specs` from the repo root.
