"use client";

import Link from "next/link";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { BookingSearch } from "@/components/shared/booking-search";
import { DestinationCard } from "@/components/shared/destination-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PackageCard } from "@/components/shared/package-card";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { useDemoData } from "@/lib/store";
import type { Destination, TravelPackage } from "@/lib/types";

function pickOrdered<T extends { id: string }>(items: T[], orderedIds: string[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const picked: T[] = [];
  for (const id of orderedIds) {
    const item = byId.get(id);
    if (item) picked.push(item);
  }
  return picked.length > 0 ? picked : items.filter((item) => "isFeatured" in item && item.isFeatured);
}

export default function HomePage() {
  const data = useDemoData();
  const { homepage, destinations, packages } = data;
  const hero = homepage.published.hero;
  const about = homepage.published.about;

  const publishedDestinations = destinations.filter((d) => d.status === "PUBLISHED");
  const publishedPackages = packages.filter((p) => p.status === "PUBLISHED");
  const destinationName = new Map(destinations.map((d) => [d.id, d.name]));

  const featuredDestinations: Destination[] = pickOrdered(
    publishedDestinations,
    homepage.published.featuredDestinationIds,
  ).slice(0, 6);

  const featuredPackages: TravelPackage[] = pickOrdered(
    publishedPackages,
    homepage.published.featuredPackageIds,
  ).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden bg-forest">
        <AppImage
          src={hero.backgroundImageUrl}
          alt="Aerial view of Raja Ampat limestone islands surrounded by turquoise water"
          className="absolute inset-0"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/60 via-forest/35 to-forest/70" aria-hidden />
        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-center gap-8 px-5 pt-32 pb-16 text-center sm:px-6">
          <div className="max-w-3xl">
            <h1 className="font-heading text-[38px] leading-[1.08] font-semibold tracking-[-0.02em] text-white sm:text-[52px] lg:text-[60px]">
              {hero.headline.split("\n").map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-white/85 sm:text-lg">
              {hero.supportingText}
            </p>
          </div>
          {publishedDestinations.length > 0 ? (
            <BookingSearch
              destinations={publishedDestinations}
              defaultDestinationId={publishedDestinations.find((d) => d.slug === "raja-ampat")?.id}
            />
          ) : null}
        </div>
      </section>

      {/* Destinations */}
      <section id="destinations" className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-5 py-20 sm:px-6 lg:py-24">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-[32px] leading-tight font-semibold sm:text-[40px]">
              Explore Destinations
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-text">
              Five distinct regions across the archipelago, from highland tea estates to
              remote marine sanctuaries.
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all destinations <LuArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>

        {featuredDestinations.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDestinations.map((destination, index) => (
              <Reveal key={destination.id} delay={index * 0.05}>
                <DestinationCard destination={destination} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-10"
            icon={<LuArrowUpRight className="size-5" aria-hidden />}
            title="Destinations coming soon"
            description="Published destinations will appear here."
          />
        )}
      </section>

      {/* Featured packages */}
      <section id="packages" className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-5 pb-20 sm:px-6 lg:pb-24">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-heading text-[32px] leading-tight font-semibold sm:text-[40px]">
              Travel Packages
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-muted-text">
              Sample itineraries designed around regional seasons, local guides, and
              unhurried pacing.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all packages <LuArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>

        {featuredPackages.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {featuredPackages.map((pkg, index) => (
              <Reveal key={pkg.id} delay={index * 0.05}>
                <PackageCard
                  pkg={pkg}
                  destinationName={destinationName.get(pkg.destinationId) ?? "Indonesia"}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-10"
            icon={<LuArrowUpRight className="size-5" aria-hidden />}
            title="Packages coming soon"
            description="Published travel packages will appear here."
          />
        )}
      </section>

      {/* About band */}
      <section id="about" className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-5 pb-20 sm:px-6 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <AppImage
              src={about.imageUrl}
              alt={about.heading}
              className="aspect-[4/3] w-full rounded-2xl"
            />
          </Reveal>
          <Reveal className="lg:col-span-7" delay={0.08}>
            <h2 className="font-heading text-[30px] leading-tight font-semibold sm:text-[38px]">
              {about.heading}
            </h2>
            <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-muted-text">
              {about.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            <Button asChild className="mt-7 h-12 rounded-full px-7 text-[15px] font-semibold">
              <Link href={about.ctaHref}>
                {about.ctaLabel}
                <LuArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
