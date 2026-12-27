"use client";

import { useEffect, useRef, useState } from "react";

const MUSIC_SRC = encodeURI(
  "/asset/sound/Beautiful In White (Saxophone Cover by Dori Wirawan).mp3",
);
const START_AT_SECONDS = 10;

/**
 * Background track for the full preview. Browsers refuse audio before a user
 * gesture, so it tries to start at 0:10 immediately and, if blocked, starts on
 * the first tap/keypress anywhere — the pill button always toggles playback.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.55;

    const seekStart = () => {
      if (audio.currentTime < START_AT_SECONDS) {
        try {
          audio.currentTime = START_AT_SECONDS;
        } catch {
          // Metadata not ready yet — loadedmetadata will call this again.
        }
      }
    };

    const begin = () => {
      seekStart();
      if (audio.paused) {
        void audio.play().catch(() => {
          // Autoplay blocked — the first pointer/key gesture or the pill button retries.
        });
      }
    };

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      // Restart from 0:10 so the loop never jumps back to the intro.
      audio.currentTime = START_AT_SECONDS;
      void audio.play().catch(() => {
        // Ignore — user can resume with the button.
      });
    };
    // Any tap/key starts playback, except the pill button itself — its own
    // click handler decides play vs pause (otherwise the gesture would start
    // playback and the toggle would immediately pause it again).
    const onGesture = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-music-toggle]")) return;
      begin();
    };

    // Browsers resolve seeking at different readiness stages (loadedmetadata alone can
    // be too early and clamp currentTime back to 0), so seek+try again until canplay.
    const readinessEvents = ["loadedmetadata", "loadeddata", "canplay", "durationchange"] as const;
    for (const name of readinessEvents) audio.addEventListener(name, begin);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture);

    if (audio.readyState >= 1) begin();

    return () => {
      for (const name of readinessEvents) audio.removeEventListener(name, begin);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      audio.pause();
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (audio.currentTime < START_AT_SECONDS) audio.currentTime = START_AT_SECONDS;
      void audio.play().catch(() => {
        // Playback still blocked — nothing else to do without a gesture.
      });
    } else {
      audio.pause();
    }
  }

  return (
    <>
      <audio ref={audioRef} src={MUSIC_SRC} preload="auto" />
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
