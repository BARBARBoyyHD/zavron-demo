# Undangan Digital — Floral Series — DESIGN

## Visual direction

Romantic floral stationery, not a SaaS landing page. The invitation reads as a
printed card: warm paper background, large script names, serif body, watercolour-style
blooms in the corners, and rounded prewedding photos in every section. The cover is a
full-bleed photo hero; each section below it carries one rounded photo of the couple.

## Type

| Role | Family | Usage |
|---|---|---|
| Script | Great Vibes | Couple names (cover 68px, closing 46px, section cards 38px) |
| Display serif | Cormorant Garamond (400/500/600 + italic) | Dates, headings, quotes, labels' values |
| UI sans | Jost (300–500) | Kickers, buttons, countdown labels, page chrome |
| Arabic | Amiri | Bismillah |

Kickers: 10px, `0.32em` tracking, uppercase, `--inv-ink-soft`.

## Tokens (CSS variables per `[data-inv-theme]`)

`--inv-bg`, `--inv-panel`, `--inv-ink`, `--inv-ink-soft`, `--inv-script`,
`--inv-accent`, `--inv-on-accent`, `--inv-line`, `--floral-1..4`, `--leaf-1..3`.

`--inv-line` is the hairline/card-border colour (≥0.42 alpha on paper). `--inv-on-accent`
is the text colour on filled accent buttons (light on rose/blush/sage, dark `#35120f` on
maroon, dark green `#14251d` on Hijau). Sage uses a green-grey script `#4f6350` and bronze
accent `#8a6f3f` so names and buttons pass contrast on the `#f5f6f0` paper.

**Hijau (`mono`) — dark green dominates, like Maroon:** paper `#143229`, panel `#1b4034`,
cream ink `#f3efe2`, script `#f6efe0`, champagne accent `#d9c79a` (`--inv-on-accent`
`#14251d`), blooms `#6f9a82 → #a3c2ad → #dde9e0 → #ffffff`, leaves
`#35604f → #5d8a76 → #9fc2ad`. `inv-screen` hides its scrollbar (still scrollable).

Mapping: `floral-1` deepest (petal base/core), `floral-4` lightest (petal tips,
small blossom), `leaf-1` darkest stem/vein, `leaf-3` lightest vein/highlight.
The petals use `fx-bloom-outer/mid/inner` linear gradients built from these
variables so the same SVG works on a cream card and on the dark cards.

## Cover hero (full-bleed)

The cover is a full-bleed photo hero — modern stationery, no frame, no florals on top:
- `<Image fill priority sizes>` with `object-cover` and `object-position: 45% 50%`
  (`HERO_COVER.position`) so a landscape 16:9 source keeps the couple in frame on a
  390×844 portrait crop.
- Two scrims guarantee legibility: a vertical gradient (`rgba(16,12,9,.52)` top →
  `.24` mid → `.8` bottom) plus a soft radial vignette.
- Fixed light text on photo (independent of palette): "The Wedding Of" kicker in white/80,
  script names 68px white with drop shadow, hairline rule, date in serif italic, cream
  pill button `#f6efe2` with ink `#2a2018`.
- Motion: cover image zooms 1.08 → 1 over 2.6s, content staggers in (kicker → names →
  rule → date → button, 0.13s apart, 0.85s ease-out-quint) via `motion/react`; all of it
  is skipped when `prefers-reduced-motion` is set.
- Height: 780px desktop card / `100dvh` on mobile (min 640px) — a true fold gate.

## Section photos

Every section below the cover carries one rounded prewedding photo (`SectionPhoto`:
`rounded-[28px]`, hairline border, `object-cover` with per-photo `object-position`,
`next/image` `fill` + `sizes`). Sources live in `public/asset/hero/` and are mapped in
`src/data/hero.ts` (`SECTION_PHOTOS`, `GALLERY_PHOTOS`, `HERO_COVER`):

| Section | Placement | Frame |
|---|---|---|
| GuestPass | greeting card → detail card → photo (photo last) | `16/10`, full width |
| Opening | under the Ar-Rum quote | `4/3`, full width |
| Couple | between heading and person cards | `4/5` portrait, 74% width |
| Prewedding ("Sekilas Kami") | two stacked photos | `4/3` each, full width |
| Events | above the event cards | `4/3`, full width |
| Countdown | above the countdown tiles | `16/10`, full width |
| Closing | above the closing text | `4/5` portrait, 68% width |

No overlapping collage: photos are always clean rectangles with rounded corners.

## QR access ("Buka QR" popup)

The QR is never buried in the scroll: the greeting card immediately after the cover shows
"Kepada Yth. <name>", the group label, the capacity pill and a filled **Buka QR** button.
Tapping it (or the fixed **Buka QR** pill at the bottom-left while scrolling) opens a
modal dialog (`QrButton`, `components/invitation/qr-button.tsx`) portalled to
`document.body` (the active `data-inv-theme` is copied onto the portal wrapper so theme
variables keep working — a portal also avoids transformed ancestors breaking
`position: fixed`). The dialog contains the guest name, a
large QR (224–256px), "Tunjukkan QR ini kepada panitia" and the capacity note. The dialog
closes via the **Tutup** button, Escape, or a backdrop click; it locks page scroll while
open and focuses the close button on mount. The popup inherits the active theme's CSS
variables because it renders inside the `[data-inv-theme]` wrapper.

## Motion

- `Reveal` (`components/motion/reveal.tsx`): fade-up on first view (`once: true`,
  `opacity 0→1`, `y 22→0`, 0.75s, ease `0.22/1/0.36/1`), rendered statically when
  `prefers-reduced-motion` is set. Each section reveals its heading, photo and content as
  separate staggered blocks.
- `/preview` and the guest page play `BackgroundMusic`: audio starts at 0:10 (`START_AT_SECONDS`), tries
  immediately, falls back to the first pointer/key gesture when autoplay is blocked, and
  loops 0:10 → end (restarts from 0:10 on `ended`). A fixed bottom-right pill (44px)
  toggles play/pause and shows an animated equaliser (static under reduced motion).
  Clicks on the pill are excluded from the global gesture listener so toggling works.

## Floral system

- `Bloom`: 4 rings (rose: 9/7/5/4 petals) or 5 rings (peony: 11/9/7/5/4), each
  petal a rounded fan path, deterministic jitter from `noise(seed)`.
- `LeafSprig`: quadratic-Bézier stem, leaves alternating sides, two-tone shading + midrib.
- `FloralCorner`: 340×340 corner composition (five sprigs, four blooms, four blossoms,
  four buds, five berries), reused for all four corners via `scale(-1)` flips.
- `FloralDivider`: mirrored thin lines + leaf pair + miniature rose centre.
- **No SVG filters** — turbulence/blur filters made scrolling repaint take seconds.
  Softness is done with translucent layers and gradients only.

## Layout

- Phone preview: 390px wide, 780px tall scroll area on desktop; full-width flowing layout
  on mobile (`max-sm:`) with the cover at `100dvh`.
- Cards: `--inv-panel` background, 1px `--inv-line` border, 26px radius.
- Section rhythm: `pb-14`/`pb-16`, headings always `SectionHeading`
  (kicker → italic serif title → divider).

## Intimate surfaces (outside the invitation card)

- **Guest page** (`/undangan/[token]`): warm paper page (`#efeae5`), centred 430px card
  with the rose theme, rounded corners + soft shadow on desktop, full-bleed on mobile.
  `GuestPass` reuses the card language (26px radius, `--inv-line` border, `--inv-panel`,
  kicker + serif italic headings).
- **Preview page** (`/preview`): same invitation card without the phone frame, sticky top
  bar with back link + 5-theme picker, fixed music pill bottom-right.
- **Panitia console** (`/panitia`): an Operate surface — neutral warm background
  (`#f1ede6`), `#fbf9f4` panels with `#ddd5c9` hairline borders, 12px radius controls,
  44–48px tap targets. Status is always icon + text label, never colour alone.
