import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import type { Destination } from "@/lib/types";

export function DestinationCard({
  destination,
  priority = false,
}: {
  destination: Destination;
  priority?: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-outline bg-white">
      <Link
        href={`/destinations/${destination.slug}`}
        className="relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        aria-label={`Explore ${destination.name}`}
      >
        <AppImage
          src={destination.coverUrl}
          alt={`${destination.name} — ${destination.shortDescription}`}
          className="aspect-[4/3] w-full"
          imgClassName="transition-transform duration-[450ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.04]"
          loading={priority ? "eager" : "lazy"}
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium tracking-wide text-muted-text uppercase">
          {destination.region}
        </p>
        <h3 className="mt-1.5 font-heading text-2xl leading-snug font-semibold">
          <Link
            href={`/destinations/${destination.slug}`}
            className="hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {destination.name}
          </Link>
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-text">
          {destination.shortDescription}
        </p>
        <Link
          href={`/destinations/${destination.slug}`}
          className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Explore {destination.name}
          <LuArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
