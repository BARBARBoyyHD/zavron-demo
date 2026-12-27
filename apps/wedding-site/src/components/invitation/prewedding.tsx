import { FloralCorner } from "@/components/floral/floral-corner";
import { Reveal } from "@/components/motion/reveal";
import { GALLERY_PHOTOS } from "@/data/hero";
import { SectionHeading } from "./section-heading";
import { SectionPhoto } from "./section-photo";

/**
 * "Sekilas Kami" — clean rounded photos stacked over the section background, with
 * floral clusters tucked behind the section corners (never over the photos).
 */
export function Prewedding() {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-6 pb-16">
      <FloralCorner corner="bl" className="pointer-events-none absolute -bottom-2 -left-2 h-24 w-24 opacity-95" />

      <Reveal className="relative z-10">
        <SectionHeading kicker="Sebelum hari bahagia" title="Sekilas Kami" />
      </Reveal>

      <div className="relative z-10 mt-7 space-y-5">
        {GALLERY_PHOTOS.map((photo, index) => (
          <Reveal key={photo.src} delay={index * 0.06}>
            <SectionPhoto photo={photo} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
