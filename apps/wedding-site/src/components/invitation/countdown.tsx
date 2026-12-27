"use client";

import { useEffect, useState } from "react";
import { FloralCorner } from "@/components/floral/floral-corner";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { SectionHeading } from "./section-heading";
import { SectionPhoto } from "./section-photo";

type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function diffParts(targetMs: number): CountdownParts | "past" {
  const remaining = targetMs - Date.now();
  if (remaining <= 0) return "past";
  const totalSeconds = Math.floor(remaining / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

type CountdownProps = {
  target: string;
};

export function Countdown({ target }: CountdownProps) {
  const [state, setState] = useState<CountdownParts | "past" | null>(null);

  useEffect(() => {
    const targetMs = new Date(target).getTime();
    const update = () => setState(diffParts(targetMs));
    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [target]);

  const tiles =
    state && state !== "past"
      ? [
          { label: "Hari", value: state.days.toString() },
          { label: "Jam", value: pad(state.hours) },
          { label: "Menit", value: pad(state.minutes) },
          { label: "Detik", value: pad(state.seconds) },
        ]
      : [
          { label: "Hari", value: "--" },
          { label: "Jam", value: "--" },
          { label: "Menit", value: "--" },
          { label: "Detik", value: "--" },
        ];

  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-6 pb-10">
      <FloralCorner corner="br" className="pointer-events-none absolute -bottom-2 -right-2 h-20 w-20 opacity-95" />
      <Reveal className="relative z-10">
        <SectionHeading kicker="Menuju hari bahagia" title="Hitung Mundur" />
      </Reveal>

      <Reveal className="relative z-10 mt-6" delay={0.04}>
        <SectionPhoto photo={SECTION_PHOTOS.countdown} aspect="aspect-[16/10]" />
      </Reveal>

      <Reveal className="relative z-10" delay={0.06}>
        {state === "past" ? (
          <p className="mt-6 text-center font-serif text-[22px] italic text-[color:var(--inv-ink)]">
            Hari bahagia telah tiba.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-4 gap-2">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className="rounded-2xl border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-1 pb-3 pt-4 text-center"
              >
                <p className="font-serif text-[32px] font-medium leading-none tabular-nums text-[color:var(--inv-ink)]">
                  {tile.value}
                </p>
                <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.24em] text-[color:var(--inv-ink-soft)]">
                  {tile.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
