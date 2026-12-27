"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";

type QrScannerProps = {
  onDetected: (text: string) => void;
  onError: (message: string) => void;
};

/** Rear-camera QR reader. Stops itself on the first decoded frame. */
export function QrScanner({ onDetected, onError }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onDetectedRef = useRef(onDetected);
  const onErrorRef = useRef(onError);
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    onDetectedRef.current = onDetected;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;
    let frameId = 0;

    async function start() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas) return;

      if (!navigator.mediaDevices?.getUserMedia) {
        onErrorRef.current("Kamera tidak didukung di perangkat ini. Gunakan input kode manual.");
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();
        setStarting(false);

        const context = canvas.getContext("2d", { willReadFrequently: true });
        const scan = () => {
          if (cancelled) return;
          if (video.readyState >= video.HAVE_ENOUGH_DATA && context) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(pixels.data, pixels.width, pixels.height, {
              inversionAttempts: "dontInvert",
            });
            if (found?.data) {
              onDetectedRef.current(found.data);
              return;
            }
          }
          frameId = requestAnimationFrame(scan);
        };
        frameId = requestAnimationFrame(scan);
      } catch (error) {
        if (cancelled) return;
        const denied = error instanceof DOMException && error.name === "NotAllowedError";
        onErrorRef.current(
          denied
            ? "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau masukkan kode secara manual."
            : "Kamera tidak tersedia. Gunakan input kode atau pencarian manual.",
        );
      }
    }

    void start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#cfc6b8] bg-black">
      <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      {starting ? (
        <p className="absolute inset-0 flex items-center justify-center text-[13px] font-medium text-white">
          Menyiapkan kamera…
        </p>
      ) : null}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 border-white/70"
      />
    </div>
  );
}
