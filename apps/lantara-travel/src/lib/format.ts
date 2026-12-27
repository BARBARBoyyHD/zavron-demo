/**
 * Pure formatting + normalization helpers. No React, no browser APIs.
 */

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

/** `14500000` → `IDR 14.500.000`. Integer rupiah only. */
export function formatRupiah(amount: number | null | undefined): string {
  if (amount == null) return "Contact for pricing";
  return `IDR ${rupiahFormatter.format(amount)}`;
}

/** Compact form for KPI cards: `14500000` → `IDR 14,5 jt`. */
export function formatRupiahCompact(amount: number): string {
  if (amount >= 1_000_000_000) return `IDR ${trimZero(amount / 1_000_000_000)} M`;
  if (amount >= 1_000_000) return `IDR ${trimZero(amount / 1_000_000)} jt`;
  if (amount >= 1_000) return `IDR ${trimZero(amount / 1_000)} rb`;
  return formatRupiah(amount);
}

function trimZero(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "").replace(".", ",");
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** `2027-05-14` → `14 May 2027` (date-only strings are treated as calendar dates). */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = iso.length === 10 ? new Date(`${iso}T00:00:00Z`) : new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

/** `2026-12-20T08:00:00.000Z` → `20 Dec 2026, 15:00` in Asia/Jakarta. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return timestampFormatter.format(date);
}

/** Local calendar date as `YYYY-MM-DD` (used for date-only inputs). */
export function todayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Normalizes an Indonesian phone number to E.164 where possible.
 * `0812-3456-7890` → `+6281234567890`; already-international input is kept.
 * Returns the trimmed digits (or original) when it cannot be normalized.
 */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("62")) return `+${digits}`;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `+62${digits}`;
  return digits;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** International sequence for wa.me deep links (digits only). */
export function whatsappDigits(phone: string): string {
  return normalizePhone(phone).replace(/[^\d]/g, "");
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function csvList(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
