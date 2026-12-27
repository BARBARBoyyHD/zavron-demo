import type { ReactNode } from "react";

/** Simple inner-page header that clears the fixed public header. */
export function PageIntro({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 pt-32 pb-10 sm:px-6 lg:pt-36">
      <h1 className="max-w-3xl font-heading text-[36px] leading-[1.1] font-semibold tracking-[-0.01em] sm:text-[46px]">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-text">{description}</p>
      ) : null}
      {children}
    </section>
  );
}
