# Implementation — Wedding Site Intimate MVP

Implements `docs/spec/wedding-site/001-PRD.md` in `apps/wedding-site` on top of the
existing Floral Series component kit.

## Decisions (PRD §15 defaults)

| Question | Decision |
|---|---|
| QR scope | One QR / token per sub-family; never shared across a family. |
| Member names to panitia | Not exposed. Panitia sees family label, sub-family label, capacity only. Roster stays in SQLite (`members` column) and never leaves the server. |
| Over-capacity | Allowed only with coordinator override: coordinator PIN + reason (≥3 chars), recorded with `override_approved_by = koordinator` and the reason as note. |
| `/panitia` auth | Shared `PANITIA_PIN` + staff ID entered on login; HMAC-signed httpOnly cookie backed by a `panitia_sessions` table so logout revokes server-side. Coordinator PIN is only used inside the override form. |
| Offline check-in | Not supported. Offline blocks scan/confirm and shows an explicit "validasi belum tersinkron" message (PRD §11). |
| RSVP | None; capacity is set in the seed data. |

## Storage

- `node:sqlite` (`DatabaseSync`) — no native dependency; DB file default
  `apps/wedding-site/data/intimate.db` (gitignored), overridable with `INTIMATE_DB_PATH`.
- Schema: `event`, `families`, `subfamilies`, `check_in_audit`, `panitia_sessions`.
- Auto-seeded on first connection from `src/data/intimate-seed.ts` (9 sub-families, one
  inactive). `npm run db:reset` removes the file so the next request re-seeds.
- Tokens: 18 random bytes → 24-char base64url, generated at seed time.

## Atomic check-in

`performCheckIn` in `src/lib/intimate/repository.ts` runs `BEGIN IMMEDIATE`, re-reads
status, rejects inactive/already checked-in/over-capacity-without-override, then
`UPDATE … WHERE id = ? AND check_in_at IS NULL` and asserts `changes === 1` before writing
`check_in_audit` and committing. Verified with 8 parallel check-in requests on the same
token: exactly 1 × 200 and 7 × 409.

## Routes

| Route | Access | Purpose |
|---|---|---|
| `/undangan/[token]` | token only, `noindex` | Guest invitation: greeting, QR (URL to this page), capacity, event details, full Floral Series sections. Unknown token → `not-found.tsx`; inactive → polite inactive notice. |
| `/panitia` | session cookie | Login form when unauthenticated; console when authenticated. |
| `POST /api/panitia/login` | public, rate-limited | Verify PIN + staff ID, create session. 5 failures / 5 min per IP → 429. |
| `POST /api/panitia/logout` | session | Delete session row, clear cookie. |
| `POST /api/panitia/validate` | session | Validate raw token or `/undangan/<token>` URL → `valid` / `checked_in` / `inactive` / `not_found`. |
| `POST /api/panitia/check-in` | session | Atomic check-in; enforces capacity + coordinator override. |
| `POST /api/panitia/search` | session | Manual fallback search by family / sub-family label (LIKE, wildcards escaped). |
| `POST /api/panitia/overview` | session | Summary, recent check-ins, invitation directory with invite links. |

All Panitia APIs require the session cookie (401 otherwise); every JSON body is parsed
with Zod. Guest page uses `connection()` + `instant = false` so it is never prerendered or
cached across tokens.

## Client

- `src/components/panitia/panitia-console.tsx` — state machine (scan → validate → confirm),
  offline handling via `useSyncExternalStore`, manual code, manual search, logout.
- `src/components/panitia/qr-scanner.tsx` — `getUserMedia` rear camera + `jsqr` decode loop;
  denies/errors fall back to the manual input with a clear message.
- `src/components/panitia/scan-result.tsx` — status panels; confirm form with capacity
  stepper, note, override reason + coordinator PIN; status shown by icon + text, not colour
  alone.
- `src/components/panitia/panitia-directory.tsx` — summary stats, recent check-ins,
  collapsible invitation list with open/copy link (authenticated only).

## Visual QA pass (after first screenshot review)

- Cover frame: dedicated `--inv-frame` tokens (all ≥3:1 on their paper), outer 2px +
  inner 1px at 16px/22px inset, z-10 above the corner florals; bottom-right bouquet
  reduced to 224px so blooms are not sliced by the card corner.
- Sage palette: paper `#f5f6f0`, script `#4f6350`, ink-soft `#5f6b64`, accent `#8a6f3f`.
- Ampersand: 36px `--inv-script` (matches name colour) with breathing room; couple card
  names 38px + `break-words` so long names wrap instead of clipping.
- Events cards: removed the inner hairline (single border); "Buka Peta" 44px tall; cover
  button 48px.
- Opening: bismillah 34px, translation 13px regular, citation 11px.
- Countdown bottom padding 40px so closing gap is ~56px.
- Florals: berries trimmed to 5 per corner, leaves get a two-tone shaded half, divider
  centre uses a miniature rose instead of the flat five-petal blossom; maroon leaf tones
  lightened.

## Visual QA pass 2 (panitia console + guest pass)

- `devIndicators: false` in `next.config.ts` so the floating dev badge no longer covers the
  console on phones.
- Summary tiles show explicit units/denominators: `9` total undangan, `24` orang diundang,
  `0/9` sub-family checked-in, `0/24` orang hadir, `9` sub-family belum hadir; last tile
  spans two columns on mobile so no orphan cell.
- Recent check-ins: meta items are wrapping chips, with a distinct amber `Override` chip
  first when the check-in was overridden.
- Starting a new scan clears the previous result (no stale "Sudah check-in" under the
  camera); the scanner's guide frame is a centred square (QR aspect).
- Override repeat scan gets its own heading `Sudah check-in — override koordinator` plus an
  amber chip; all "Scan berikutnya" buttons are full-width 48px primary buttons.
- People stepper helper moved under the control ("Kapasitas undangan N orang. Jumlah lebih
  besar perlu override koordinator."); identity kicker darkened to `#5f564b` at 12px.
- Guest pass: capacity note is a bold pill chip ("Berlaku untuk maks. N orang"); parent
  group only shows as `Grup: …` when it differs from the addressee; mobile cover is exactly
  `100dvh` so the next section never peeks above the fold.
- Touch targets: Scan QR / Keluar / Hentikan camera / Buka / Salin tautan are 44px+.

## Hero image, Hijau theme and full preview

- **Hijau (hijau–hitam–putih) theme** `mono` added to `globals.css` + `INVITATION_THEMES`
  (label "Hijau"): paper `#f7f8f4`, ink `#131a16`, script/accent `#1c4a38`, frame
  `#4f7b67` (4.5:1), blooms `#0f3327 → #2f6a53 → #b9d3c6 → #ffffff`, leaves
  `#1a211d → #3b4a41 → #93a39a`. Appears automatically in the lookbook, `/preview` and
  the guest page theme pickers.
- **Cover hero image**: `Cover` accepts `heroImage`; `/`, `/preview` and
  `/undangan/[token]` pass `HERO_IMAGE` from `src/data/hero.ts`
  (`/asset/hero/Golden Hour Javanese Wedding Portrait.png`, landscape 1672×941). The
  photo renders in a `16/10` window inside the double frame (`object-cover` centred,
  `fill` + `priority` + `sizes`), so a 16:9 / 3:2 landscape image loses only ~5–10% and
  looks the same at 390px and 1280px; the other two files in `public/asset/hero/` remain
  available by changing the single constant.
- **`/preview` — full preview for Teh Fira**: `src/app/preview/page.tsx` (dynamic,
  `noindex`, `instant = false`) renders `FullPreview` (client): sticky bar with back
  link + theme picker, full-length invitation without phone frame — Cover (hero),
  GuestPass (sample "Keluarga Bapak Sudirman", placeholder QR that encodes the preview
  URL + caption saying real guests get their own QR), Opening, Couple, Events, Countdown,
  Closing. Landing page `/` has a primary "Lihat full preview" CTA linking here.
- Verified: hero image loads through `/_next/image` (200, `naturalWidth > 0`), 16:10 box
  measured 314×196 (lookbook) / 374×234 desktop preview / 334×209 mobile preview, no
  horizontal overflow at 390px (this first Hijau palette was later replaced by the
  dark-green one below; the 16:10 window was later replaced by the full-bleed hero).

## Full-bleed hero, dark Hijau, motion, music, prewedding photos

- **Cover → full-bleed photo hero** (replaces the 16:10 framed window): `Image fill
  priority` + `object-cover` + `object-position: 45% 50%`, two scrims, fixed light text
  ("The Wedding Of" kicker, 68px script names, hairline, date, cream pill button).
  Removed the cover double frame and `--inv-frame` tokens; the hero looks identical on
  390px and 1280px (image fills the 430px card exactly; mobile cover = 100dvh).
- **Hijau (`mono`) → dark green dominant like Maroon**: bg `#143229`, panel `#1b4034`,
  ink `#f3efe2`, script `#f6efe0`, champagne accent `#d9c79a` / on-accent `#14251d`,
  blooms `#6f9a82 → #a3c2ad → #dde9e0 → #ffffff`, leaves `#35604f → #5d8a76 → #9fc2ad`.
  Contrast checks: ink/bg 12.0:1, ink-soft/bg 8.5:1, script/bg 12.1:1, accent/bg 8.3:1,
  on-accent/accent 9.6:1.
- **Motion (`motion@15` / `motion/react`)**: `Reveal` scroll fade-up wraps GuestPass,
  Opening, Couple, Prewedding, Events, Countdown, Closing (viewport once, 0.75s,
  0.22/1/0.36/1 ease). Cover does a 1.08→1 image zoom + 0.13s staggered text entrance.
  `useReducedMotion()` renders everything statically.
- **Prewedding section (`Sekilas Kami`)**: two remaining hero-folder photos in an
  editorial layout (full-width 4:3 + 62% overlapping photo). `src/data/hero.ts` now
  exports `HERO_COVER` (cover, with `position`) and `GALLERY_PHOTOS`.
- **Music on `/preview`** (`BackgroundMusic`): `public/asset/sound/Beautiful In White
  (Saxophone Cover by Dori Wirawan).mp3`, starts at 0:10, attempts autoplay, falls back
  to the first pointer/key gesture (gestures on the pill itself are ignored so the toggle
  isn't cancelled), loops 0:10→end via `ended`, fixed 44px toggle pill with equaliser
  bars (static under reduced motion). Verified in-browser with trusted clicks: initial
  `currentTime = 10`, play advances 10.0 → 11.4 → 12.5, label flips to "Jeda musik",
  second click pauses, a neutral tap elsewhere starts playback from 0:10.
- Verified: reveal opacity 0.001 → 1 on scroll with gallery images lazy-loading after the
  section enters view; mobile hero 390×844 fill, no horizontal overflow; Hijau computed
  `--inv-bg rgb(20,50,41)`; lookbook `Cover` also shows the full-bleed hero.
- Note: in headless Chrome autoplay is blocked (no user activation), so the music test
  used trusted CDP clicks; on real browsers it behaves the same, with the pill control
  always available.

- **Section photos (rounded, one per section)**: `SectionPhoto`
  (`rounded-[28px]`, hairline border, `object-cover` + per-photo `object-position`) added
  to GuestPass (`16/10`), Opening (`4/3`), Couple (`4/5`, 74% width), Prewedding
  (two stacked `4/3`), Events (`4/3`), Countdown (`16/10`), Closing (`4/5`, 68% width).
  Replaced the earlier overlapping collage — photos are clean rounded rectangles.
- `src/data/hero.ts` now exports `HERO_COVER` (full-bleed cover),
  `SECTION_PHOTOS` (`guest`, `opening`, `couple`, `events`, `countdown`, `closing`) and
  `GALLERY_PHOTOS`, using all four files in `public/asset/hero/` including the newly
  added `Elegant Javanese Wedding Portrait.png` (portrait 1122×1402).
- Verified in browser at 390px: every section has a couple photo (1 each, gallery 2),
  all `border-radius: 28px`, all loaded, `overflowX = 0`; cover remains 390×844
  full-bleed. Screenshots: `v5-gallery-rose.png`, `v5-couple-hijau.png`,
  `v5-cover-hijau.png`.

- **QR-first + florals restored**:
  - `GuestPass` now renders the "Kepada Yth." greeting + QR card as the very first block
    after the cover, then "Detail Acara", then the section photo (moved below the cards).
    Clicking "Buka Undangan" lands on `#inv-content` with the QR fully in the first
    viewport (measured QR 183–359px inside 844px viewport at 390px width).
  - Florals added back around the content: `FloralCorner` pairs on the cover (top-left /
    bottom-right, above the scrims, below the text), small corner pairs on the greeting
    card, detail card, both person cards, both event cards, the prewedding photo frames,
    and small section-corner sprigs in Opening and Countdown. Every section now carries
    2–4 floral SVGs plus the divider.
- Verified in browser: first `#inv-content` section innerText starts "KEPADA YTH."
  (order: greeting/QR card → detail acara card → photo); floral SVGs present in all 7
  sections; `tsc`, `lint` clean. Screenshots `v6-guestpass-hijau.png`,
  `v6-gallery-hijau.png`, `v6-cover-hijau.png`.

- **QR popup ("Buka QR")**: inline QR removed from the greeting card. The card now shows
  "Kepada Yth." + name + group + capacity pill + filled **Buka QR** button; clicking it —
  or the fixed bottom-left **Buka QR** pill — opens `QrButton`'s modal (`role="dialog"`,
  `aria-modal`, labelled by the guest name) with a 224–256px QR, instruction line and
  capacity note. Verified: opens from card and floating button, QR image loaded, Escape /
  backdrop click / **Tutup** all close it, body scroll locked while open and restored on
  close; after "Buka Undangan" the greeting card and its Buka QR button are in the first
  viewport (button top ≈ 233px). Screenshots `v7-qr-popup-hijau.png`,
  `v7-cover-hijau.png`.

- **Music on every invitation surface**: `BackgroundMusic` now also renders on the guest
  page (`/undangan/[token]`) — not just `/preview` — same track starting at 0:10, fixed
  play/pause pill bottom-right, gesture fallback. Seek is retried on `loadedmetadata`,
  `loadeddata`, `canplay` and `durationchange` because seeking at `loadedmetadata` alone
  could be clamped back to 0 on the slower guest page (measured before fix: t=0;
  after: t=10 before any tap, 11.3 after the first tap).
- **QR popup fixed overlap**: the dialog was being laid out inside the card's `Reveal`
  motion.div (transformed ancestor = containing block for `position: fixed`), so the
  underlying detail-card text bled through the modal and the overlay didn't cover the
  viewport. `QrButton` now renders the dialog via `createPortal` to `document.body`,
  copying the active `data-inv-theme` onto the portal wrapper. Verified on guest page
  (rose) and `/preview` (Hijau): overlay 390×844 `position: fixed`, dialog 320×510
  centered, opaque panel (`rgb(255,250,248)` / `rgb(27,64,52)`), only its own text inside,
  QR loaded, closes via Tutup/Escape/backdrop. Screenshot `v8-guest-qr-popup.png`.

## Verification

- `npx tsc --noEmit`, `npm run lint`, `npm run build` clean.

## Landing cleanup + panitia guest management (manual add + Excel)

- Removed the "Isi kit-nya" component list from `/` (page.tsx no longer has KIT_COMPONENTS);
  footer moved up to `mt-16`.
- **Tambah tamu** (`components/panitia/guest-manager.tsx`, rendered below `PanitiaDirectory`):
  - Manual form: Nama rombongan, Keluarga / grup (datalist of existing families),
    Kapasitas 1–50, Status (Aktif/Nonaktif). `POST /api/panitia/guests` (zod
    `createGuestSchema`, 30 req/min per IP) → creates family if new, sub-family with fresh
    24-char token; success notice shows "Buka undangan" + "Salin tautan"; overview reloads.
  - Excel: `GET /api/panitia/guests/template` (blank styled workbook: sheet "Daftar Tamu"
    with header fill `#143229`, white bold, frozen row, widths 46/46/12/14, 200 data rows
    with whole-number 1–50 and list "active,inactive" validation + sheet "Petunjuk"),
    `GET /api/panitia/guests/export` (same layout filled with current guests, filename with
    date), `POST /api/panitia/guests/import` (multipart `file`, .xlsx + 2 MB + PK magic
    check, max 500 rows, per-row validation errors, one transaction, duplicates by
    family+display name skipped).
  - All four routes require a panitia session (401 without) and the two writes are
    rate-limited (`lib/intimate/rate-limit.ts`: 30/min add, 10/min import).
- Verified end-to-end in the browser (logged in through /panitia):
  - Template 200, 10 334 bytes, `PK\\x03\\x04`, `Content-Disposition template-tamu-irpan-syafira.xlsx`;
    parsed: sheets `Daftar Tamu, Petunjuk`, 201 rows, validations present, guidance 8 rows.
  - Export 200, 9 seed rows; after adds/imports 13 rows incl. the new ones.
  - Manual add via UI: notice `"Keluarga Bapak Uji Manual" ditambahkan · Keluarga Uji · 3 orang`,
    directory `DAFTAR UNDANGAN & TAUTAN (10)`, link `/undangan/XYGFJTEiocxZ8HkrZQFj_yPx`
    → 200 and contains the name. Empty-name submit shows "Nama rombongan minimal 2 karakter."
  - Import via UI with a crafted workbook (2 valid new + 1 duplicate of seed + 1 bad
    capacity + 1 missing family + 1 "Aktif" status): result
    `3 tamu ditambahkan · 1 dilewati (duplikat) · 2 baris tidak valid`, errors
    "Baris 5: Kapasitas harus angka bulat 1–50.", "Baris 6: Keluarga / grup wajib diisi
    (2–120 karakter)."; DB 13 subfamilies / 5 families.
  - Bad file upload → 400 `invalid_file_type`; wrong headers workbook → 400
    `invalid_workbook` with "Header tidak dikenali…" message.
  - Fix after visual review: stale success notice now cleared when a new validation error
    shows; inputs have `spellCheck={false}`. Screenshot `v9-panitia-tambah-tamu.png`.

- **Floral polish ("belum rapih" pass)**: corner bouquets no longer sit on photos or get
  clipped by card masks. Rule now: content (photos, cards) is always opaque on `z-10`;
  `FloralCorner` clusters live in the section background at the *bottom* corners (where
  the section padding is empty), never at the top beside headings (they collided with the
  wide `INSYA ALLAH AKAN DILAKSANAKAN PADA` kicker at 390px). Cover uses two mirrored
  top-corner clusters (same `corner="tl"` + `-scale-x-100` on the right) inset 12px,
  sized 96px, so they're balanced and don't bleed off the edge.
  - `/preview` header: back link is inline (`whitespace-nowrap`), title single line
    (`Full preview · Teh Fira`, truncate), theme chips shrunk (11px, px-2.5, py-1.5) so
    all 5 fit one row at 390px (measured pickerScroll = pickerClient = 366, rows 1);
    `main` no longer has a 20px gap band under the header on mobile; lookbook picker
    switched to the same compact single-row scroller.
  - `.chip-dot` swatch now blends `--leaf-2` with `--floral-3` (leaf + bloom halves) so
    Sage/Hijau read green rather than peach.
  - Verified via screenshots: gallery photos clean rounded with corner bouquet tucked
    below-left (no overlap with photo or next heading), greeting/detail cards free of
    florals, cover two mirrored clusters inset, header single line + 5 chips one row,
    lookbook picker one row, guest page unchanged (greeting first, music pill present,
    no horizontal overflow). Screenshots `v12-sekilas.png`, `v12-keluarga.png`,
    `v12-top.png`, `v12-lookbook.png`.

- **No HP + "Kirim WA"**: `subfamilies.phone TEXT` (nullable) added to the schema with a
  `migrate()` step (`PRAGMA table_info` → `ALTER TABLE ADD COLUMN`) so existing DB files
  upgrade in place; `StaffSubfamilyView.phone` is exposed to panitia only (never to the
  guest page). `lib/intimate/phone.ts` normalises numbers (digits only, 8–15, accepts
  08xx / +62xx / dashes) and builds `wa.me/<62…>?text=…` links with a prefilled message
  (couple names + date + the guest's `/undangan/<token>` link); `useOrigin()` (via
  `useSyncExternalStore`) supplies the page origin without setState-in-effect.
  - Manual form: new "No HP / WhatsApp (opsional)" input, validated client-side
    (`No HP harus 8–15 digit angka`) and server-side (`createGuestSchema` transform).
  - Directory rows: show `No HP: …` / `No HP belum diisi`, plus a green **Kirim WA**
    button when a phone exists; the success notice after adding also gets a **Kirim WA**
    button.
  - Excel: 5th column `No HP (opsional)` (width 22) in template + export; guidance sheet
    9 rows; header aliases (`no hp`, `nomor hp`, `whatsapp`, `wa`, `hp`, `phone`, …);
    invalid phone rows are reported (`No HP harus 8–15 digit angka.`) and skipped.
  - Verified in browser (login → /panitia): add with phone `0812-3456-7890` → notice
    `… · WA 081234567890`, WA href decodes to
    `https://wa.me/6281234567890?text=Assalamualaikum, … Buka undangan: http://localhost:3111/undangan/<token>`;
    invalid phone `abc` → client alert; import file (4 valid incl. `+62 813-…` and one
    empty phone, 1 duplicate, 1 bad phone `12345`) → `4 tamu ditambahkan · 1 dilewati
    (duplikat) · 1 baris tidak valid | Baris 5: No HP harus 8–15 digit angka.`;
    directory 14 invites, 8 `wa.me` links, `No HP: 0812-1000-0001` present; template
    10 441 bytes / export 7 268 bytes with 5 headers and widths 40/40/12/14/22.
  - Migration verified: `ALTER TABLE subfamilies DROP COLUMN phone` on a seeded DB →
    restart → first request re-adds the column (`phone` in `PRAGMA table_info`), old rows
    `null`, no 500s. Fresh seed gives 4 demo phones (sub-001/004/007/009).

## Cloudflare D1 conversion (Workers + OpenNext)

- **Data layer → D1**: `src/lib/intimate/cf.ts` (minimal `D1Database` typing +
  `getCloudflareContext({ async: true })` bindings + `readEnv` with `.env.local` fallback),
  `db.ts` (idempotent bootstrap: DDL batch, `PRAGMA table_info` phone migration, seed via
  `INSERT OR IGNORE`; plain `bootstrapped` boolean instead of a cached promise because
  Workers drops promises created by an ended request), `repository.ts`, `auth.ts` and
  `guests.ts` are all async D1. Check-in stays atomic via guarded
  `UPDATE … WHERE check_in_at IS NULL` + `meta.changes`; Excel import uses one `db.batch()`.
  All routes/pages await the calls (`panitia/page.tsx`, `undangan/[token]/page.tsx`, 9 API routes).
- **Config**: `wrangler.jsonc` (name `irpan-dan-fira` to match the existing CF Worker,
  `main: .open-next/worker.js`, `compatibility_date 2026-12-17`, flags `nodejs_compat` +
  `global_fetch_strictly_public`, `assets` → `ASSETS`, `d1_databases` binding `DB` →
  `wedding-site` (id `8c926db1-722d-4a79-93e6-2a9a4b77a36d`) with placeholder id, observability), `open-next.config.ts`
  (`defineCloudflareConfig({})`, no R2/DO cache needed), `public/_headers` (immutable
  `/_next/static/*`, 1 day `/asset/*`), `migrations/0001_init.sql`, `.dev.vars.example`
  (real `.dev.vars` gitignored), `next.config.ts` calls `initOpenNextCloudflareForDev()`
  and no longer enables `cacheComponents`/`partialPrefetching` (OpenNext Workers hangs on
  dynamic routes with them — #1464/#1518; `instant = false` exports removed).
- **Why the first Cloudflare build failed**: the pushed commit predated the D1 work, so
  the CF build auto-ran `@opennextjs/cloudflare migrate`, which created its own
  `wrangler.jsonc` (worker `irpan-dan-fira`, no D1) + template with
  `WORKER_SELF_REFERENCE` pointing at `wedding-site` → Cloudflare API error 10143. With
  the repo config below pushed, no migrate runs.
- **Verified locally (no CF account needed)**: `npm run dev` with local D1 (guest page,
  login, add+WA, import 4/1/1, template/export, validate → check-in → 409 dup, search,
  overview 14, logout 401, guest 200) and the real Worker runtime via `npx wrangler dev
  --port 8788` after `npm run cf:build`: `/` 200, `/preview` 200, `/panitia` 200, unknown
  token 404, D1 auto-seeded (9 subfamilies), and the full E2E flow incl. exceljs
  (template 10 441 B, export 7 436 B, both `PK` zip) on workerd. Local D1 sqlite lives in
  `.wrangler/state/v3/d1`.

## Deployed — irpan-dan-fira (Cloudflare Workers)

- Worker `irpan-dan-fira` live at https://irpan-dan-fira.muhammadnahrulhayat98.workers.dev
  (account `f6b8b0271b2030c90f397b5360052984`; local `wrangler` OAuth login works).
- D1 `wedding-site` (`8c926db1-722d-4a79-93e6-2a9a4b77a36d`) bound as `DB`; schema applied
  with `migrations/0001_init.sql`, seed auto-created 9 subfamilies / 3 families / 1 event.
- Worker secrets uploaded from local `.dev.vars`: `PANITIA_PIN`, `KOORDINATOR_PIN`,
  `PANITIA_SESSION_SECRET` (verified via `wrangler secret list`).
- Deployed from local machine (`npm run cf:build` + `wrangler deploy`), 7 new assets,
  total upload 7 418 KiB, worker startup 151 ms.
- Live smoke test passed: `/` 200, `/preview` 200, `/panitia` 200, unknown token 404,
  guest page shows name/greeting/music, login with PANITIA_PIN works, overview 9,
  validate → `valid` → check-in `checked_in` → duplicate 409 `already_checked_in`,
  template download 10 441 B, export 7 219 B, logout 200.
- CF dashboard "Build command" was empty/None — second build failed with "Could not find
  compiled Open Next config". Set Build command to `npm run cf:build` (or Deploy command
  to `npm run cf:deploy`).
- `package.json`: `cf:deploy` = `opennextjs-cloudflare build && opennextjs-cloudflare deploy`,
  `cf:d1:create` targets `wedding-site`.

## Music fix, loading screen, favicon (deployed)

- **Prod music bug**: Cloudflare Workers Assets ignore `Range` (curl `-r 0-1023` → 200 full
  body, no `Content-Range`), so `BackgroundMusic`'s `currentTime = 10` seek on every readiness
  event reset the load in a loop (`paused:false`, `t:0`, `seekable:[0,0]`). Verified no-Range
  progressive mp3 plays fine from 0 (python http.server test: t advanced 2.83s in 3s).
- **Fix**: trimmed original from 0:10 with ffmpeg (`irpan-syafira-music.mp3`, 4:04, 5.86 MB,
  192 kbps), removed the old file, `<audio loop preload="auto" playsInline>`, no seeking; tries
  autoplay on mount + on `inv-open` (loading reveal) and falls back to first pointer/click/touch/
  key gesture; pill toggle unchanged.
- **Loading screen**: new `LoadingScreen` overlay (SSR) with "Irpan & Syafira" + progress bar
  waits for all `<img>` complete + fonts, then auto-reveals (no click), scroll locked meanwhile;
  mounted on `/undangan/[token]` and `/preview`. `SectionPhoto` images set `loading="eager"`.
- **Hero photos → WebP** (`hero.ts`): 4 files now 249/205/99/99 KB (was 2.2–3.1 MB each) since the
  Workers image optimizer passes originals through.
- **Favicon → Zavron**: `favicon.ico` (3 sizes), `icon.svg`, `apple-icon.png` from the slab mark
  (ink #0d0d0d / paper #f4f4f1); live HTML emits all three links, all 200.
- **ESLint**: ignores `.open-next/**`, `.wrangler/**` (lint had hung crawling bundles; now 12 s).
- **Deployed** (version `36e223c8`, `wrangler deploy`): live test with throttled network showed
  SSR loading splash → auto reveal at 3.6 s → trusted click on cover CTA → audio `t: 1.53 → 4.08`,
  `paused:false`, pill "Musik nyala"; `/favicon.ico`/`/icon.svg`/`/apple-icon.png` 200, old mp3 404.

## Verification (lanjutan)
- HTTP acceptance script (46 checks, scratch `verify-intimate.mjs`): unauthenticated 401s,
  wrong PIN, login, overview shape, token validation (raw + URL + unknown + malformed +
  inactive), guest page content/privacy/not-found/inactive, double check-in 409, override
  matrix (missing pin / wrong pin / missing reason / success), 8× concurrent check-in,
  search incl. LIKE escape, summary numbers, panitia page auth gating, logout revocation,
  login rate limit, session from another IP.
- Browser run on 390–430px: login → console → manual code validate → confirm → override
  flow → camera denied fallback; guest page at `/undangan/<token>` with QR image loaded
  (176px), maps link, no horizontal overflow.
