"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LuMenu } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { brand } from "@/lib/brand";
import { useDemoData } from "@/lib/store";
import { cn } from "@/lib/utils";

const links = [
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const data = useDemoData();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = pathname === "/" && !scrolled;
  const brandName = data.settings.brandName || brand.name;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        overHero
          ? "bg-transparent text-white"
          : "border-b border-outline bg-cream/95 text-foreground backdrop-blur-md",
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-6"
      >
        <Link
          href="/"
          className="rounded-sm font-heading text-[22px] leading-tight font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          {brandName}
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-[15px] font-medium whitespace-nowrap transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
                  active ? "opacity-100" : "opacity-80",
                  !overHero && active && "text-primary opacity-100",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <Button
            asChild
            className="h-12 rounded-full bg-primary px-7 text-[15px] font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Link href="/booking">Book Now</Link>
          </Button>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon-lg"
              className="rounded-full md:hidden"
              aria-label="Open navigation menu"
            >
              <LuMenu className="size-5" aria-hidden />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[86vw] max-w-sm bg-cream p-0">
            <SheetHeader className="border-b border-outline px-6 py-5">
              <SheetTitle className="font-heading text-xl">{brandName}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 px-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-secondary"
                >
                  {link.label}
                </Link>
              ))}
              <Button
                asChild
                className="mt-4 h-12 rounded-full text-[15px] font-semibold"
                onClick={() => setOpen(false)}
              >
                <Link href="/booking">Book Now</Link>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
