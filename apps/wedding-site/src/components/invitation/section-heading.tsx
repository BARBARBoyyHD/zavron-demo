import { FloralDivider } from "@/components/floral/floral-divider";

type SectionHeadingProps = {
  kicker: string;
  title: string;
};

export function SectionHeading({ kicker, title }: SectionHeadingProps) {
  return (
    <header className="text-center">
      <p className="inv-kicker">{kicker}</p>
      <h2 className="mt-2 font-serif text-[34px] font-medium italic leading-tight text-[color:var(--inv-ink)]">
        {title}
      </h2>
      <FloralDivider className="mx-auto mt-3 h-8 w-44" />
    </header>
  );
}
