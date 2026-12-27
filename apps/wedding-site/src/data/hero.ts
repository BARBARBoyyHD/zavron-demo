export type HeroPhoto = {
  src: string;
  alt: string;
  /** CSS object-position for cropped placements. */
  position?: string;
};

const asset = (path: string) => encodeURI(path);

const PREWED_ALT = "Foto prewedding Irpan & Syafira";

/** Landscape prewedding photo used full-bleed on the cover; 45% keeps the couple in frame on portrait crops. */
export const HERO_COVER: HeroPhoto = {
  src: asset("/asset/hero/Elegant Javanese Wedding Portrait.webp"),
  alt: PREWED_ALT,
  position: "45% 50%",
};

/** One rounded photo per invitation section — every file comes from public/asset/hero/. */
export const SECTION_PHOTOS: Record<
  "guest" | "opening" | "couple" | "events" | "countdown" | "closing",
  HeroPhoto
> = {
  guest: {
    src: asset("/asset/hero/744ccde4-fa2e-4af0-9617-9337ab68a137.webp"),
    alt: PREWED_ALT,
    position: "50% 42%",
  },
  opening: {
    src: asset("/asset/hero/Golden Orchid Wedding Glow.webp"),
    alt: PREWED_ALT,
    position: "50% 45%",
  },
  couple: {
    src: asset("/asset/hero/Elegant Javanese Wedding Portrait.webp"),
    alt: PREWED_ALT,
    position: "50% 38%",
  },
  events: {
    src: asset("/asset/hero/Golden Orchid Wedding Glow.webp"),
    alt: PREWED_ALT,
    position: "50% 55%",
  },
  countdown: {
    src: asset("/asset/hero/744ccde4-fa2e-4af0-9617-9337ab68a137.webp"),
    alt: PREWED_ALT,
    position: "50% 45%",
  },
  closing: {
    src: asset("/asset/hero/Elegant Javanese Wedding Portrait.webp"),
    alt: PREWED_ALT,
    position: "50% 30%",
  },
};

/** Two more rounded photos for the "Sekilas Kami" gallery section. */
export const GALLERY_PHOTOS: readonly HeroPhoto[] = [
  {
    src: asset("/asset/hero/744ccde4-fa2e-4af0-9617-9337ab68a137.webp"),
    alt: PREWED_ALT,
    position: "50% 45%",
  },
  {
    src: asset("/asset/hero/Golden Hour Javanese Wedding Portrait.webp"),
    alt: PREWED_ALT,
    position: "45% 50%",
  },
];
