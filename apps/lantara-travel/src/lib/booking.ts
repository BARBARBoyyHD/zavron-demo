import type {
  Booking,
  BookingStatus,
  Payment,
  PaymentStatus,
  TravelPackage,
} from "./types";

/** Allowed booking status transitions (spec.md §8.2). COMPLETED and CANCELLED are terminal. */
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONTACTED", "CONFIRMED", "CANCELLED"],
  CONTACTED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pending",
  CONTACTED: "Contacted",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  REFUNDED: "Refunded",
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return BOOKING_TRANSITIONS[from].includes(to);
}

/** `estimatedTotal = pricePerPerson × travelerCount`, integer rupiah, null when unpriced. */
export function calculateEstimatedTotal(
  pkg: Pick<TravelPackage, "pricePerPerson"> | null,
  travelerCount: number,
): number | null {
  if (!pkg || pkg.pricePerPerson == null) return null;
  return pkg.pricePerPerson * Math.max(1, Math.trunc(travelerCount));
}

/** Sum of non-refunded payments for a booking. */
export function paidAmount(bookingId: string, payments: Payment[]): number {
  return payments
    .filter((p) => p.bookingId === bookingId && p.status === "VALID")
    .reduce((sum, p) => sum + p.amount, 0);
}

/**
 * Derives payment status from recorded payments — never from client intent.
 * 0 → UNPAID; below estimate → PARTIALLY_PAID; at/above → PAID.
 * Bookings without an estimate stay UNPAID until a payment is recorded,
 * then PARTIALLY_PAID (staff confirms the final price separately).
 */
export function derivePaymentStatus(booking: Booking, payments: Payment[]): PaymentStatus {
  const hasRefund = payments.some((p) => p.bookingId === booking.id && p.status === "REFUNDED");
  const paid = paidAmount(booking.id, payments);
  if (booking.estimatedTotal == null) {
    if (paid <= 0) return hasRefund ? "REFUNDED" : "UNPAID";
    return "PARTIALLY_PAID";
  }
  if (paid <= 0) return hasRefund ? "REFUNDED" : "UNPAID";
  if (paid < booking.estimatedTotal) return "PARTIALLY_PAID";
  return "PAID";
}

/** `JI-2027-0418` — unique against `existing`. */
export function generateBookingReference(
  existing: string[],
  year: number = new Date().getFullYear(),
): string {
  const taken = new Set(existing);
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const serial = String(Math.floor(1000 + Math.random() * 9000));
    const reference = `JI-${year}-${serial}`;
    if (!taken.has(reference)) return reference;
  }
  return `JI-${year}-${Date.now().toString().slice(-6)}`;
}

/** Bookings whose travel date is today or later and status is CONFIRMED. */
export function upcomingTrips(bookings: Booking[], today: string): Booking[] {
  return bookings
    .filter((b) => b.bookingStatus === "CONFIRMED" && b.travelDate >= today)
    .sort((a, b) => a.travelDate.localeCompare(b.travelDate));
}
