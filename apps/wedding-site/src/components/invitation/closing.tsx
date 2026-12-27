import { FloralCorner } from "@/components/floral/floral-corner";
import { FloralDivider } from "@/components/floral/floral-divider";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { SectionPhoto } from "./section-photo";

type ClosingProps = {
  text: string;
  names: string;
};

export function Closing({ text, names }: ClosingProps) {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-7 pb-24 pt-4 text-center">
      <FloralCorner corner="bl" className="pointer-events-none absolute -bottom-5 -left-5 h-40 w-40" />
      <FloralCorner corner="br" className="pointer-events-none absolute -bottom-5 -right-5 h-40 w-40" />

      <Reveal className="relative z-10 mx-auto mb-8 w-[68%]">
        <SectionPhoto
          photo={SECTION_PHOTOS.closing}
          aspect="aspect-[4/5]"
          sizes="(max-width: 480px) 60vw, 254px"
        />
      </Reveal>

      <Reveal className="relative z-10 flex flex-col items-center">
        <FloralDivider className="h-8 w-40" />
        <p className="mt-5 font-serif text-[17px] italic leading-relaxed text-[color:var(--inv-ink)]">
          {text}
        </p>
        <p className="mt-5 text-[12px] leading-relaxed text-[color:var(--inv-ink-soft)]">
          Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh
        </p>

        <p className="inv-kicker mt-9">Kami yang berbahagia</p>
        <p className="mt-3 font-script text-[46px] leading-tight text-[color:var(--inv-script)]">
          {names}
        </p>
      </Reveal>
    </section>
  );
}
