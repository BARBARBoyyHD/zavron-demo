"use client";

import { useEffect, useState } from "react";
import { FloralCorner } from "@/components/floral/floral-corner";
import { FloralDefs } from "@/components/floral/floral-defs";

const MIN_VISIBLE_MS = 700;
const MAX_WAIT_MS = 15000;
const FADE_MS = 700;

type Phase = "loading" | "opening" | "done";

type LoadingScreenProps = {
  /** Couple names, e.g. "Irpan & Syafira". */
  names: string;
};

/**
 * Splash that stays over the invitation until every image (all section photos are
 * rendered eager) and web font has loaded, then reveals the invitation on its own —
 * no extra tap. The first gesture after it opens starts the background music
 * (see BackgroundMusic), e.g. tapping "Buka Undangan" on the cover.
 */
export function LoadingScreen({ names }: LoadingScreenProps) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const done = phase === "done";

  // Lock page scroll while the loader covers the invitation.
  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [done]);

  // Wait for every <img> in the page + document fonts; safety cap so it never hangs.
  useEffect(() => {
    let cancelled = false;
    let settled = false;
    const startedAt = performance.now();

    const finish = () => {
      if (cancelled || settled) return;
      settled = true;
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        setProgress(1);
        setPhase("opening");
        // Let the music start right as the invitation is revealed (works when the
        // browser allows playback; otherwise BackgroundMusic falls back to the
        // first tap/keypress).
        window.dispatchEvent(new Event("inv-open"));
        window.setTimeout(() => setPhase("done"), FADE_MS);
      });
    };

    const tick = () => {
      if (cancelled || settled) return;
      const images = Array.from(document.images).filter(
        (img) => !img.closest("[data-loading-screen]"),
      );
      const total = images.length;
      const loaded = images.filter((img) => img.complete).length;
      setProgress(total === 0 ? 1 : loaded / total);

      const elapsed = performance.now() - startedAt;
      if ((total === 0 || loaded === total) && elapsed >= MIN_VISIBLE_MS) {
        finish();
        return;
      }
      if (elapsed >= MAX_WAIT_MS) {
        finish();
        return;
      }
      window.setTimeout(tick, 140);
    };

    tick();
    return () => {
      cancelled = true;
    };
  }, []);

  if (done) return null;

  const opening = phase === "opening";
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <div
      data-loading-screen=""
      data-loading-open={opening ? "" : undefined}
      aria-hidden={opening}
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] overflow-hidden bg-[color:var(--inv-bg)] text-[color:var(--inv-ink)] transition-opacity duration-700 ease-out ${
        opening ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <FloralDefs />
      <FloralCorner corner="tl" className="pointer-events-none absolute -left-3 -top-3 h-36 w-36" />
      <FloralCorner corner="br" className="pointer-events-none absolute -bottom-3 -right-3 h-36 w-36" />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[color:var(--inv-ink-soft)]">
          Undangan Pernikahan
        </p>
        <h1 className="mt-5 whitespace-nowrap font-script text-[clamp(34px,11vw,48px)] leading-[1.05] text-[color:var(--inv-ink)]">
          {names}
        </h1>
        <div aria-hidden className="mt-6 h-px w-16 bg-[color:var(--inv-line)]" />

        <div className="mt-9 flex w-full max-w-[220px] flex-col items-center gap-3">
          <div
            role="progressbar"
            aria-label="Memuat undangan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-[3px] w-full overflow-hidden rounded-full bg-[color:var(--inv-line)]"
          >
            <div
              className="h-full rounded-full bg-[color:var(--inv-accent)] transition-[width] duration-300 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p
            role="status"
            aria-live="polite"
            className="text-[11px] tracking-[0.04em] text-[color:var(--inv-ink-soft)]"
          >
            {percent >= 100 ? "Menyiapkan undangan…" : `Memuat foto & komponen ${percent}%`}
          </p>
        </div>
      </div>
    </div>
  );
}
