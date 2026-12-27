"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo } from "react";
import { LuSearch, LuX } from "react-icons/lu";
import { EmptyState } from "@/components/shared/empty-state";
import { PackageCard } from "@/components/shared/package-card";
import { PageIntro } from "@/components/shared/page-intro";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoData } from "@/lib/store";
import type { TravelPackage } from "@/lib/types";

const selectClass =
  "h-12 w-full rounded-lg border border-input bg-white px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20";

function matchesDuration(pkg: TravelPackage, duration: string): boolean {
  if (duration === "short") return pkg.durationDays <= 3;
  if (duration === "medium") return pkg.durationDays >= 4 && pkg.durationDays <= 5;
  if (duration === "long") return pkg.durationDays >= 6;
  return true;
}

function PackagesListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const data = useDemoData();

  const q = searchParams.get("q") ?? "";
  const destination = searchParams.get("destination") ?? "all";
  const duration = searchParams.get("duration") ?? "all";
  const sort = searchParams.get("sort") ?? "featured";

  const setParam = useCallback(
    (key: string, value: string, fallback: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === fallback || value === "") params.delete(key);
      else params.set(key, value);
      const queryString = params.toString();
      router.replace(queryString ? `/packages?${queryString}` : "/packages", { scroll: false });
    },
    [router, searchParams],
  );

  const publishedDestinations = useMemo(
    () => data.destinations.filter((d) => d.status === "PUBLISHED"),
    [data.destinations],
  );
  const destinationName = useMemo(
    () => new Map(data.destinations.map((d) => [d.id, d.name])),
    [data.destinations],
  );
  const destinationBySlug = useMemo(
    () => new Map(publishedDestinations.map((d) => [d.slug, d])),
    [publishedDestinations],
  );

  const packages = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const selectedDestination = destinationBySlug.get(destination);
    const list = data.packages.filter((pkg) => {
      if (pkg.status !== "PUBLISHED") return false;
      if (selectedDestination && pkg.destinationId !== selectedDestination.id) return false;
      if (!matchesDuration(pkg, duration)) return false;
      if (needle) {
        const haystack = `${pkg.name} ${pkg.shortDescription} ${destinationName.get(pkg.destinationId) ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
    const byPrice = (a: TravelPackage, b: TravelPackage) => {
      if (a.pricePerPerson == null && b.pricePerPerson == null) return 0;
      if (a.pricePerPerson == null) return 1;
      if (b.pricePerPerson == null) return -1;
      return a.pricePerPerson - b.pricePerPerson;
    };
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort(byPrice);
    else if (sort === "price-desc") sorted.sort((a, b) => byPrice(b, a));
    else sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name));
    return sorted;
  }, [data.packages, destination, destinationBySlug, destinationName, duration, q, sort]);

  const hasFilters = q !== "" || destination !== "all" || duration !== "all" || sort !== "featured";
  const clearFilters = () => router.replace("/packages", { scroll: false });

  return (
    <div className="pb-20">
      <PageIntro
        title="Travel Packages"
        description="Sample itineraries across Indonesia, designed around regional seasons, local guides and unhurried pacing."
      />

      <section className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-outline bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <Label htmlFor="package-search" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Search packages
            </Label>
            <div className="relative">
              <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text" aria-hidden />
              <Input
                id="package-search"
                value={q}
                onChange={(event) => setParam("q", event.target.value, "")}
                placeholder="Search by name or destination"
                className="h-12 bg-white pl-9 text-[15px]"
              />
            </div>
          </div>
          <div className="lg:col-span-3">
            <Label htmlFor="package-destination" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Destination
            </Label>
            <select
              id="package-destination"
              value={destinationBySlug.has(destination) ? destination : "all"}
              onChange={(event) => setParam("destination", event.target.value, "all")}
              className={selectClass}
            >
              <option value="all">All destinations</option>
              {publishedDestinations.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <Label htmlFor="package-duration" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Duration
            </Label>
            <select
              id="package-duration"
              value={duration}
              onChange={(event) => setParam("duration", event.target.value, "all")}
              className={selectClass}
            >
              <option value="all">Any length</option>
              <option value="short">Up to 3 days</option>
              <option value="medium">4–5 days</option>
              <option value="long">6+ days</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <Label htmlFor="package-sort" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Sort by
            </Label>
            <select
              id="package-sort"
              value={sort}
              onChange={(event) => setParam("sort", event.target.value, "featured")}
              className={selectClass}
            >
              <option value="featured">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
          <div className="lg:col-span-1">
            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                className="h-12 w-full rounded-full px-4"
                onClick={clearFilters}
                aria-label="Clear filters"
              >
                <LuX className="size-4" aria-hidden />
                <span className="lg:hidden">Clear</span>
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-10 sm:px-6">
        <p className="mb-6 text-sm text-muted-text" aria-live="polite">
          Showing {packages.length} {packages.length === 1 ? "package" : "packages"}
        </p>
        {packages.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, index) => (
              <Reveal key={pkg.id} delay={Math.min(index, 5) * 0.04}>
                <PackageCard
                  pkg={pkg}
                  destinationName={destinationName.get(pkg.destinationId) ?? "Indonesia"}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<LuSearch className="size-5" aria-hidden />}
            title="No packages match your filters"
            description="Try another destination or clear your filters."
            action={
              <Button variant="outline" className="rounded-full" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <PackagesListing />
    </Suspense>
  );
}
