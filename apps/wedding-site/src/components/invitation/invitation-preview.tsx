"use client";

import { useState } from "react";
import { FloralDefs } from "@/components/floral/floral-defs";
import { Closing } from "./closing";
import { Countdown } from "./countdown";
import { Couple } from "./couple";
import { Cover } from "./cover";
import { Events } from "./events";
import { Opening } from "./opening";
import { Prewedding } from "./prewedding";
import type { Invitation } from "@/data/invitation";
import { HERO_COVER } from "@/data/hero";
import type { InvitationTheme, InvitationThemeId } from "@/lib/invitation-themes";

type InvitationPreviewProps = {
  invitation: Invitation;
  themes: readonly InvitationTheme[];
};

function firstName(fullName: string): string {
  return fullName.split(" ")[0];
}

export function InvitationPreview({ invitation, themes }: InvitationPreviewProps) {
  const [themeId, setThemeId] = useState<InvitationThemeId>(themes[0].id);
  const coupleNames = `${firstName(invitation.groom.name)} & ${firstName(invitation.bride.name)}`;

  return (
    <div className="flex w-full flex-col items-center gap-7">
      <div
        role="group"
        aria-label="Pilih tema undangan"
        className="inv-screen flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#dcd4c8] bg-[#f8f5ef] p-1.5 sm:flex-wrap sm:justify-center sm:gap-1.5"
      >
        {themes.map((theme) => {
          const active = theme.id === themeId;
          return (
            <button
              key={theme.id}
              type="button"
              aria-pressed={active}
              onClick={() => setThemeId(theme.id)}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-medium tracking-[0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2520] ${
                active
                  ? "bg-[#2a2520] text-[#f6f1e8]"
                  : "text-[#5f564b] hover:bg-white"
              }`}
            >
              <span aria-hidden data-inv-theme={theme.id} className="chip-dot" />
              {theme.label}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-[390px]">
        <div className="rounded-[46px] bg-[#1d1814] p-2.5 shadow-[0_36px_70px_-30px_rgba(46,28,16,0.55)] max-sm:rounded-[36px] max-sm:p-2">
          <div
            data-inv-theme={themeId}
            className="inv-screen relative h-[780px] overflow-y-auto overflow-x-hidden scroll-smooth rounded-[36px] bg-[color:var(--inv-bg)] max-sm:h-auto max-sm:overflow-visible max-sm:rounded-[28px]"
          >
            <FloralDefs />
            <Cover
              invitation={invitation}
              heroImage={HERO_COVER.src}
              heroAlt={HERO_COVER.alt}
              heroPosition={HERO_COVER.position}
            />
            <div id="inv-content">
              <Opening />
              <Couple groom={invitation.groom} bride={invitation.bride} />
              <Prewedding />
              <Events events={invitation.events} />
              <Countdown target={invitation.startsAt} />
              <Closing text={invitation.closing} names={coupleNames} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
