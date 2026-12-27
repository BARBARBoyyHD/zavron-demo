"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  LuCalendarCheck,
  LuChevronDown,
  LuExternalLink,
  LuFileText,
  LuImages,
  LuInbox,
  LuLayoutDashboard,
  LuLogOut,
  LuMapPin,
  LuMenu,
  LuNewspaper,
  LuPackage,
  LuScrollText,
  LuSettings,
  LuShieldAlert,
  LuShieldCheck,
  LuUsers,
} from "react-icons/lu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  actorFrom,
  canAccess,
  logout,
  ROLE_LABELS,
  useSession,
  type AdminArea,
  type Session,
} from "@/lib/auth";
import { brand } from "@/lib/brand";
import { useDemoData } from "@/lib/store";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  area: AdminArea;
  icon: IconType;
  group?: string;
}

const NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", area: "dashboard", icon: LuLayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", area: "bookings", icon: LuCalendarCheck, group: "Operations" },
  { label: "Customers", href: "/admin/customers", area: "customers", icon: LuUsers, group: "Operations" },
  { label: "Destinations", href: "/admin/destinations", area: "destinations", icon: LuMapPin, group: "Content" },
  { label: "Packages", href: "/admin/packages", area: "packages", icon: LuPackage, group: "Content" },
  { label: "Homepage", href: "/admin/content/homepage", area: "content", icon: LuFileText, group: "Content" },
  { label: "Pages", href: "/admin/content/pages", area: "content", icon: LuNewspaper, group: "Content" },
  { label: "Inquiries", href: "/admin/content/inquiries", area: "content", icon: LuInbox, group: "Content" },
  { label: "Media Library", href: "/admin/media", area: "media", icon: LuImages, group: "Content" },
  { label: "Users", href: "/admin/users", area: "users", icon: LuShieldCheck, group: "Administration" },
  { label: "Settings", href: "/admin/settings", area: "settings", icon: LuSettings, group: "Administration" },
  { label: "Audit Logs", href: "/admin/audit-logs", area: "audit", icon: LuScrollText, group: "Administration" },
];

function areaFromPath(pathname: string): AdminArea | null {
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0] ?? "";
  switch (segment) {
    case "":
    case "dashboard":
      return "dashboard";
    case "bookings":
      return "bookings";
    case "customers":
      return "customers";
    case "destinations":
      return "destinations";
    case "packages":
      return "packages";
    case "content":
      return "content";
    case "media":
      return "media";
    case "users":
      return "users";
    case "settings":
      return "settings";
    case "audit-logs":
      return "audit";
    default:
      return null;
  }
}

function currentTitle(pathname: string): string {
  const matches = NAV.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  if (pathname.startsWith("/admin/bookings/")) return "Booking details";
  if (pathname.startsWith("/admin/customers/")) return "Customer profile";
  if (pathname.endsWith("/new")) return "Create new";
  if (pathname.endsWith("/edit")) return "Edit";
  const longest = matches.sort((a, b) => b.href.length - a.href.length)[0];
  return longest?.label ?? "Admin";
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function NavLinks({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const rows = items.map((item, index) => ({
    item,
    showGroup: Boolean(item.group) && item.group !== items[index - 1]?.group,
  }));
  return (
    <nav aria-label="Admin" className="flex flex-col gap-0.5 px-3 py-4">
      {rows.map(({ item, showGroup }) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== "/admin/dashboard" && pathname.startsWith(`${item.href}/`));
        return (
          <div key={item.href}>
            {showGroup ? (
              <p className="px-3 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-muted-text uppercase">
                {item.group}
              </p>
            ) : null}
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-secondary",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

function Forbidden({ role }: { role: Session["role"] }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-[#f9e4e1] text-destructive">
        <LuShieldAlert className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 font-heading text-3xl font-semibold">Access denied</h1>
      <p className="mt-2 text-sm text-muted-text">
        Your role ({ROLE_LABELS[role]}) does not have permission to open this page. Ask an
        administrator if you need access.
      </p>
      <Button asChild className="mt-6 rounded-full px-6">
        <Link href="/admin/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-cream" aria-busy="true">
      <div className="hidden w-64 border-r border-outline bg-white lg:block" />
      <div className="flex-1 p-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-secondary" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-28 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const data = useDemoData();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (session === null) router.replace("/admin/login");
  }, [session, router]);

  if (session === undefined) return <ShellSkeleton />;
  if (session === null) return <ShellSkeleton />;

  const visibleNav = NAV.filter((item) => canAccess(session.role, item.area));
  const area = areaFromPath(pathname);
  const allowed = !area || canAccess(session.role, area);
  const title = currentTitle(pathname);
  const brandName = data.settings.brandName || brand.name;

  const handleLogout = () => {
    logout(actorFrom(session));
    router.replace("/admin/login");
  };

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-outline bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-outline px-5">
          <Link href="/admin/dashboard" className="font-heading text-lg font-semibold">
            {brandName}
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavLinks items={visibleNav} pathname={pathname} />
        </div>
        <div className="border-t border-outline p-4">
          <p className="rounded-lg bg-secondary/70 px-3 py-2 text-[11px] leading-relaxed text-muted-text">
            Demo workspace · data is stored in this browser only.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-outline bg-cream/90 px-4 backdrop-blur-md sm:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <LuMenu className="size-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[82vw] max-w-xs bg-white p-0">
              <SheetHeader className="h-16 justify-center border-b border-outline px-5">
                <SheetTitle className="font-heading text-lg">{brandName}</SheetTitle>
              </SheetHeader>
              <div className="overflow-y-auto">
                <NavLinks items={visibleNav} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <h1 className="truncate font-heading text-lg font-semibold">{title}</h1>

          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/" target="_blank">
                <LuExternalLink className="size-4" aria-hidden /> View site
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-left outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-primary/40"
                  aria-label="Account menu"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(session.name)}
                  </span>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block truncate text-sm leading-tight font-medium">{session.name}</span>
                    <span className="block truncate text-[11px] leading-tight text-muted-text">
                      {ROLE_LABELS[session.role]}
                    </span>
                  </span>
                  <LuChevronDown className="size-4 text-muted-text" aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <span className="block text-sm font-medium">{session.name}</span>
                  <span className="block truncate text-xs text-muted-text">{session.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/" target="_blank">
                    <LuExternalLink className="size-4" aria-hidden /> View public site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LuLogOut className="size-4" aria-hidden /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="min-h-[50vh]" aria-hidden />}>
            {allowed ? children : <Forbidden role={session.role} />}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
