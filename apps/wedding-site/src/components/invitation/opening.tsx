import { FloralCorner } from "@/components/floral/floral-corner";
import { FloralDivider } from "@/components/floral/floral-divider";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { SectionPhoto } from "./section-photo";

export function Opening() {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-7 pb-12 pt-14 text-center">
      <FloralCorner corner="tr" className="pointer-events-none absolute -right-2 -top-2 h-28 w-28 opacity-95" />
      <FloralCorner corner="bl" className="pointer-events-none absolute -bottom-2 -left-2 h-24 w-24 opacity-95" />
      <Reveal className="relative z-10">
      <p
        lang="ar"
        dir="rtl"
        className="font-arabic text-[34px] leading-[1.9] text-[color:var(--inv-ink)]"
      >
        بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
      </p>
      <p className="mt-2 font-serif text-[13px] text-[color:var(--inv-ink-soft)]">
        Dengan nama Allah Yang Maha Pengasih, Maha Penyayang
      </p>

      <FloralDivider className="mx-auto mt-6 h-8 w-44" />

      <p className="mt-6 text-[12px] font-medium uppercase tracking-[0.2em] text-[color:var(--inv-ink)]">
        Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
      </p>
      <p className="mt-4 font-serif text-[17px] leading-relaxed text-[color:var(--inv-ink)]">
        “Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan
        untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan
        Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu
        benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.”
      </p>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[color:var(--inv-ink-soft)]">
        QS. Ar-Rum: 21
      </p>
      </Reveal>

      <Reveal className="relative z-10 mt-8" delay={0.05}>
        <SectionPhoto photo={SECTION_PHOTOS.opening} />
      </Reveal>
    </section>
  );
}
