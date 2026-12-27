import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { PanitiaConsole } from "@/components/panitia/panitia-console";
import { PanitiaLogin } from "@/components/panitia/panitia-login";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/intimate/auth";
import { getOverview } from "@/lib/intimate/repository";

export const metadata: Metadata = {
  title: "Panitia — Undangan Irpan & Syafira",
  robots: { index: false, follow: false },
};

// Per-request auth + attendance data — blocking render is intentional (PRD §10).
export const instant = false;

export default async function PanitiaPage() {
  await connection();
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  return (
    <main className="min-h-dvh bg-[#f1ede6] px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      {session ? (
        <PanitiaConsole staffId={session.staffId} initialOverview={getOverview()} />
      ) : (
        <PanitiaLogin />
      )}
    </main>
  );
}
