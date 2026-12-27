"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { FloralCorner } from "@/components/floral/floral-corner";
import type { Invitation } from "@/data/invitation";

type CoverProps = {
  invitation: Invitation;
  /** Full-bleed landscape hero photo. */
  heroImage: string;
  heroAlt?: string;
  /** CSS object-position — keeps the couple in frame on narrow portrait crops. */
  heroPosition?: string;
};

function firstName(fullName: string): string {
  return fullName.split(" ")[0];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Cover({ invitation, heroImage, heroAlt = "", heroPosition = "50% 45%" }: CoverProps) {
  const reduceMotion = useReducedMotion();
  const stagger = reduceMotion ? 0 : 0.13;
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: reduceMotion ? 0 : 0.12 } },
  };
  const item = {
    hidden: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 26 },
    show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
  };

  return (
    <section className="relative flex h-[780px] flex-col items-center justify-center overflow-hidden bg-[#161210] px-7 text-center max-sm:h-dvh max-sm:min-h-[640px]">
      <motion.div
        className="absolute inset-0"
        initial={reduceMotion ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.6, ease: EASE }}
      >
        <Image
          src={heroImage}
          alt={heroAlt}
          fill
          priority
          sizes="(max-width: 480px) 100vw, 430px"
          className="object-cover"
          style={{ objectPosition: heroPosition }}
        />
      </motion.div>

      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,12,9,0.52)_0%,rgba(16,12,9,0.22)_32%,rgba(16,12,9,0.24)_58%,rgba(16,12,9,0.8)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(95%_65%_at_50%_44%,transparent_42%,rgba(16,12,9,0.35)_100%)]"
      />

      <FloralCorner corner="tl" className="pointer-events-none absolute left-3 top-3 z-[5] h-24 w-24 opacity-95" />
      <FloralCorner
        corner="tl"
        className="pointer-events-none absolute right-3 top-3 z-[5] h-24 w-24 -scale-x-100 opacity-95"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full flex-col items-center"
      >
        <motion.p
          variants={item}
          className="font-sans text-[11px] font-medium uppercase tracking-[0.34em] text-white/80"
        >
          The Wedding Of
        </motion.p>

        <motion.div variants={item} className="mt-7 flex flex-col items-center">
          <h1 className="font-script text-[68px] leading-[0.95] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
            {firstName(invitation.groom.name)}
          </h1>
          <span className="my-1 font-serif text-[36px] italic leading-none text-white/85">&amp;</span>
          <h1 className="font-script text-[68px] leading-[0.95] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
            {firstName(invitation.bride.name)}
          </h1>
        </motion.div>

        <motion.span variants={item} aria-hidden className="mt-7 h-px w-16 bg-white/60" />
        <motion.p variants={item} className="mt-5 font-serif text-[22px] italic text-white/95">
          {invitation.coverDate}
        </motion.p>

        <motion.a
          variants={item}
          href="#inv-content"
          className="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-[#f6efe2] px-7 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-[#2a2018] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.65)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Buka Undangan
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path
              d="M2 4.5 6 8.5l4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.a>
      </motion.div>
    </section>
  );
}
