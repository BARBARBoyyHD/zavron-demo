import { FloralCorner } from "@/components/floral/floral-corner";
import { Reveal } from "@/components/motion/reveal";
import { SECTION_PHOTOS } from "@/data/hero";
import { SectionHeading } from "./section-heading";
import { SectionPhoto } from "./section-photo";
import type { CoupleMember } from "@/data/invitation";

type CoupleProps = {
  groom: CoupleMember;
  bride: CoupleMember;
};

function PersonCard({ person }: { person: CoupleMember }) {
  return (
    <article className="rounded-[26px] border border-[color:var(--inv-line)] bg-[color:var(--inv-panel)] px-6 py-7 text-center">
      <p className="inv-kicker">{person.role}</p>
      <h3 className="mt-3 break-words font-script text-[38px] leading-[1.1] text-[color:var(--inv-script)]">
        {person.name}
      </h3>
      <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[color:var(--inv-ink-soft)]">
        {person.parentsLabel}
      </p>
      <p className="mt-1 font-serif text-[17px] leading-snug text-[color:var(--inv-ink)]">
        {person.parents}
      </p>
    </article>
  );
}

export function Couple({ groom, bride }: CoupleProps) {
  return (
    <section className="relative overflow-hidden bg-[color:var(--inv-bg)] px-6 pb-14">
      <FloralCorner corner="br" className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-24 opacity-95" />

      <Reveal className="relative z-10">
        <SectionHeading kicker="Dengan penuh syukur" title="Mempelai" />
      </Reveal>

      <Reveal className="relative z-10 mx-auto mt-6 w-[74%]" delay={0.04}>
        <SectionPhoto
          photo={SECTION_PHOTOS.couple}
          aspect="aspect-[4/5]"
          sizes="(max-width: 480px) 65vw, 276px"
        />
      </Reveal>

      <Reveal className="relative z-10 mt-7 space-y-4" delay={0.06}>
        <PersonCard person={groom} />
        <p className="text-center font-script text-[38px] leading-none text-[color:var(--inv-script)]">
          &amp;
        </p>
        <PersonCard person={bride} />
      </Reveal>
    </section>
  );
}
