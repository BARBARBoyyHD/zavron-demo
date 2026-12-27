"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCalendarDays,
  LuCheck,
  LuClock,
  LuInfo,
  LuMapPin,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { calculateEstimatedTotal } from "@/lib/booking";
import { addDaysISO, formatDate, formatRupiah, todayISO } from "@/lib/format";
import { useDemoData } from "@/lib/store";

export default function PackageDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const data = useDemoData();
  const pkg = data.packages.find((p) => p.slug === params.slug && p.status === "PUBLISHED");
  const destination = pkg ? data.destinations.find((d) => d.id === pkg.destinationId) : null;

  const minDate = useMemo(
    () => addDaysISO(todayISO(), data.settings.minAdvanceBookingDays),
    [data.settings.minAdvanceBookingDays],
  );
  const [travelDate, setTravelDate] = useState("");
  const [travelers, setTravelers] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!pkg || !destination || destination.status !== "PUBLISHED") notFound();

  const effectiveTravelers = travelers ?? pkg.minTravelers;
  const estimatedTotal = calculateEstimatedTotal(pkg, effectiveTravelers);
  const gallery = [pkg.coverUrl, ...pkg.galleryUrls].slice(0, 4);

  const handleBook = () => {
    if (!travelDate) {
      setFormError("Choose a travel date to continue.");
      return;
    }
    if (travelDate < minDate) {
      setFormError("Travel date is earlier than our minimum advance booking window.");
      return;
    }
    if (effectiveTravelers < pkg.minTravelers || effectiveTravelers > pkg.maxTravelers) {
      setFormError(`This trip accepts ${pkg.minTravelers}–${pkg.maxTravelers} travelers.`);
      return;
    }
    setFormError(null);
    const query = new URLSearchParams({
      package: pkg.slug,
      destination: destination.slug,
      date: travelDate,
      travelers: String(effectiveTravelers),
    });
    router.push(`/booking?${query.toString()}`);
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <section className="mx-auto w-full max-w-[1200px] px-5 pt-32 pb-8 sm:px-6 lg:pt-36">
        <Link href="/packages" className="inline-flex items-center gap-1.5 text-sm text-muted-text hover:text-foreground">
          <LuArrowLeft className="size-4" aria-hidden /> All packages
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-text">
          <Link href={`/destinations/${destination.slug}`} className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
            <LuMapPin className="size-4" aria-hidden /> {destination.name}
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <LuClock className="size-4" aria-hidden /> {pkg.durationDays} Days / {pkg.durationNights} Nights
          </span>
          <span className="inline-flex items-center gap-1.5">
            <LuUsers className="size-4" aria-hidden /> {pkg.minTravelers}–{pkg.maxTravelers} travelers
          </span>
        </div>
        <h1 className="mt-3 max-w-3xl font-heading text-[36px] leading-[1.1] font-semibold tracking-[-0.01em] sm:text-[48px]">
          {pkg.name}
        </h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-text">{pkg.shortDescription}</p>
      </section>

      {/* Gallery */}
      <section className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <AppImage
            src={gallery[0]}
            alt={`${pkg.name} — ${destination.name}`}
            className="aspect-[16/10] w-full rounded-2xl sm:col-span-3"
            loading="eager"
            fetchPriority="high"
          />
          <div className="grid grid-cols-3 gap-3 sm:col-span-1 sm:grid-cols-1">
            {gallery.slice(1, 4).map((url, index) => (
              <AppImage
                key={`${url}-${index}`}
                src={url}
                alt={`${pkg.name} view ${index + 2}`}
                className="aspect-square w-full rounded-2xl sm:aspect-auto sm:h-full"
              />
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-12 px-5 pt-14 sm:px-6 lg:grid-cols-12">
        {/* Main column */}
        <div className="lg:col-span-8">
          <Reveal>
            <h2 className="font-heading text-[28px] font-semibold">Overview</h2>
            <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-muted-text">
              {pkg.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {pkg.itinerary.length > 0 ? (
            <section className="mt-14">
              <Reveal>
                <h2 className="font-heading text-[28px] font-semibold">Itinerary</h2>
              </Reveal>
              <ol className="mt-6 space-y-0">
                {pkg.itinerary.map((day, index) => (
                  <Reveal key={day.id} delay={Math.min(index, 5) * 0.04}>
                    <li className="grid grid-cols-[64px_1fr] gap-4 border-t border-outline py-5 first:border-t-0">
                      <div>
                        <p className="text-xs font-semibold tracking-wide text-muted-text uppercase">Day</p>
                        <p className="font-heading text-3xl font-semibold text-primary">{day.dayNumber}</p>
                      </div>
                      <div>
                        <p className="font-heading text-xl font-semibold">{day.title}</p>
                        <p className="mt-1.5 text-[15px] leading-relaxed text-muted-text">{day.description}</p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2">
            <Reveal>
              <h2 className="font-heading text-[24px] font-semibold">Included</h2>
              <ul className="mt-4 space-y-2.5">
                {pkg.includedServices.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[15px] text-foreground">
                    <LuCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="font-heading text-[24px] font-semibold">Not included</h2>
              <ul className="mt-4 space-y-2.5">
                {pkg.excludedServices.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[15px] text-muted-text">
                    <LuX className="mt-0.5 size-4 shrink-0 text-muted-text" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>

          {pkg.importantInformation ? (
            <section className="mt-12 rounded-2xl border border-outline bg-white p-6">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold">
                <LuInfo className="size-5 text-primary" aria-hidden /> Important information
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-text">{pkg.importantInformation}</p>
            </section>
          ) : null}
        </div>

        {/* Booking summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-outline bg-white p-6">
            <p className="text-sm text-muted-text">From</p>
            <p className="mt-1 font-heading text-3xl font-semibold">{formatRupiah(pkg.pricePerPerson)}</p>
            <p className="text-sm text-muted-text">
              {pkg.pricePerPerson == null ? "Confirmed by our booking team" : "per person"}
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <Label htmlFor="summary-date" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
                  <LuCalendarDays className="size-3.5" aria-hidden /> Travel date
                </Label>
                <input
                  id="summary-date"
                  type="date"
                  min={minDate}
                  value={travelDate}
                  onChange={(event) => setTravelDate(event.target.value)}
                  className="h-12 w-full rounded-lg border border-input bg-white px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                />
              </div>
              <div>
                <Label htmlFor="summary-travelers" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
                  <LuUsers className="size-3.5" aria-hidden /> Travelers
                </Label>
                <input
                  id="summary-travelers"
                  type="number"
                  min={pkg.minTravelers}
                  max={pkg.maxTravelers}
                  value={effectiveTravelers}
                  onChange={(event) => setTravelers(Number.parseInt(event.target.value, 10) || 1)}
                  className="h-12 w-full rounded-lg border border-input bg-white px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                />
                <p className="mt-1.5 text-xs text-muted-text">
                  {pkg.minTravelers}–{pkg.maxTravelers} travelers per booking
                </p>
              </div>

              <dl className="space-y-2 border-t border-outline pt-4 text-[15px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-text">Travel date</dt>
                  <dd className="font-medium">{travelDate ? formatDate(travelDate) : "Not selected"}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-text">Travelers</dt>
                  <dd className="font-medium">{effectiveTravelers}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-outline pt-3">
                  <dt className="font-semibold">Estimated total</dt>
                  <dd className="font-semibold text-primary">
                    {estimatedTotal == null ? "Contact for pricing" : formatRupiah(estimatedTotal)}
                  </dd>
                </div>
              </dl>

              {formError ? (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {formError}
                </p>
              ) : null}

              <Button className="h-12 w-full rounded-full text-[15px] font-semibold" onClick={handleBook}>
                Book This Trip <LuArrowRight className="size-4" aria-hidden />
              </Button>
              <p className="text-xs leading-relaxed text-muted-text">
                Sending a booking request does not confirm a reservation or take payment.
                A coordinator verifies availability first.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
