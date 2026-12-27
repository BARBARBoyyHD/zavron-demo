"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { LuArrowLeft, LuCheck, LuMessageCircle } from "react-icons/lu";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { formatDate, whatsappDigits } from "@/lib/format";
import { useDemoData } from "@/lib/store";
import type { BookingStatus } from "@/lib/types";

const statusCopy: Record<BookingStatus, { title: string; body: string }> = {
  PENDING: {
    title: "Pending coordinator confirmation",
    body: "A coordinator will verify route and accommodation availability and follow up via WhatsApp and email before any reservation is finalized.",
  },
  CONTACTED: {
    title: "Coordinator contacted",
    body: "Our team has reached out to confirm details. Your reservation is not final until you receive a confirmation.",
  },
  CONFIRMED: {
    title: "Reservation confirmed",
    body: "Our coordinator has confirmed this reservation. Any payment instructions are shared separately by our booking team.",
  },
  COMPLETED: { title: "Trip completed", body: "Thank you for traveling with us." },
  CANCELLED: {
    title: "Request cancelled",
    body: "This request was cancelled. Contact our team if you would like to plan a different date.",
  },
};

export default function BookingSuccessPage() {
  const params = useParams<{ reference: string }>();
  const data = useDemoData();
  const reference = decodeURIComponent(params.reference ?? "").toUpperCase();
  const booking = data.bookings.find((b) => b.reference.toUpperCase() === reference);
  const settings = data.settings;
  const waNumber = whatsappDigits(settings.whatsapp);

  if (!booking) {
    return (
      <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center px-5 py-40 text-center">
        <h1 className="font-heading text-4xl font-semibold">Booking request not found</h1>
        <p className="mt-3 text-[15px] text-muted-text">
          We could not find a request with reference {reference || "—"}. Check the reference in
          your confirmation message or contact our team.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild className="h-11 rounded-full px-6">
            <Link href="/">Back to homepage</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-full px-6">
            <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">
              Contact Booking Team
            </a>
          </Button>
        </div>
      </div>
    );
  }

  const copy = statusCopy[booking.bookingStatus];
  const waMessage = encodeURIComponent(
    `Hello ${settings.brandName}, I have a question about my booking request ${booking.reference}.`,
  );

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pt-32 pb-24 sm:px-6">
      <div className="rounded-2xl border border-outline bg-white p-7 sm:p-10">
        <div className="flex size-12 items-center justify-center rounded-full bg-[#e0f0e7] text-success">
          <LuCheck className="size-6" aria-hidden />
        </div>
        <p className="mt-5 text-sm font-semibold tracking-wide text-muted-text uppercase">
          Booking request received
        </p>
        <h1 className="mt-2 font-heading text-4xl leading-tight font-semibold">
          Thank you, {data.customers.find((c) => c.id === booking.customerId)?.fullName ?? "traveler"}.
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted-text">
          We have received your trip request for {booking.destinationNameSnapshot}. {copy.body}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3 rounded-xl bg-cream px-4 py-3">
          <span className="text-sm text-muted-text">Reference</span>
          <span className="font-mono text-[15px] font-semibold tracking-wide">
            {booking.reference}
          </span>
          <span className="ml-auto">
            <BookingStatusBadge status={booking.bookingStatus} />
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="text-muted-text">Destination</dt>
            <dd className="mt-0.5 font-medium">{booking.destinationNameSnapshot}</dd>
          </div>
          <div>
            <dt className="text-muted-text">Package</dt>
            <dd className="mt-0.5 font-medium">{booking.packageNameSnapshot ?? "Destination inquiry"}</dd>
          </div>
          <div>
            <dt className="text-muted-text">Travel date</dt>
            <dd className="mt-0.5 font-medium">{formatDate(booking.travelDate)}</dd>
          </div>
          <div>
            <dt className="text-muted-text">Travelers</dt>
            <dd className="mt-0.5 font-medium">
              {booking.travelerCount} {booking.travelerCount === 1 ? "Traveler" : "Travelers"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-text">Status</dt>
            <dd className="mt-0.5 font-medium">{copy.title}</dd>
          </div>
        </dl>

        <p className="mt-8 text-sm leading-relaxed text-muted-text">
          This request is not a confirmed reservation and no payment has been taken. A coordinator
          will follow up via WhatsApp and email within 24 hours.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="h-12 rounded-full px-6 text-[15px] font-semibold">
            <Link href="/">
              <LuArrowLeft className="size-4" aria-hidden /> Back to Homepage
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-full px-6 text-[15px] font-semibold">
            <a
              href={`https://wa.me/${waNumber}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
            >
              <LuMessageCircle className="size-4" aria-hidden /> Contact Booking Team
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
