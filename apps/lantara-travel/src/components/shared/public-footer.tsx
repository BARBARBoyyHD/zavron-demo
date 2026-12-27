"use client";

import Link from "next/link";
import { LuArrowUpRight, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { useDemoData } from "@/lib/store";
import { whatsappDigits } from "@/lib/format";

const exploreLinks = [
  { href: "/destinations", label: "Destinations" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicFooter() {
  const data = useDemoData();
  const { settings, homepage } = data;
  const footer = homepage.published.footer;
  const email = footer.email || settings.contactEmail;
  const whatsapp = footer.whatsapp || settings.whatsapp;
  const address = footer.address || settings.address;
  const socials = footer.socialLinks.length ? footer.socialLinks : settings.socialLinks;

  return (
    <footer className="bg-forest text-cream">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <p className="font-heading text-2xl font-semibold">{settings.brandName}</p>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cream/70">
            Curated Indonesian travel experiences across Bali, Raja Ampat, Nusa Tenggara
            Timur, Bandung, and Jakarta.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-cream">Explore</p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-cream/70">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-cream">Contact</p>
          <ul className="mt-4 space-y-3 text-[15px] text-cream/70">
            <li className="flex items-start gap-2.5">
              <LuMail className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <a href={`mailto:${email}`} className="hover:text-cream">
                {email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <LuPhone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <a
                href={`https://wa.me/${whatsappDigits(whatsapp)}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-cream"
              >
                {whatsapp}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <LuMapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <span>{address}</span>
            </li>
          </ul>
          {socials.length > 0 ? (
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-cream/70">
              {socials.map((social) => (
                <a
                  key={social.url}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-cream"
                >
                  {social.label}
                  <LuArrowUpRight className="size-3.5" aria-hidden />
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-6 py-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {settings.brandName}. All rights reserved.
          </p>
          <p>{settings.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
