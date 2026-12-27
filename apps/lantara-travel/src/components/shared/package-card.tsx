import Link from "next/link";
import { LuArrowRight, LuCalendarDays } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { formatRupiah } from "@/lib/format";
import type { TravelPackage } from "@/lib/types";

export function PackageCard({
  pkg,
  destinationName,
}: {
  pkg: TravelPackage;
  destinationName: string;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-outline bg-white">
      <Link
        href={`/packages/${pkg.slug}`}
        className="relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        aria-label={`View ${pkg.name}`}
      >
        <AppImage
          src={pkg.coverUrl}
          alt={`${pkg.name} — ${destinationName}`}
          className="aspect-[16/10] w-full"
          imgClassName="transition-transform duration-[450ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.04]"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted-text">
          <span className="uppercase tracking-wide">{destinationName}</span>
          <span className="inline-flex items-center gap-1">
            <LuCalendarDays className="size-3.5" aria-hidden />
            {pkg.durationDays} Days / {pkg.durationNights} Nights
          </span>
        </div>
        <h3 className="mt-2 font-heading text-[22px] leading-snug font-semibold">
          <Link
            href={`/packages/${pkg.slug}`}
            className="hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted-text">
          {pkg.shortDescription}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <div>
            <p className="text-xs text-muted-text">
              {pkg.pricePerPerson == null ? "Pricing" : "From"}
            </p>
            <p className="text-[15px] font-semibold text-foreground">
              {formatRupiah(pkg.pricePerPerson)}
            </p>
            {pkg.pricePerPerson != null ? (
              <p className="text-xs text-muted-text">per person</p>
            ) : null}
          </div>
          <Link
            href={`/packages/${pkg.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            View Trip
            <LuArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
