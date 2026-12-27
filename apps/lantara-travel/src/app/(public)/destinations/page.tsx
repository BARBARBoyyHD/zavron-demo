"use client";

import { useMemo, useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";
import { DestinationCard } from "@/components/shared/destination-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageIntro } from "@/components/shared/page-intro";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemoData } from "@/lib/store";

export default function DestinationsPage() {
  const data = useDemoData();
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");

  const published = useMemo(
    () => data.destinations.filter((d) => d.status === "PUBLISHED"),
    [data.destinations],
  );
  const regions = useMemo(
    () => Array.from(new Set(published.map((d) => d.region))).sort(),
    [published],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return published.filter((destination) => {
      const matchesQuery =
        !needle ||
        destination.name.toLowerCase().includes(needle) ||
        destination.region.toLowerCase().includes(needle) ||
        destination.shortDescription.toLowerCase().includes(needle);
      const matchesRegion = region === "all" || destination.region === region;
      return matchesQuery && matchesRegion;
    });
  }, [published, query, region]);

  const hasFilters = query.trim() !== "" || region !== "all";

  return (
    <div className="pb-20">
      <PageIntro
        title="Explore Destinations"
        description="Browse our curated regions across Indonesia, each paired with local guides and seasonal itineraries."
      />

      <section className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-outline bg-white p-4 sm:flex-row sm:items-end sm:p-5">
          <div className="flex-1">
            <Label htmlFor="destination-search" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Search destinations
            </Label>
            <div className="relative">
              <LuSearch
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-text"
                aria-hidden
              />
              <Input
                id="destination-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, region or description"
                className="h-12 bg-white pl-9 text-[15px]"
              />
            </div>
          </div>
          <div className="sm:w-64">
            <Label htmlFor="destination-region" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Region
            </Label>
            <select
              id="destination-region"
              value={region}
              onChange={(event) => setRegion(event.target.value)}
              className="h-12 w-full rounded-lg border border-input bg-white px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
            >
              <option value="all">All Regions ({published.length})</option>
              {regions.map((item) => (
                <option key={item} value={item}>
                  {item} ({published.filter((d) => d.region === item).length})
                </option>
              ))}
            </select>
          </div>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-full px-5"
              onClick={() => {
                setQuery("");
                setRegion("all");
              }}
            >
              <LuX className="size-4" aria-hidden /> Clear filters
            </Button>
          ) : null}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-10 sm:px-6">
        <p className="mb-6 text-sm text-muted-text" aria-live="polite">
          Showing {filtered.length} of {published.length} destinations
        </p>
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((destination, index) => (
              <Reveal key={destination.id} delay={Math.min(index, 5) * 0.04}>
                <DestinationCard destination={destination} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<LuSearch className="size-5" aria-hidden />}
            title="No destinations match your filters"
            description="Try a different search term or clear the region filter."
            action={
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  setQuery("");
                  setRegion("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
