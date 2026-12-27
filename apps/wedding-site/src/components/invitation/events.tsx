import { FloralCorner } from "@/components/floral/floral-corner";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { SectionHeading } from "./section-heading";
import { SectionPhoto } from "./section-photo";
import type { InvitationEvent } from "@/data/invitation";

type EventsProps = {
  events: readonly InvitationEvent[];
};

function mapsHref(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function EventCard({ event }: { event: InvitationEvent }) {
  return (
    <article className="rounded-[26px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-6 pb-6 pt-7 text-center">
      <p className="inv-kicker">{event.title}</p>
      <p className="mt-2.5 font-serif text-[29px] italic leading-tight text-[color:var(--inv-ink)]">
        {event.day}, {event.date}
      </p>
      <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[color:var(--inv-ink-soft)]">
        {event.time}
      </p>

      <div aria-hidden className="mx-auto my-4 h-px w-14 bg-[color:var(--inv-line)]" />

      <p className="font-serif text-[20px] font-medium leading-snug text-[color:var(--inv-ink)]">
        {event.venue}
      </p>
      <p className="mt-1 text-[13px] leading-relaxed text-[color:var(--inv-ink-soft)]">
        {event.address}
      </p>

      <a
        href={mapsHref(event.mapsQuery)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-full border border-[color:var(--inv-accent)] px-6 text-[10px] font-medium uppercase tracking-[0.24em] text-[color:var(--inv-accent)] transition-colors hover:bg-[color:var(--inv-accent)] hover:text-[color:var(--inv-on-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--inv-accent)]"
      >
        Buka Peta
        <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M3 9 9 3M4 3h5v5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </article>
  );
}

export function Events({ events }: EventsProps) {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-6 pb-14">
      <FloralCorner corner="br" className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-24 opacity-95" />

      <Reveal className="relative z-10">
        <SectionHeading kicker="Insya Allah akan dilaksanakan pada" title="Rangkaian Acara" />
      </Reveal>

      <Reveal className="relative z-10 mt-6" delay={0.04}>
        <SectionPhoto photo={SECTION_PHOTOS.events} />
      </Reveal>

      <Reveal className="relative z-10 mt-6 space-y-4" delay={0.06}>
        {events.map((event) => (
          <EventCard key={event.title} event={event} />
        ))}
      </Reveal>
    </section>
  );
}
