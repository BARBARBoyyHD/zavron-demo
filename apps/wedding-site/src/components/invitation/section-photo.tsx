import Image from "next/image";
import type { HeroPhoto } from "@/data/hero";

type SectionPhotoProps = {
  photo: HeroPhoto;
  /** Tailwind aspect utility, e.g. "aspect-[4/3]" or "aspect-[4/5]". */
  aspect?: string;
  className?: string;
  sizes?: string;
};

/** Rounded, hairline-bordered prewedding photo used across the invitation sections. */
export function SectionPhoto({
  photo,
  aspect = "aspect-[4/3]",
  className = "",
  sizes = "(max-width: 480px) 88vw, 374px",
}: SectionPhotoProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-[28px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] ${aspect} ${className}`}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        loading="eager"
        sizes={sizes}
        className="object-cover"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
    </div>
  );
}
