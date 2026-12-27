import { cn } from "@/lib/utils";
import {
  BOOKING_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/booking";
import type { BookingStatus, InquiryStatus, PaymentStatus, PublishStatus } from "@/lib/types";

const tone = {
  neutral: "bg-[#eef0ec] text-[#3d4a45]",
  pending: "bg-[#f7edd8] text-[#7a5313]",
  info: "bg-[#e4edf3] text-[#22506b]",
  success: "bg-[#e0f0e7] text-[#145c38]",
  forest: "bg-primary text-primary-foreground",
  danger: "bg-[#f9e4e1] text-[#8f1d14]",
  muted: "bg-[#f1f1ef] text-[#6b7570]",
} as const;

const badgeClass =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

const bookingTone: Record<BookingStatus, keyof typeof tone> = {
  PENDING: "pending",
  CONTACTED: "info",
  CONFIRMED: "success",
  COMPLETED: "forest",
  CANCELLED: "danger",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={cn(badgeClass, tone[bookingTone[status]])}>
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}

const paymentTone: Record<PaymentStatus, keyof typeof tone> = {
  UNPAID: "muted",
  PARTIALLY_PAID: "pending",
  PAID: "success",
  REFUNDED: "danger",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn(badgeClass, tone[paymentTone[status]])}>
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}

const publishTone: Record<PublishStatus, keyof typeof tone> = {
  DRAFT: "pending",
  PUBLISHED: "success",
  ARCHIVED: "muted",
};

const publishLabel: Record<PublishStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  ARCHIVED: "Archived",
};

export function PublishStatusBadge({ status }: { status: PublishStatus }) {
  return (
    <span className={cn(badgeClass, tone[publishTone[status]])}>
      {publishLabel[status]}
    </span>
  );
}

const inquiryTone: Record<InquiryStatus, keyof typeof tone> = {
  NEW: "info",
  READ: "pending",
  RESOLVED: "success",
};

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={cn(badgeClass, tone[inquiryTone[status]])}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
