"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { AppImage } from "@/components/shared/app-image";
import { PageIntro } from "@/components/shared/page-intro";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { useDemoData } from "@/lib/store";

export default function AboutPage() {
  const data = useDemoData();
  const page = data.contentPages.find((p) => p.slug === "about" && p.status === "PUBLISHED");
  const about = data.homepage.published.about;

  return (
    <div className="pb-20">
      <PageIntro title={page?.title ?? "About Us"} />

      <section className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
        <Reveal>
          <AppImage
            src={about.imageUrl}
            alt="Indonesia highlands"
            className="aspect-[21/9] w-full rounded-2xl"
            loading="eager"
          />
        </Reveal>
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-5 pt-14 sm:px-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          {page ? (
            <div className="space-y-5 text-[17px] leading-relaxed text-muted-text">
              {page.content.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="text-[16px] text-muted-text">
              Our story is being updated. Contact our team to learn more about how we plan trips.
            </p>
          )}
        </Reveal>

        <Reveal className="lg:col-span-4" delay={0.08}>
          <div className="rounded-2xl border border-outline bg-white p-6">
            <h2 className="font-heading text-2xl font-semibold">Plan your trip</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-text">
              Tell us your dates and what you want from the journey. A trip coordinator replies
              within one working day.
            </p>
            <Button asChild className="mt-6 h-12 w-full rounded-full text-[15px] font-semibold">
              <Link href="/booking">
                Request a booking <LuArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" className="mt-3 h-12 w-full rounded-full text-[15px] font-semibold">
              <Link href="/contact">Talk to our team</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
