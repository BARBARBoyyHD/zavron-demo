"use client";

import { useEffect, useRef, useState } from "react";

// Trimmed from 0:10 of "Beautiful In White (Saxophone Cover by Dori Wirawan)".
// Cloudflare Workers static assets do not answer Range requests, so seeking on the
// deployed site restarts the download and stalls playback — baking the 0:10 start
// into the file keeps playback progressive (no seek) both locally and in production.
const MUSIC_SRC = "/asset/sound/irpan-syafira-music.mp3";

/**
 * Background track for the invitation. Browsers refuse audio before a user
 * gesture, so it tries to start immediately and, if blocked, starts on the first
 * tap/keypress — the loading screen's "Buka Undangan" button and any tap after it,
 * plus the pill button which always toggles playback.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.55;

    const begin = () => {
      if (audio.paused) {
        void audio.play().catch(() => {
          // Autoplay blocked — the next gesture or the pill button retries.
        });
      }
    };

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    // Any tap/key starts playback, except the pill button itself — its own
    // click handler decides play vs pause. Taps on the loading splash are ignored
    // until it is fading out, so the music starts with the first gesture on the
    // invitation itself (e.g. the cover's "Buka Undangan" button).
    const onGesture = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-music-toggle]")) return;
      if (document.querySelector("[data-loading-screen]:not([data-loading-open])")) return;
      begin();
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    // LoadingScreen fires this the moment the invitation is revealed — start the
    // track right then (allowed when the browser permits autoplay; if it blocks,
    // the first tap/keypress below retries).
    const onInvOpen = () => begin();
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("touchstart", onGesture, { passive: true });
    window.addEventListener("click", onGesture);
    window.addEventListener("keydown", onGesture);
    window.addEventListener("inv-open", onInvOpen);

    // Try right away; if the browser blocks it the reveal event or first gesture starts it.
    begin();

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("click", onGesture);
      window.removeEventListener("keydown", onGesture);
      window.removeEventListener("inv-open", onInvOpen);
      audio.pause();
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => {
        // Playback still blocked — nothing else to do without a gesture.
      });
    } else {
      audio.pause();
    }
  }

  return (
    <>
      <audio ref={audioRef} src={MUSIC_SRC} preload="auto" loop playsInline />
      <button
        type="button"
        data-music-toggle
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Jeda musik" : "Putar musik"}
        className="fixed bottom-5 right-4 z-50 inline-flex h-11 items-center gap-2.5 rounded-full border border-[#d8d0c3] bg-[#fbf9f4] px-4 text-[12px] font-medium text-[#2a2520] shadow-[0_14px_30px_-16px_rgba(0,0,0,0.45)] transition-colors hover:border-[#2a2520] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2a2520] sm:right-6"
      >
        {playing ? (
          <span aria-hidden className="music-bars flex h-3 items-end gap-[3px] text-[#1c4a38]">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
            <path
              d="M5 10.5V3l6-1.2v7.4M5 10.5a1.9 1.9 0 1 1-2-1.8M11 9.2a1.9 1.9 0 1 1-2-1.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
        {playing ? "Musik nyala" : "Putar musik"}
      </button>
    </>
  );
}
