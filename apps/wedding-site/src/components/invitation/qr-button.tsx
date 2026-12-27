"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type QrButtonProps = {
  displayName: string;
  capacity: number;
  qrDataUrl: string;
  note?: string;
  /** "card" = solid button inside the greeting card, "floating" = fixed bottom-left pill. */
  variant?: "card" | "floating";
};

/**
 * "Buka QR" button + modal dialog. The dialog is portalled to <body> because the card
 * button sits inside a motion.div (transformed ancestor), which would otherwise become
 * the containing block for `position: fixed` and break the overlay. The active theme id
 * is copied onto the portal wrapper so the dialog keeps the invitation palette.
 */
export function QrButton({ displayName, capacity, qrDataUrl, note, variant = "card" }: QrButtonProps) {
  const [open, setOpen] = useState(false);
  const [themeId, setThemeId] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function openDialog() {
    const themed = buttonRef.current?.closest("[data-inv-theme]");
    setThemeId(themed?.getAttribute("data-inv-theme") ?? null);
    setOpen(true);
  }

  const triggerClass =
    variant === "floating"
      ? "fixed bottom-5 left-4 z-50 inline-flex h-11 items-center gap-2 rounded-full border border-[#2a2520] bg-[#fbf9f4] px-4 text-[12px] font-semibold text-[#2a2520] shadow-[0_14px_30px_-16px_rgba(0,0,0,0.45)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2520] sm:left-6"
      : "inline-flex h-12 items-center gap-2.5 rounded-full border border-[color:var(--inv-accent)] bg-[color:var(--inv-accent)] px-7 font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--inv-on-accent)] transition-colors hover:bg-[color:var(--inv-panel)] hover:text-[color:var(--inv-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--inv-accent)]";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className={triggerClass}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM11 9v2m0 2v1m2-5h1m-1 3h1v2h-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Buka QR
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              data-inv-theme={themeId ?? undefined}
              className="fixed inset-0 z-[90] flex items-center justify-center p-4"
              onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                aria-hidden
                className="absolute inset-0 bg-black/70"
                onClick={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="qr-dialog-title"
                className="relative z-10 w-full max-w-xs rounded-[28px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-6 pb-6 pt-7 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
              >
                <p className="inv-kicker">Kepada Yth.</p>
                <h2
                  id="qr-dialog-title"
                  className="mt-2 font-serif text-[22px] font-medium italic leading-snug text-[color:var(--inv-ink)]"
                >
                  {displayName}
                </h2>
                <div aria-hidden className="mx-auto my-4 h-px w-14 bg-[color:var(--inv-line)]" />

                <Image
                  src={qrDataUrl}
                  alt={`QR undangan untuk ${displayName}`}
                  width={440}
                  height={440}
                  unoptimized
                  className="mx-auto h-56 w-56 rounded-xl bg-white sm:h-64 sm:w-64"
                />

                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[color:var(--inv-ink-soft)]">
                  Tunjukkan QR ini kepada panitia
                </p>
                <p className="mt-2 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[color:var(--inv-ink)]">
                  Berlaku untuk maks. {capacity} orang
                </p>
                {note ? (
                  <p className="mt-2 text-[11px] leading-relaxed text-[color:var(--inv-ink-soft)]">{note}</p>
                ) : null}

                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-5 h-11 w-full rounded-full border border-[color:var(--inv-accent)] text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--inv-accent)] transition-colors hover:bg-[color:var(--inv-accent)] hover:text-[color:var(--inv-on-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--inv-accent)]"
                >
                  Tutup
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
