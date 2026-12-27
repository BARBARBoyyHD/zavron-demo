"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuArrowLeft,
  LuCalendarDays,
  LuCheck,
  LuCopy,
  LuMapPin,
  LuMessageCircle,
  LuPackage,
  LuUser,
  LuWallet,
} from "react-icons/lu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { RecordPaymentDialog } from "@/components/admin/record-payment-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { actorFrom, useSession } from "@/lib/auth";
import {
  BOOKING_STATUS_LABELS,
  BOOKING_TRANSITIONS,
  paidAmount,
} from "@/lib/booking";
import {
  formatDate,
  formatDateTime,
  formatRupiah,
  pluralize,
  whatsappDigits,
} from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { BookingStatus, PaymentMethod } from "@/lib/types";

const methodLabels: Record<PaymentMethod, string> = {
  BANK_TRANSFER: "Bank transfer",
  CASH: "Cash",
  OTHER: "Other",
};

export default function AdminBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const data = useDemoData();
  const session = useSession();
  const actor = actorFrom(session);

  const [pendingStatus, setPendingStatus] = useState<BookingStatus | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [refundPaymentId, setRefundPaymentId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const booking = data.bookings.find((b) => b.id === params.id);

  const customer = useMemo(
    () => (booking ? data.customers.find((c) => c.id === booking.customerId) : undefined),
    [booking, data.customers],
  );
  const userById = useMemo(() => new Map(data.users.map((u) => [u.id, u.name])), [data.users]);
  const payments = useMemo(
    () =>
      booking
        ? data.payments
            .filter((p) => p.bookingId === booking.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [booking, data.payments],
  );
  const notes = useMemo(
    () =>
      booking
        ? data.bookingNotes
            .filter((n) => n.bookingId === booking.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [booking, data.bookingNotes],
  );
  const history = useMemo(
    () =>
      booking
        ? data.statusHistory
            .filter((h) => h.bookingId === booking.id)
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        : [],
    [booking, data.statusHistory],
  );

  if (!booking) {
    return (
      <EmptyState
        icon={<LuPackage className="size-5" aria-hidden />}
        title="Booking not found"
        description="This booking may have been removed when the demo data was reset."
        action={
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/admin/bookings">Back to bookings</Link>
          </Button>
        }
      />
    );
  }

  const paid = paidAmount(booking.id, data.payments);
  const outstanding =
    booking.estimatedTotal != null ? Math.max(0, booking.estimatedTotal - paid) : null;
  const allowedNext = BOOKING_TRANSITIONS[booking.bookingStatus];
  const isAdmin = session?.role === "ADMIN";

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      toast.success("Reference copied");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const confirmTransition = () => {
    if (!pendingStatus) return;
    const result = store.updateBookingStatus(booking.id, pendingStatus, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success(`Booking moved to ${BOOKING_STATUS_LABELS[pendingStatus]}`);
    setPendingStatus(null);
  };

  const confirmRefund = () => {
    if (!refundPaymentId) return;
    const result = store.refundPayment(refundPaymentId, actor);
    if (!result.ok) toast.error(result.error);
    else toast.success("Payment marked as refunded");
    setRefundPaymentId(null);
  };

  const addNote = () => {
    const result = store.addBookingNote(booking.id, note, actor);
    if (!result.ok) toast.error(result.error);
    else {
      setNote("");
      toast.success("Note added");
    }
  };

  const waMessage = encodeURIComponent(
    `Hello ${customer?.fullName ?? ""}, this is ${data.settings.brandName} about your booking request ${booking.reference}.`,
  );

  return (
    <>
      <Link
        href="/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-muted-text hover:text-foreground"
      >
        <LuArrowLeft className="size-4" aria-hidden /> All bookings
      </Link>

      <div className="mt-4 mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-2xl font-semibold tracking-tight">{booking.reference}</h2>
            <BookingStatusBadge status={booking.bookingStatus} />
            <PaymentStatusBadge status={booking.paymentStatus} />
          </div>
          <p className="mt-1.5 text-sm text-muted-text">
            Created {formatDateTime(booking.createdAt)} · Updated {formatDateTime(booking.updatedAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={copyReference} className="rounded-full">
            <LuCopy className="size-4" aria-hidden /> Copy reference
          </Button>
          {customer ? (
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <a
                href={`https://wa.me/${whatsappDigits(customer.phone)}?text=${waMessage}`}
                target="_blank"
                rel="noreferrer"
              >
                <LuMessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Main */}
        <div className="space-y-6 xl:col-span-8">
          <section className="rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Trip details</h3>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-muted-text">
                  <LuMapPin className="size-3.5" aria-hidden /> Destination
                </dt>
                <dd className="mt-1 font-medium">
                  {booking.destinationNameSnapshot}
                  {data.destinations.some((d) => d.id === booking.destinationId) ? (
                    <Link
                      href={`/destinations/${data.destinations.find((d) => d.id === booking.destinationId)?.slug}`}
                      target="_blank"
                      className="ml-2 text-xs text-primary hover:underline"
                    >
                      View page
                    </Link>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-muted-text">
                  <LuPackage className="size-3.5" aria-hidden /> Package
                </dt>
                <dd className="mt-1 font-medium">
                  {booking.packageNameSnapshot ?? "Destination inquiry (no package)"}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-muted-text">
                  <LuCalendarDays className="size-3.5" aria-hidden /> Travel date
                </dt>
                <dd className="mt-1 font-medium">{formatDate(booking.travelDate)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-muted-text">
                  <LuUser className="size-3.5" aria-hidden /> Travelers
                </dt>
                <dd className="mt-1 font-medium">{pluralize(booking.travelerCount, "traveler")}</dd>
              </div>
              <div>
                <dt className="text-muted-text">Price per person (snapshot)</dt>
                <dd className="mt-1 font-medium">
                  {booking.pricePerPersonSnapshot != null
                    ? formatRupiah(booking.pricePerPersonSnapshot)
                    : "Pricing on request"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-text">Estimated total</dt>
                <dd className="mt-1 font-medium text-primary">
                  {booking.estimatedTotal != null
                    ? formatRupiah(booking.estimatedTotal)
                    : "Provided by booking staff"}
                </dd>
              </div>
            </dl>
            {booking.customerNotes ? (
              <div className="mt-5 rounded-xl bg-cream p-4">
                <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">
                  Customer notes
                </p>
                <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line">{booking.customerNotes}</p>
              </div>
            ) : null}
            <p className="mt-4 text-xs text-muted-text">
              Price values are snapshots from the moment the request was created — later CMS price
              changes never alter this booking.
            </p>
          </section>

          <section className="rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Customer</h3>
            {customer ? (
              <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-muted-text">Name</p>
                  <p className="mt-1 font-medium">{customer.fullName}</p>
                </div>
                <div>
                  <p className="text-muted-text">Email</p>
                  <a href={`mailto:${customer.email}`} className="mt-1 block font-medium text-primary hover:underline">
                    {customer.email}
                  </a>
                </div>
                <div>
                  <p className="text-muted-text">WhatsApp</p>
                  <a href={`tel:${customer.phone}`} className="mt-1 block font-medium text-primary hover:underline">
                    {customer.phone}
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-text">Customer record unavailable.</p>
            )}
            {customer ? (
              <Button asChild variant="outline" size="sm" className="mt-4 rounded-full">
                <Link href={`/admin/customers/${customer.id}`}>Open customer profile</Link>
              </Button>
            ) : null}
          </section>

          <section className="rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Internal notes</h3>
            <p className="mt-1 text-sm text-muted-text">Visible to staff only — never shown on the public site.</p>
            <div className="mt-4 space-y-2">
              <Label htmlFor="internal-note" className="sr-only">
                Add an internal note
              </Label>
              <Textarea
                id="internal-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="e.g. Confirmed lodge availability by phone"
                className="bg-white"
              />
              <Button size="sm" onClick={addNote} disabled={!note.trim()}>
                Add note
              </Button>
            </div>
            {notes.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {notes.map((item) => (
                  <li key={item.id} className="rounded-xl border border-outline p-4">
                    <p className="text-sm leading-relaxed whitespace-pre-line">{item.content}</p>
                    <p className="mt-2 text-xs text-muted-text">
                      {userById.get(item.authorUserId) ?? "Staff"} · {formatDateTime(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted-text">No internal notes yet.</p>
            )}
          </section>

          <section className="rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Status history</h3>
            <ol className="mt-4 space-y-4">
              {history.map((entry) => (
                <li key={entry.id} className="flex gap-3 text-sm">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <LuCheck className="size-3.5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-medium">
                      {entry.previousStatus
                        ? `${BOOKING_STATUS_LABELS[entry.previousStatus]} → ${BOOKING_STATUS_LABELS[entry.newStatus]}`
                        : `Request created (${BOOKING_STATUS_LABELS[entry.newStatus]})`}
                    </p>
                    <p className="text-xs text-muted-text">
                      {formatDateTime(entry.createdAt)}
                      {entry.changedByUserId ? ` · ${userById.get(entry.changedByUserId) ?? "Staff"}` : " · Public booking form"}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 xl:col-span-4">
          <section className="rounded-2xl border border-outline bg-white p-5">
            <h3 className="font-heading text-xl font-semibold">Update status</h3>
            {allowedNext.length > 0 ? (
              <>
                <p className="mt-1 text-sm text-muted-text">
                  Only valid next steps from {BOOKING_STATUS_LABELS[booking.bookingStatus]} are shown.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {allowedNext.map((next) => (
                    <Button
                      key={next}
                      variant={next === "CANCELLED" ? "outline" : "default"}
                      className={next === "CANCELLED" ? "justify-start rounded-lg text-destructive" : "justify-start rounded-lg"}
                      onClick={() => setPendingStatus(next)}
                    >
                      Move to {BOOKING_STATUS_LABELS[next]}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-text">
                This booking is {BOOKING_STATUS_LABELS[booking.bookingStatus].toLowerCase()} — a terminal
                status. No further transitions are allowed.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-outline bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-heading text-xl font-semibold">
                <LuWallet className="size-5 text-primary" aria-hidden /> Payments
              </h3>
              <PaymentStatusBadge status={booking.paymentStatus} />
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-text">Estimated total</dt>
                <dd className="font-medium">
                  {booking.estimatedTotal != null ? formatRupiah(booking.estimatedTotal) : "On request"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-text">Paid</dt>
                <dd className="font-medium text-success">{formatRupiah(paid)}</dd>
              </div>
              {outstanding != null ? (
                <div className="flex justify-between gap-3 border-t border-outline pt-2">
                  <dt className="text-muted-text">Outstanding</dt>
                  <dd className="font-semibold">{formatRupiah(outstanding)}</dd>
                </div>
              ) : null}
            </dl>

            <Button className="mt-4 w-full rounded-lg" onClick={() => setPaymentOpen(true)}>
              Record payment
            </Button>

            {payments.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {payments.map((payment) => (
                  <li key={payment.id} className="rounded-xl border border-outline p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{formatRupiah(payment.amount)}</span>
                      <span
                        className={
                          payment.status === "REFUNDED"
                            ? "text-xs font-semibold text-destructive"
                            : "text-xs font-semibold text-success"
                        }
                      >
                        {payment.status === "REFUNDED" ? "Refunded" : "Recorded"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-text">
                      {methodLabels[payment.method]} · {formatDate(payment.paymentDate)}
                      {payment.externalReference ? ` · ${payment.externalReference}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-text">
                      By {userById.get(payment.recordedByUserId) ?? "Staff"}
                    </p>
                    {isAdmin && payment.status === "VALID" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-1.5 h-7 px-2 text-xs text-destructive"
                        onClick={() => setRefundPaymentId(payment.id)}
                      >
                        Mark as refunded
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-text">
                No payments recorded. Payment status stays unpaid until a payment is recorded.
              </p>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={pendingStatus !== null}
        onOpenChange={(open) => {
          if (!open) setPendingStatus(null);
        }}
        title={`Move booking to ${pendingStatus ? BOOKING_STATUS_LABELS[pendingStatus] : ""}?`}
        description="This records the transition in the status history and audit log."
        confirmLabel="Update status"
        destructive={pendingStatus === "CANCELLED"}
        onConfirm={confirmTransition}
      />

      <ConfirmDialog
        open={refundPaymentId !== null}
        onOpenChange={(open) => {
          if (!open) setRefundPaymentId(null);
        }}
        title="Mark payment as refunded?"
        description="The payment stays in the record but no longer counts toward the paid amount."
        confirmLabel="Record refund"
        destructive
        onConfirm={confirmRefund}
      />

      <RecordPaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        booking={booking}
        actor={actor}
        suggestedAmount={outstanding ?? 0}
      />
    </>
  );
}
