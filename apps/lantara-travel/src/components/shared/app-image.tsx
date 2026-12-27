"use client";

import { useState } from "react";
import { LuImageOff } from "react-icons/lu";
import { cn } from "@/lib/utils";

interface AppImageProps {
  src: string | null | undefined;
  alt: string;
  /** Sizing + rounding for the frame, e.g. `aspect-[4/3] rounded-xl`. */
  className?: string;
  /** Extra classes for the inner <img> (hover zoom etc.). */
  imgClassName?: string;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}

/**
 * Image with a graceful placeholder. Uses a plain <img> because URLs can come from
 * the CMS / Unsplash / localStorage uploads, which unknown hosts cannot be listed
 * in next.config remotePatterns.
 */
export function AppImage({
  src,
  alt,
  className,
  imgClassName,
  loading = "lazy",
  fetchPriority,
}: AppImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;

  return (
    <div className={cn("relative overflow-hidden bg-[#dfe5df]", className)}>
      {failed ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-muted-text"
        >
          <LuImageOff className="size-6" aria-hidden />
          <span className="line-clamp-2 text-xs">{alt || "Image unavailable"}</span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- CMS/remote URLs are not known at build time
        <img
          src={src}
          alt={alt}
          loading={loading}
          fetchPriority={fetchPriority}
          onError={() => setFailedSrc(src)}
          className={cn("absolute inset-0 h-full w-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
