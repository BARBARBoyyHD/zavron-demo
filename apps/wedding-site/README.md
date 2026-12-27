# Wedding Site — Undangan Digital (Irpan & Syafira)

Next.js 16 app with two parts:

1. **Floral Series lookbook** (`/`) — invitation preview with 5 themes.
2. **Undangan Digital Intimate** — private guest invitations with QR check-in
   (`/undangan/[token]`, `/panitia`). Product requirements:
   [`docs/spec/wedding-site/001-PRD.md`](../../docs/spec/wedding-site/001-PRD.md).

## Run

```bash
cp .env.example .env.local   # fill PANITIA_PIN, KOORDINATOR_PIN, PANITIA_SESSION_SECRET
npm install
npm run dev                  # http://localhost:3000
```

Env vars:

| Var | Purpose |
|---|---|
| `PANITIA_PIN` | Staff login PIN for `/panitia`. |
| `KOORDINATOR_PIN` | Coordinator PIN required to override capacity. |
| `PANITIA_SESSION_SECRET` | HMAC key for session tokens (32+ random chars). |
| `APP_URL` (optional) | Absolute origin placed in QR codes; defaults to the request host. |
| `INTIMATE_DB_PATH` (optional) | SQLite file path; defaults to `./data/intimate.db`. |

The SQLite database (`data/intimate.db`) is created and seeded on first request.
`npm run db:reset` deletes it so the next request re-seeds from
`src/data/intimate-seed.ts`.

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
| `npm run dev` | Next dev server. |
| `npm run build` / `npm run start` | Production build / serve. |
| `npm run lint` | ESLint. |
| `npm run db:reset` | Remove the SQLite DB file (re-seeded on next request). |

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
- `data-inv-theme` on a wrapper element selects the floral palette; everything floral and
  every button in the invitation reads the CSS variables from `src/app/globals.css`.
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
