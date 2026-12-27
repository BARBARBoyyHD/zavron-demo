import { Suspense, type ReactNode } from "react";
import { PublicFooter } from "@/components/shared/public-footer";
import { PublicHeader } from "@/components/shared/public-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-20" aria-hidden />}>
        <PublicHeader />
      </Suspense>
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<div className="min-h-[70vh]" aria-hidden />}>{children}</Suspense>
      </main>
      <Suspense fallback={<div className="min-h-[220px] bg-forest" aria-hidden />}>
        <PublicFooter />
      </Suspense>
    </>
  );
}
