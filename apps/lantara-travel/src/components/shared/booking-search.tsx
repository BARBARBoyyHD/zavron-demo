"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LuArrowRight, LuCalendarDays, LuMapPin, LuUsers } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { todayISO } from "@/lib/format";
import type { Destination } from "@/lib/types";

const fieldClass =
  "h-12 w-full rounded-lg border border-outline bg-white px-3 text-[15px] text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25";

/** Hero booking search panel — carries destination/date/travelers into /booking. */
export function BookingSearch({
  destinations,
  defaultDestinationId,
}: {
  destinations: Destination[];
  defaultDestinationId?: string;
}) {
  const router = useRouter();
  const today = todayISO();
  const initialDestination =
    defaultDestinationId && destinations.some((d) => d.id === defaultDestinationId)
      ? defaultDestinationId
      : destinations[0]?.id ?? "";
  const [destinationId, setDestinationId] = useState(initialDestination);
  const [travelDate, setTravelDate] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const destination = destinations.find((d) => d.id === destinationId);
    if (!destination) {
      setError("Choose a destination to continue.");
      return;
    }
    if (travelDate && travelDate < today) {
      setError("Travel date cannot be in the past.");
      return;
    }
    const count = Number.parseInt(travelers, 10);
    if (!Number.isInteger(count) || count < 1) {
      setError("Travelers must be at least 1.");
      return;
    }
    setError(null);
    const params = new URLSearchParams({ destination: destination.slug, travelers: String(count) });
    if (travelDate) params.set("date", travelDate);
    router.push(`/booking?${params.toString()}`);
  };

  return (
    <form
      id="booking-panel"
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-[940px] rounded-2xl border border-outline bg-white/95 p-5 text-left shadow-[0_18px_50px_-30px_rgba(20,37,34,0.55)] md:p-6"
    >
      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
        <div className="md:col-span-4">
          <Label htmlFor="hero-destination" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
            <LuMapPin className="size-3.5" aria-hidden /> Destination
          </Label>
          <select
            id="hero-destination"
            value={destinationId}
            onChange={(event) => setDestinationId(event.target.value)}
            className={fieldClass}
          >
            {destinations.map((destination) => (
              <option key={destination.id} value={destination.id}>
                {destination.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <Label htmlFor="hero-date" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
            <LuCalendarDays className="size-3.5" aria-hidden /> Travel Date
          </Label>
          <input
            id="hero-date"
            type="date"
            min={today}
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
            className={fieldClass}
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="hero-travelers" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-muted-text">
            <LuUsers className="size-3.5" aria-hidden /> Travelers
          </Label>
          <select
            id="hero-travelers"
            value={travelers}
            onChange={(event) => setTravelers(event.target.value)}
            className={fieldClass}
          >
            {[1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "Traveler" : "Travelers"}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <Button
            type="submit"
            className="h-12 w-full rounded-full text-[15px] font-semibold text-primary-foreground"
          >
            Book Now
            <LuArrowRight className="size-4" aria-hidden />
          </Button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
