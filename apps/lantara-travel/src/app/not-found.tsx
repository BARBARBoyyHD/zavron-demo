import Link from "next/link";
import { LuCompass } from "react-icons/lu";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
        <LuCompass className="size-6" aria-hidden />
      </div>
      <p className="mt-6 text-sm font-semibold tracking-wide text-muted-text uppercase">404</p>
      <h1 className="mt-2 font-heading text-4xl font-semibold">This page is off the map</h1>
      <p className="mt-3 max-w-md text-[15px] text-muted-text">
        The page you were looking for does not exist or is no longer available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="h-11 rounded-full px-6">
          <Link href="/">Back to homepage</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full px-6">
          <Link href="/destinations">Explore destinations</Link>
        </Button>
      </div>
    </main>
  );
}
