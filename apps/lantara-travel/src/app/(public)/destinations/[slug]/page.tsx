"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { LuArrowLeft, LuArrowRight, LuMapPin } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { EmptyState } from "@/components/shared/empty-state";
import { PackageCard } from "@/components/shared/package-card";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { useDemoData } from "@/lib/store";

export default function DestinationDetailPage() {
  const params = useParams<{ slug: string }>();
  const data = useDemoData();
  const destination = data.destinations.find(
    (d) => d.slug === params.slug && d.status === "PUBLISHED",
  );
  if (!destination) notFound();

  const packages = data.packages.filter(
    (p) => p.destinationId === destination.id && p.status === "PUBLISHED",
  );
  const gallery = [destination.coverUrl, ...destination.galleryUrls].slice(0, 4);

  return (
    <div className="pb-20">
      {/* Hero */}
      <section className="relative flex min-h-[62vh] items-end overflow-hidden bg-forest">
        <AppImage
          src={destination.coverUrl}
          alt={`${destination.name} — ${destination.shortDescription}`}
          className="absolute inset-0"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/35 to-forest/25" aria-hidden />
        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-32 pb-12 text-white sm:px-6">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white"
          >
            <LuArrowLeft className="size-4" aria-hidden /> All destinations
          </Link>
          <p className="mt-6 inline-flex items-center gap-1.5 text-sm text-white/85">
            <LuMapPin className="size-4" aria-hidden /> {destination.region}
          </p>
          <h1 className="mt-2 font-heading text-[42px] leading-tight font-semibold tracking-[-0.01em] sm:text-[56px]">
            {destination.name}
          </h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-white/85">
            {destination.shortDescription}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-full bg-white px-7 text-[15px] font-semibold text-primary hover:bg-white/90">
              <Link href={`/booking?destination=${destination.slug}`}>
                Book Now <LuArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            {packages.length > 0 ? (
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-full border-white/40 bg-transparent px-7 text-[15px] font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="#packages">View packages</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
        {/* Description + gallery */}
        <section className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h2 className="font-heading text-[28px] font-semibold sm:text-[34px]">
              About {destination.name}
            </h2>
            <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-muted-text">
              {destination.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            {destination.highlights.length > 0 ? (
              <>
                <h3 className="mt-9 font-heading text-xl font-semibold">Highlights</h3>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {destination.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2.5 text-[15px] text-foreground">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </Reveal>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <div className="grid grid-cols-2 gap-3">
              {gallery.map((url, index) => (
                <AppImage
                  key={`${url}-${index}`}
                  src={url}
                  alt={`${destination.name} view ${index + 1}`}
                  className={
                    index === 0
                      ? "col-span-2 aspect-[16/10] rounded-2xl"
                      : "aspect-square rounded-2xl"
                  }
                />
              ))}
            </div>
          </Reveal>
        </section>

        {/* Places to visit */}
        {destination.placesToVisit.length > 0 ? (
          <section className="border-t border-outline py-16">
            <Reveal>
              <h2 className="font-heading text-[28px] font-semibold sm:text-[34px]">Places to Visit</h2>
            </Reveal>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {destination.placesToVisit.map((place, index) => (
                <Reveal key={place.name} delay={index * 0.05}>
                  <article className="h-full rounded-2xl border border-outline bg-white p-5">
                    <p className="font-heading text-lg leading-snug font-semibold">{place.name}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-text">
                      {place.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}

        {/* Packages */}
        <section id="packages" className="scroll-mt-24 border-t border-outline py-16">
          <Reveal>
            <h2 className="font-heading text-[28px] font-semibold sm:text-[34px]">
              Available Travel Packages
            </h2>
            <p className="mt-3 text-[16px] text-muted-text">
              Sample itineraries for {destination.name}. Every request is confirmed by a coordinator.
            </p>
          </Reveal>
          {packages.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, index) => (
                <Reveal key={pkg.id} delay={index * 0.05}>
                  <PackageCard pkg={pkg} destinationName={destination.name} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-8"
              icon={<LuMapPin className="size-5" aria-hidden />}
              title="No packages published yet"
              description={`Send a trip request for ${destination.name} and our coordinator will suggest an itinerary.`}
              action={
                <Button asChild className="rounded-full px-6">
                  <Link href={`/booking?destination=${destination.slug}`}>Request a trip</Link>
                </Button>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
