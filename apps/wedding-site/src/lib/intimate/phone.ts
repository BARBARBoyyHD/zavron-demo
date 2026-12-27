import { DEMO_INVITATION } from "@/data/invitation";

/** Keeps +/digits only; accepts 08xx, 62xx or +62xx with spaces/dashes/dots. Returns null when invalid. */
export function normalizePhone(raw: string): string | null {
  const compact = raw.trim().replace(/[\s\-().]/g, "");
  if (!compact) return null;
  if (!/^\+?\d{8,15}$/.test(compact)) return null;
  return compact;
}

/** wa.me wants digits only, no plus: 08xx → 628xx, +62 081x → 6281x. */
export function toWaNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    const rest = digits.slice(2);
    return rest.startsWith("0") ? `62${rest.slice(1)}` : digits;
  }
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function buildWaLink(phone: string, message: string): string {
  return `https://wa.me/${toWaNumber(phone)}?text=${encodeURIComponent(message)}`;
}

/** Prefilled WhatsApp text with the guest's personal invitation link. */
export function buildInviteMessage(displayName: string, inviteUrl: string): string {
  const couple = `${DEMO_INVITATION.groom.name.split(" ")[0]} & ${DEMO_INVITATION.bride.name.split(" ")[0]}`;
  return `Assalamualaikum, ${displayName}. Kami mengundang Anda ke pernikahan ${couple} pada ${DEMO_INVITATION.coverDate}. Buka undangan: ${inviteUrl}`;
}
