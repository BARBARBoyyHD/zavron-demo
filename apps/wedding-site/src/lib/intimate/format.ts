const TIME_ZONE = "Asia/Jakarta";
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
const PATH_PATTERN = /\/undangan\/([A-Za-z0-9_-]{16,64})\/?$/;

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

export function formatEventTime(iso: string): string {
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
  return `${time} WIB`;
}

export function formatCheckInTime(iso: string): string {
  const date = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
  return `${date} WIB`;
}

/**
 * QR codes carry the full guest URL (`/undangan/<token>`), but the scanner may
 * also hand us a raw token (manual entry). Accept both, reject everything else.
 */
export function extractInviteToken(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (TOKEN_PATTERN.test(value)) return value;

  const fromPath = value.match(PATH_PATTERN);
  if (fromPath) return fromPath[1];

  try {
    const url = new URL(value);
    const match = url.pathname.match(PATH_PATTERN);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function guestInvitationPath(token: string): string {
  return `/undangan/${token}`;
}
