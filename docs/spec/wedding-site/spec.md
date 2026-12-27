# Undangan Digital — Floral Series

> **Product scope has grown:** the intimate QR + check-in MVP is specified in
> [`001-PRD.md`](./001-PRD.md) and implemented per
> `docs/implementation/wedding-site-intimate-mvp.md`. This file describes the floral
> component kit and the public lookbook that the guest invitation reuses.

## 1. Purpose

A reusable component kit for floral digital wedding invitations, presented as a
themed lookbook. The look borrows Canva's floral invitation style (watercolor
roses and peonies in the corners, thin double hairline frame, script couple
names, serif body) without using Canva assets — every flower, frame and
ornament is an SVG component we own.

## 2. Scope

In scope:

- Floral primitives and composed ornaments as React SVG components.
- Invitation sections: `Cover`, `Opening`, `Couple`, `Events`, `Countdown`, `Closing`.
- Four palettes (`rose`, `blush`, `sage`, `maroon`) switchable at runtime.
- One demo invitation (`src/data/invitation.ts`) rendered inside a phone frame.

Out of scope for this version:

- RSVP / guestbook persistence (needs a backend).
- Photo gallery and real couple photography.
- Per-guest names via URL, export to PDF/JPG, music, gift/QRIS section.
- Custom domain deployment per client.

## 3. Component contract

| Component | File | Notes |
|---|---|---|
| `FloralDefs` | `src/components/floral/floral-defs.tsx` | Gradients (`fx-bloom-*`, `fx-leaf*`, `fx-bud`, `fx-halo`) rendered once inside the themed wrapper. |
| `Bloom` | `src/components/floral/bloom.tsx` | Layered petal rings; `kind: "rose" \| "peony"`, deterministic per `seed`. |
| `Blossom`, `Bud` | `src/components/floral/bloom.tsx` | Five-petal filler flower and closed bud. |
| `LeafSprig` | `src/components/floral/foliage.tsx` | Curved stem sampled along a quadratic Bézier with alternating leaves. |
| `FloralCorner` | `src/components/floral/floral-corner.tsx` | Corner bouquet; `corner: "tl" \| "tr" \| "bl" \| "br"` flips the same SVG. |
| `FloralCrown` | `src/components/floral/floral-crown.tsx` | Asymmetric cluster for arch tops / headings. |
| `FloralDivider` | `src/components/floral/floral-divider.tsx` | Symmetric rule with centre blossom. |
| Sections | `src/components/invitation/*` | `Cover`, `Opening`, `Couple`, `Events`, `Countdown` (client), `Closing`. |
| `InvitationPreview` | `src/components/invitation/invitation-preview.tsx` | Client shell: theme picker + phone frame + section composition. |

Rules:

- No SVG filters. Watercolour softness comes from layered translucent petals and
  the radial `fx-halo` gradient. Filters (turbulence/blur) made rasterisation
  several seconds per frame in testing and are forbidden in this kit.
- Every colour comes from CSS variables on `[data-inv-theme]`; no hex values in
  floral or section components.
- Petal placement uses the deterministic `noise(seed)` hash — never `Math.random()`.
- All interactive elements work: theme buttons (`aria-pressed`), cover anchor to
  `#inv-content`, "Buka Peta" Google Maps links, live countdown.

## 4. Themes

`portrait` mobile-first, 390px design width. Theme ids live in
`src/lib/invitation-themes.ts`; palettes live in `src/app/globals.css` under
`[data-inv-theme="<id>"]`:

| Theme | Background | Script | Florals | Leaves |
|---|---|---|---|---|
| `rose` | `#fdf5f2` | `#9e1b33` | burgundy → pink → blush | sage green |
| `blush` | `#fff6f7` | `#ad5067` | rose → pink → pale pink | soft green |
| `sage` | `#faf6ee` | `#9c7b45` | dusty rose | teal-sage |
| `maroon` | `#481a1d` | `#f3dfc4` | cream/tan blooms | warm brown |
| `mono` (Hijau) | `#143229` | `#f6efe0` | pale green → white blooms, cream ink, champagne accent | deep green / sage |

Hero: `Cover` renders a full-bleed photo hero (`heroImage`, `object-cover` +
`object-position` from `HERO_COVER`, dual scrim, fixed light text, staggered entrance
motion). Photos live in `public/asset/hero/`; `src/data/hero.ts` maps `HERO_COVER` (cover)
and `GALLERY_PHOTOS` (Prewedding section). Sections fade up on scroll via `Reveal`
(`motion/react`, skipped under reduced motion).

`/preview`: unlisted (`noindex`), full-length invitation for sharing with the client —
same sections as the private guest page (with a sample GuestPass + placeholder QR),
theme picker for all five palettes, sticky top bar, and background music
(`public/asset/sound/…Dori Wirawan.mp3`) that auto-starts at 0:10, falls back to the
first gesture if autoplay is blocked, loops from 0:10, and has a toggle pill.
Linked from the landing page CTA.

Adding a theme = one CSS block + one entry in `INVITATION_THEMES`. No component
changes.

## 5. Content model

`Invitation` in `src/data/invitation.ts`: couple members (role, name, parents),
`startsAt` ISO timestamp (countdown), `coverDate`, events (title, day, date,
time, venue, address, mapsQuery) and closing paragraph. Demo content is
fictional and labelled as such on the page.

## 6. Acceptance criteria

- `npm run lint`, `npx tsc --noEmit`, `npm run build` pass in `apps/wedding-site`.
- Switching themes recolours flowers, leaves, frames, buttons and panels without layout shift.
- Cover, sections and closing fit 390px without horizontal overflow.
- Countdown ticks once per second and never renders a hydration mismatch
  (placeholder `--` until mounted).

## 7. Intimate MVP (see `001-PRD.md`)

Added on top of the kit:

- `/undangan/[token]` — private guest page reusing `Cover`, `Opening`, `Couple`, `Events`,
  `Countdown`, `Closing` plus `GuestPass` (greeting, QR, capacity, event details). Rose
  palette, `noindex`, blocking per-request render.
- `/panitia` — staff login (ID + PIN) and check-in console: camera QR scan (`jsqr`),
  manual code, manual search, status panels (valid / checked in / inactive / not found),
  coordinator override form, summary + recent check-ins + invite link directory.
- `/api/panitia/{login,logout,validate,check-in,search,overview}` — session-protected JSON
  APIs (Zod-validated); check-in is a `BEGIN IMMEDIATE` transaction guarded by
  `WHERE check_in_at IS NULL`.
- Storage: `node:sqlite`, auto-seeded from `src/data/intimate-seed.ts`; sessions stored in
  `panitia_sessions` so logout revokes server-side.
