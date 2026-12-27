"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { LuArrowRight, LuCalendarDays, LuCheck } from "react-icons/lu";
import { toast } from "sonner";
import { AppImage } from "@/components/shared/app-image";
import { PageIntro } from "@/components/shared/page-intro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { calculateEstimatedTotal } from "@/lib/booking";
import { addDaysISO, formatDate, formatRupiah, todayISO } from "@/lib/format";
import { store, useDemoData } from "@/lib/store";
import type { TravelPackage } from "@/lib/types";
import {
  bookingFormSchema,
  type BookingFormInput,
  type BookingFormValues,
} from "@/lib/validation";

const fieldClass = "h-12 bg-white text-[15px]";
const selectClass =
  "h-12 w-full rounded-lg border border-input bg-white px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const data = useDemoData();
  const [submitting, setSubmitting] = useState(false);

  const publishedDestinations = useMemo(
    () => data.destinations.filter((d) => d.status === "PUBLISHED"),
    [data.destinations],
  );
  const publishedPackages = useMemo(
    () => data.packages.filter((p) => p.status === "PUBLISHED"),
    [data.packages],
  );

  const minAdvance = Math.max(0, data.settings.minAdvanceBookingDays || 0);
  const minDate = addDaysISO(todayISO(), minAdvance);

  const defaults = useMemo<BookingFormValues>(() => {
    const destinationSlug = searchParams.get("destination");
    const packageSlug = searchParams.get("package");
    const dateParam = searchParams.get("date");
    const travelersParam = Number.parseInt(searchParams.get("travelers") ?? "", 10);

    const pkgBySlug = packageSlug
      ? publishedPackages.find((p) => p.slug === packageSlug)
      : undefined;
    const destination =
      publishedDestinations.find((d) => d.slug === destinationSlug) ??
      publishedDestinations.find((d) => d.id === pkgBySlug?.destinationId) ??
      publishedDestinations[0];
    const pkg =
      pkgBySlug && pkgBySlug.destinationId === destination?.id ? pkgBySlug : undefined;
    const today = todayISO();
    const travelDate = dateParam && dateParam >= today ? dateParam : "";
    const travelerCount =
      Number.isInteger(travelersParam) && travelersParam >= 1
        ? Math.min(travelersParam, 20)
        : Math.max(1, pkg?.minTravelers ?? 2);

    return {
      destinationId: destination?.id ?? "",
      packageId: pkg?.id ?? null,
      travelDate,
      travelerCount,
      fullName: "",
      email: "",
      phone: "",
      notes: "",
    };
  }, [publishedDestinations, publishedPackages, searchParams]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm<BookingFormValues, unknown, BookingFormInput>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: defaults,
  });

  const destinationId = useWatch({ control, name: "destinationId" });
  const packageId = useWatch({ control, name: "packageId" });
  const travelDate = useWatch({ control, name: "travelDate" });
  const travelerCount = useWatch({ control, name: "travelerCount" });

  const selectedDestination = publishedDestinations.find((d) => d.id === destinationId);
  const packagesForDestination = publishedPackages.filter(
    (p) => p.destinationId === destinationId,
  );
  const selectedPackage: TravelPackage | null =
    packagesForDestination.find((p) => p.id === packageId) ?? null;
  const estimatedTotal = calculateEstimatedTotal(selectedPackage, Number(travelerCount) || 1);
  const requestsOpen = data.settings.bookingRequestsEnabled;

  const onDestinationChange = (nextId: string) => {
    setValue("destinationId", nextId, { shouldValidate: true });
    const stillValid = publishedPackages.some(
      (p) => p.id === packageId && p.destinationId === nextId,
    );
    if (!stillValid) setValue("packageId", null);
  };

  const onSubmit = (values: BookingFormInput) => {
    if (submitting) return;
    if (!requestsOpen) {
      toast.error("Booking requests are temporarily paused.");
      return;
    }
    if (values.travelDate < minDate) {
      setError("travelDate", {
        message:
          minAdvance > 0
            ? `Book at least ${minAdvance} day${minAdvance === 1 ? "" : "s"} ahead`
            : "Travel date cannot be in the past",
      });
      return;
    }
    if (
      selectedPackage &&
      (values.travelerCount < selectedPackage.minTravelers ||
        values.travelerCount > selectedPackage.maxTravelers)
    ) {
      setError("travelerCount", {
        message: `${selectedPackage.name} accepts ${selectedPackage.minTravelers}–${selectedPackage.maxTravelers} travelers`,
      });
      return;
    }

    setSubmitting(true);
    const result = store.createBooking({
      ...values,
      packageId: selectedPackage?.id ?? null,
    });
    if (!result.ok || !result.data) {
      setSubmitting(false);
      toast.error(result.ok ? "Booking could not be created." : result.error);
      return;
    }
    router.push(`/booking/success/${result.data.reference}`);
  };

  return (
    <div className="pb-20">
      <PageIntro
        title="Request a Trip Booking"
        description="Share your preferred destination and travel dates. A coordinator will confirm availability before any reservation is finalized."
      />

      {!requestsOpen ? (
        <section className="mx-auto w-full max-w-[1200px] px-5 pb-6 sm:px-6">
          <div role="status" className="rounded-2xl border border-gold/60 bg-[#fbf4e6] p-5 text-[15px] text-[#6b4c14]">
            Booking requests are paused right now. Please contact our team directly and we will
            help with your trip.
          </div>
        </section>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-5 rounded-2xl border border-outline bg-white p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <Label htmlFor="booking-destination" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Destination
              </Label>
              <select
                id="booking-destination"
                aria-invalid={Boolean(errors.destinationId)}
                aria-describedby={errors.destinationId ? "booking-destination-error" : undefined}
                value={destinationId}
                onChange={(event) => onDestinationChange(event.target.value)}
                className={selectClass}
              >
                {publishedDestinations.map((destination) => (
                  <option key={destination.id} value={destination.id}>
                    {destination.name}
                  </option>
                ))}
              </select>
              <FieldError id="booking-destination-error" message={errors.destinationId?.message} />
            </div>

            <div>
              <Label htmlFor="booking-package" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Travel package <span className="font-normal">(optional)</span>
              </Label>
              <select
                id="booking-package"
                value={selectedPackage?.id ?? ""}
                onChange={(event) =>
                  setValue("packageId", event.target.value === "" ? null : event.target.value)
                }
                className={selectClass}
              >
                <option value="">Destination inquiry — suggest a package</option>
                {packagesForDestination.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} · {pkg.durationDays}D/{pkg.durationNights}N
                  </option>
                ))}
              </select>
              {selectedPackage ? (
                <p className="mt-1.5 text-xs text-muted-text">
                  {selectedPackage.durationDays} Days / {selectedPackage.durationNights} Nights ·{" "}
                  {formatRupiah(selectedPackage.pricePerPerson)} per person
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="booking-date" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
                <LuCalendarDays className="size-3.5" aria-hidden /> Travel date
              </Label>
              <Input
                id="booking-date"
                type="date"
                min={minDate}
                className={fieldClass}
                aria-invalid={Boolean(errors.travelDate)}
                aria-describedby={errors.travelDate ? "booking-date-error" : undefined}
                {...register("travelDate")}
              />
              <FieldError id="booking-date-error" message={errors.travelDate?.message} />
            </div>

            <div>
              <Label htmlFor="booking-travelers" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Number of travelers
              </Label>
              <select
                id="booking-travelers"
                aria-invalid={Boolean(errors.travelerCount)}
                aria-describedby={errors.travelerCount ? "booking-travelers-error" : undefined}
                {...register("travelerCount", { valueAsNumber: true })}
                className={selectClass}
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>
                    {count} {count === 1 ? "Traveler" : "Travelers"}
                  </option>
                ))}
              </select>
              <FieldError id="booking-travelers-error" message={errors.travelerCount?.message} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 rounded-2xl border border-outline bg-white p-5 sm:p-6">
            <div>
              <Label htmlFor="booking-name" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Full name
              </Label>
              <Input
                id="booking-name"
                autoComplete="name"
                placeholder="As it appears on your ID"
                className={fieldClass}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "booking-name-error" : undefined}
                {...register("fullName")}
              />
              <FieldError id="booking-name-error" message={errors.fullName?.message} />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="booking-email" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                  Email
                </Label>
                <Input
                  id="booking-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={fieldClass}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "booking-email-error" : undefined}
                  {...register("email")}
                />
                <FieldError id="booking-email-error" message={errors.email?.message} />
              </div>
              <div>
                <Label htmlFor="booking-phone" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                  WhatsApp number
                </Label>
                <Input
                  id="booking-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="0812 3456 7890"
                  className={fieldClass}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                  {...register("phone")}
                />
                <FieldError id="booking-phone-error" message={errors.phone?.message} />
              </div>
            </div>

            <div>
              <Label htmlFor="booking-notes" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Additional notes <span className="font-normal">(optional)</span>
              </Label>
              <Textarea
                id="booking-notes"
                rows={4}
                placeholder="Food preferences, room configuration, questions about the itinerary…"
                className="bg-white text-[15px]"
                aria-invalid={Boolean(errors.notes)}
                {...register("notes")}
              />
              <FieldError id="booking-notes-error" message={errors.notes?.message} />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-outline bg-white p-6">
            <h2 className="font-heading text-2xl font-semibold">Booking Summary</h2>
            {selectedDestination ? (
              <AppImage
                src={selectedPackage?.coverUrl ?? selectedDestination.coverUrl}
                alt={selectedPackage?.name ?? selectedDestination.name}
                className="mt-4 aspect-[16/9] w-full rounded-xl"
              />
            ) : null}
            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-text">Destination</dt>
                <dd className="text-right font-medium">{selectedDestination?.name ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-text">Package</dt>
                <dd className="text-right font-medium">
                  {selectedPackage ? selectedPackage.name : "Destination inquiry"}
                </dd>
              </div>
              {selectedPackage ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-text">Duration</dt>
                  <dd className="font-medium">
                    {selectedPackage.durationDays} Days / {selectedPackage.durationNights} Nights
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-text">Travel date</dt>
                <dd className="font-medium">{travelDate ? formatDate(travelDate) : "Not selected"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-text">Travelers</dt>
                <dd className="font-medium">
                  {Number(travelerCount) || 1} {(Number(travelerCount) || 1) === 1 ? "Traveler" : "Travelers"}
                </dd>
              </div>
              {selectedPackage?.pricePerPerson != null ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-text">Price per person</dt>
                  <dd className="font-medium">{formatRupiah(selectedPackage.pricePerPerson)}</dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-4 border-t border-outline pt-4">
              <p className="text-sm text-muted-text">Estimated total</p>
              {estimatedTotal != null ? (
                <p className="mt-1 font-heading text-3xl font-semibold text-primary">
                  {formatRupiah(estimatedTotal)}
                </p>
              ) : (
                <p className="mt-1 text-[15px] font-medium text-foreground">
                  Pricing will be provided by booking staff
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting || !requestsOpen}
              className="mt-6 h-12 w-full rounded-full text-[15px] font-semibold"
            >
              {submitting ? "Submitting…" : "Submit Booking Request"}
              {!submitting ? <LuArrowRight className="size-4" aria-hidden /> : null}
            </Button>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-text">
              <LuCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />
              {data.settings.bookingInstructions}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <BookingForm />
    </Suspense>
  );
}
