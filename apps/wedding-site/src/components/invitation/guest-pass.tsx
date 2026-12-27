import { FloralCorner } from "@/components/floral/floral-corner";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { QrButton } from "./qr-button";
import { SectionPhoto } from "./section-photo";
import type { IntimateEvent } from "@/lib/intimate/types";

type GuestPassProps = {
  displayName: string;
  familyName: string;
  capacity: number;
  qrDataUrl: string;
  event: IntimateEvent;
  dateLabel: string;
  timeLabel: string;
  /** Optional caption under the QR inside the popup — used on the shareable preview page. */
  note?: string;
  /** Fixed "Buka QR" pill at the bottom-left so the QR is one tap away while scrolling. */
  floatingQr?: boolean;
};

function mapsHref(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * First block after the cover: the "Kepada Yth." greeting card with the "Buka QR"
 * button (QR opens in a popup), then event details, then the section photo.
 * Floral clusters sit in the section background behind the cards — never on top.
 */
export function GuestPass({
  displayName,
  familyName,
  capacity,
  qrDataUrl,
  event,
  dateLabel,
  timeLabel,
  note,
  floatingQr = true,
}: GuestPassProps) {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-6 pb-12 pt-6">
      <FloralCorner corner="bl" className="pointer-events-none absolute -bottom-2 -left-2 h-24 w-24 opacity-95" />

      <Reveal className="relative z-10">
        <div className="rounded-[26px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-6 pb-7 pt-9 text-center">
          <p className="inv-kicker">Kepada Yth.</p>
          <h2 className="mt-3 font-serif text-[26px] font-medium italic leading-snug text-[color:var(--inv-ink)]">
            {displayName}
          </h2>
          {familyName !== displayName ? (
            <p className="mt-1 text-[12px] text-[color:var(--inv-ink-soft)]">Grup: {familyName}</p>
          ) : null}

          <div aria-hidden className="mx-auto my-5 h-px w-14 bg-[color:var(--inv-line)]" />

          <p className="inline-flex items-center rounded-full border border-[color:var(--inv-line)] bg-[color:var(--inv-bg)] px-4 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[color:var(--inv-ink)]">
            Berlaku untuk maks. {capacity} orang
          </p>

          <div className="mt-5">
            <QrButton
              displayName={displayName}
              capacity={capacity}
              qrDataUrl={qrDataUrl}
              note={note}
              variant="card"
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[color:var(--inv-ink-soft)]">
            Tekan <span className="font-semibold text-[color:var(--inv-ink)]">Buka QR</span> untuk
            menunjukkan QR kepada panitia saat tiba.
          </p>
        </div>
      </Reveal>

      <Reveal className="relative z-10 mt-5" delay={0.05}>
        <div className="rounded-[26px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-6 py-6 text-center">
          <p className="inv-kicker">Detail Acara</p>
          <p className="mt-2 font-serif text-[22px] italic leading-snug text-[color:var(--inv-ink)]">
            {event.name}
          </p>
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[color:var(--inv-ink-soft)]">
            {dateLabel} · {timeLabel}
          </p>

          <div aria-hidden className="mx-auto my-4 h-px w-14 bg-[color:var(--inv-line)]" />

          <p className="font-serif text-[19px] font-medium leading-snug text-[color:var(--inv-ink)]">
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
        </div>
      </Reveal>

      <Reveal className="relative z-10 mt-5" delay={0.08}>
        <SectionPhoto photo={SECTION_PHOTOS.guest} aspect="aspect-[16/10]" />
      </Reveal>

      {floatingQr ? (
        <QrButton
          displayName={displayName}
          capacity={capacity}
          qrDataUrl={qrDataUrl}
          note={note}
          variant="floating"
        />
      ) : null}
    </section>
  );
}
