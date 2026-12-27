"use client";

import Link from "next/link";
import { useState } from "react";
import { FloralDefs } from "@/components/floral/floral-defs";
import { Closing } from "./closing";
import { Countdown } from "./countdown";
import { Couple } from "./couple";
import { Cover } from "./cover";
import { BackgroundMusic } from "./background-music";
import { Events } from "./events";
import { LoadingScreen } from "./loading-screen";
import { GuestPass } from "./guest-pass";
import { Opening } from "./opening";
import { Prewedding } from "./prewedding";
import type { Invitation } from "@/data/invitation";
import { HERO_COVER } from "@/data/hero";
import type { InvitationTheme, InvitationThemeId } from "@/lib/invitation-themes";
import type { IntimateEvent } from "@/lib/intimate/types";

export type PreviewGuest = {
  displayName: string;
  familyName: string;
  capacity: number;
  event: IntimateEvent;
  dateLabel: string;
  timeLabel: string;
};

type FullPreviewProps = {
  invitation: Invitation;
  guest: PreviewGuest;
  qrDataUrl: string;
  themes: readonly InvitationTheme[];
};

/**
 * Full-length shareable preview: same sections as the private guest page, no phone
 * frame or inner scroll, theme picker always available at the top.
 */
export function FullPreview({ invitation, guest, qrDataUrl, themes }: FullPreviewProps) {
  const [themeId, setThemeId] = useState<InvitationThemeId>("rose");
  const coupleNames = `${invitation.groom.name.split(" ")[0]} & ${invitation.bride.name.split(" ")[0]}`;

  return (
    <div data-inv-theme={themeId} className="min-h-dvh scroll-smooth bg-[#efeae5] pb-16">
      <FloralDefs />
      <LoadingScreen names={coupleNames} />
      <BackgroundMusic />

      <header className="sticky top-0 z-50 border-b border-[#ddd5c9] bg-[#f8f5ef]">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-stretch gap-2 px-4 py-2.5">
          <div className="flex w-full items-center gap-2">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.14em] text-[#6f665b] underline-offset-4 hover:text-[#2a2520] hover:underline"
            >
              <span aria-hidden>←</span> Beranda
            </Link>
            <p className="min-w-0 flex-1 truncate text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a7f70]">
              Full preview · Teh Fira
            </p>
            <span aria-hidden className="w-[62px] shrink-0" />
          </div>
          <div
            role="group"
            aria-label="Pilih tema undangan"
            className="inv-screen -mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-0.5 sm:justify-center"
          >
            {themes.map((theme) => {
              const active = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setThemeId(theme.id)}
                  className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium tracking-[0.02em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2520] ${
                    active ? "bg-[#2a2520] text-[#f6f1e8]" : "text-[#5f564b] hover:bg-white"
                  }`}
                >
                  <span aria-hidden data-inv-theme={theme.id} className="chip-dot" />
                  {theme.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="sm:px-6 sm:pt-10">
        <div className="relative mx-auto w-full max-w-[430px] overflow-hidden bg-[color:var(--inv-bg)] sm:rounded-[36px] sm:shadow-[0_36px_70px_-30px_rgba(46,28,16,0.45)]">
          <Cover
            invitation={invitation}
            heroImage={HERO_COVER.src}
            heroAlt={HERO_COVER.alt}
            heroPosition={HERO_COVER.position}
          />
          <div id="inv-content">
            <GuestPass
              displayName={guest.displayName}
              familyName={guest.familyName}
              capacity={guest.capacity}
              qrDataUrl={qrDataUrl}
              event={guest.event}
              dateLabel={guest.dateLabel}
              timeLabel={guest.timeLabel}
              note="Contoh tampilan — setiap tamu menerima QR dan tautan undangan sendiri."
            />
            <Opening />
            <Couple groom={invitation.groom} bride={invitation.bride} />
            <Prewedding />
            <Events events={invitation.events} />
            <Countdown target={invitation.startsAt} />
            <Closing text={invitation.closing} names={coupleNames} />
          </div>
        </div>
      </main>
    </div>
  );
}
