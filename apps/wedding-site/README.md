# Wedding Site — Undangan Digital (Irpan & Syafira)

Next.js 16 app with two parts:

1. **Floral Series lookbook** (`/`) — invitation preview with 5 themes.
2. **Undangan Digital Intimate** — private guest invitations with QR check-in
   (`/undangan/[token]`, `/panitia`). Product requirements:
   [`docs/spec/wedding-site/001-PRD.md`](../../docs/spec/wedding-site/001-PRD.md).

## Run (local)

```bash
cp .env.example .env.local      # fill PANITIA_PIN, KOORDINATOR_PIN, PANITIA_SESSION_SECRET
cp .dev.vars.example .dev.vars  # same values, for the Cloudflare runtime (wrangler / preview)
npm install
npm run dev                     # http://localhost:3000
```

The database is **Cloudflare D1** (SQLite) bound as `DB` in `wrangler.jsonc`
(`src/lib/intimate/cf.ts` reads bindings via `getCloudflareContext`). Locally, `next dev`
and `wrangler dev` use a local D1 file under `.wrangler/state/v3/d1` — no Cloudflare
account needed. Tables + the demo seed (`src/data/intimate-seed.ts`) are bootstrapped
idempotently on the first request (`src/lib/intimate/db.ts`); `npm run db:reset` wipes the
local D1 state so the next request recreates it. Secrets come from Cloudflare bindings
(`.dev.vars` / Worker secrets) with `.env.local` fallback for plain `next dev`.

Env vars / secrets:

| Var | Purpose |
|---|---|
| `PANITIA_PIN` | Staff login PIN for `/panitia`. |
| `KOORDINATOR_PIN` | Coordinator PIN required to override capacity. |
| `PANITIA_SESSION_SECRET` | HMAC key for session tokens (32+ random chars). |
| `APP_URL` (optional) | Absolute origin placed in QR codes; defaults to the request host. |

## Deploy to Cloudflare Workers + D1

1. Push this repo to GitHub and connect it in Cloudflare Workers Builds — the Worker name
   is `irpan-dan-fira` (already set in `wrangler.jsonc`).
2. D1 database `wedding-site` (id `8c926db1-722d-4a79-93e6-2a9a4b77a36d`) is already
   bound in `apps/wedding-site/wrangler.jsonc` as `DB`; local OAuth (`wrangler whoami`)
   can manage it and the worker `irpan-dan-fira` directly. Live:
   https://irpan-dan-fira.muhammadnahrulhayat98.workers.dev
3. Worker → Settings → Variables and Secrets: add `PANITIA_PIN`, `KOORDINATOR_PIN`,
   `PANITIA_SESSION_SECRET` as secrets (optional plain var `APP_URL=https://<worker>.workers.dev`).
4. Worker → Settings → Build: **Build command** `npm run cf:build` (must not be empty/None —
   otherwise deploy fails with "Could not find compiled Open Next config"), **Deploy command**
   `npx wrangler deploy` — or make Deploy command `npm run cf:deploy` (builds then deploys).
   Secrets `PANITIA_PIN`, `KOORDINATOR_PIN`, `PANITIA_SESSION_SECRET` are already set on
   worker `irpan-dan-fira` via `wrangler secret put`.
5. Deploy. Tables + seed are created on the first request; an explicit schema is in
   `migrations/0001_init.sql` (`npm run cf:d1:init` applies it to remote D1).

Local Worker check: `npm run cf:build && npm run cf:preview` (runs workerd on port 8787
with local D1, needs `.dev.vars`).

Do **not** run the Cloudflare "migrate" step by hand: the repo already ships
`wrangler.jsonc` (name, D1 binding, assets), `open-next.config.ts` and `public/_headers`.

## Routes

| Route | Description |
|---|---|
| `/` | Floral Series lookbook (5 themes) with CTA to `/preview`. |
| `/preview` | Full-length preview for sharing with the client (no phone frame, theme picker, sample guest pass + placeholder QR, `noindex`). |
| `/undangan/[token]` | Private guest invitation: personal greeting, QR, capacity, event details. Unknown token → 404 page; inactive → inactive notice. |
| `/panitia` | Staff login + check-in console (camera QR scan, manual code, search, summary, recent check-ins, invite links with optional WhatsApp number + "Kirim WA" (`wa.me`), tambah tamu manual, Excel template/import/export). |
| `/api/panitia/*` | JSON endpoints: `login`, `logout`, `validate`, `check-in`, `search`, `overview`. All but login require the session cookie. |
| `/api/panitia/guests` | `POST` add one guest (displayName, familyName, capacity 1–50, status). |
| `/api/panitia/guests/template` | `GET` blank `.xlsx` template (sheet "Daftar Tamu" + "Petunjuk", 200 validated rows, columns incl. optional No HP). |
| `/api/panitia/guests/import` | `POST` multipart `file` (.xlsx ≤ 2 MB, ≤ 500 rows) — validates rows, skips duplicates. |
| `/api/panitia/guests/export` | `GET` current guest list as `.xlsx` in the same column layout. |

Get a guest link: log into `/panitia` → "Daftar undangan & tautan" → copy link, or open
the `data/intimate.db` file. One seeded sub-family ("Keluarga Ibu Wati") is inactive so the
inactive path can be tested.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Next dev server (local D1 via OpenNext dev bindings). |
| `npm run build` / `npm run start` | Production build / serve (Node). |
| `npm run lint` | ESLint. |
| `npm run db:reset` | Wipe local D1 state (`.wrangler/state/v3/d1`) — re-seeded on next request. |
| `npm run cf:build` | OpenNext Cloudflare build → `.open-next/`. |
| `npm run cf:preview` | Run the built Worker locally (workerd + local D1). |
| `npm run cf:deploy` | Build + deploy to Cloudflare Workers. |
| `npm run cf:d1:create` | Create the remote D1 database (`wrangler d1 create wedding-site`). |
| `npm run cf:d1:init` | Apply `migrations/0001_init.sql` to the remote D1. |

## Verify

```bash
npx tsc --noEmit && npm run lint && npm run build
```

Notes:

- Cover is a full-bleed hero photo and every section carries a rounded prewedding photo
  (`SectionPhoto`, `rounded-[28px]`): `src/data/hero.ts` exports `HERO_COVER`,
  `SECTION_PHOTOS` (`guest/opening/couple/events/countdown/closing`) and `GALLERY_PHOTOS`.
  Swap the paths there to change photos; assets live in `public/asset/hero/`.
- Themes: `rose`, `blush`, `sage`, `maroon`, `mono` (label "Hijau" — dark green palette).
- Motion: `motion` (`motion/react`) — `components/motion/reveal.tsx` fades sections up on
  scroll; the cover staggers its text in. Everything respects `prefers-reduced-motion`.
- Both `/preview` and the guest page (`/undangan/[token]`) play `public/asset/sound/Beautiful
  In White (Saxophone Cover by Dori Wirawan).mp3` from 0:10 with a fixed play/pause pill
  (falls back to the first gesture when browser autoplay is blocked). The lookbook `/`
  stays silent.
- The QR opens in a `QrButton` popup ("Buka QR" button in the greeting card + fixed pill
  bottom-left), portalled to `<body>` with the active theme copied onto the overlay.
- Music: `public/asset/sound/irpan-syafira-music.mp3` is trimmed from 0:10 (0:00 of the file =
  0:10 of the original). Cloudflare Workers static assets do not answer Range requests, so
  `currentTime = 10` on the deployed site restarted the download on every readiness event and
  playback stalled at 0 — the 0:10 start is now baked into the file and `<audio loop>` plays
  progressively (no seek). `BackgroundMusic` tries autoplay at mount and again on `inv-open`
  (fired by the loading screen when it reveals), falling back to the first tap/keypress.
- Loading screen: `LoadingScreen` (SSR'd overlay, names "Irpan & Syafira" + progress bar) waits
  until every `<img>` is complete (`SectionPhoto` now `loading="eager"`) and `document.fonts.ready`,
  then fades out on its own — no button tap; scroll is locked while it covers the page.
- Hero photos: `src/data/hero.ts` points at `.webp` copies (249/205/99/99 KB vs 2–3 MB PNGs; the
  Next image optimizer on Workers passes originals through, so eager preloading needs small files).
- Favicon: Zavron identity — `src/app/favicon.ico` (16/32/48), `src/app/icon.svg`,
  `src/app/apple-icon.png` generated from the `brands/zavron` slab mark (ink #0d0d0d, paper #f4f4f1).
- ESLint: `.open-next/**` + `.wrangler/**` added to `globalIgnores` (lint hung crawling bundles).
- D1 adapter details: `src/lib/intimate/db.ts` (binding via `getCloudflareContext({ async: true })`,
  idempotent `CREATE TABLE IF NOT EXISTS` + `INSERT OR IGNORE` seed, `phone` column migration),
  `repository.ts` (async D1 queries; single-use check-in atomic via guarded
  `UPDATE … WHERE check_in_at IS NULL` + `meta.changes`), `auth.ts` (env via bindings with
  `.env.local` fallback), `guests.ts` (bulk import in one `db.batch()`). Cache Components /
  partial prefetching are disabled in `next.config.ts` because OpenNext on Workers hangs on
  dynamic routes with them enabled (#1464/#1518).
- Floral components must stay filter-free (no `feTurbulence`/blur) — filters made raster
  time seconds per frame in testing.
- Excel (`exceljs`): template columns are Nama Rombongan | Keluarga / Grup | Kapasitas |
  Status | No HP (opsional); header/famili lookups are case-insensitive, duplicates (same
  family + display name) are skipped on import, and imports run in one transaction. Excel
  routes require the panitia session and are rate-limited (`lib/intimate/rate-limit.ts`).
- No HP / WhatsApp (optional, `phone` column on `subfamilies`, migration auto-adds it to
  old DB files): numeric input is normalised to digits (`phone.ts` `normalizePhone`,
  8–15 digits, accepts `08xx` / `+62xx` / spaces/dashes). The directory list and the
  "guest added" notice show a green **Kirim WA** button that opens
  `https://wa.me/<62…>?text=<prefilled invitation + /undangan/<token>>`; rows without a
  phone show "No HP belum diisi" and no WA button.
