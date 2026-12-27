import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { FloralCorner } from "@/components/floral/floral-corner";
import { FloralDivider } from "@/components/floral/floral-divider";
import { Cover } from "@/components/invitation/cover";
import { Opening } from "@/components/invitation/opening";
import { GuestPass } from "@/components/invitation/guest-pass";
import { Couple } from "@/components/invitation/couple";
import { Events } from "@/components/invitation/events";
import { Countdown } from "@/components/invitation/countdown";
import { Closing } from "@/components/invitation/closing";
import { FloralDefs } from "@/components/floral/floral-defs";
import { BackgroundMusic } from "@/components/invitation/background-music";
import { LoadingScreen } from "@/components/invitation/loading-screen";
import { Prewedding } from "@/components/invitation/prewedding";
import { DEMO_INVITATION } from "@/data/invitation";
import { HERO_COVER } from "@/data/hero";
import { formatEventDate, formatEventTime } from "@/lib/intimate/format";
import { createQrDataUrl } from "@/lib/intimate/qr";
import { findGuestInvitation } from "@/lib/intimate/repository";
import { getAppBaseUrl } from "@/lib/intimate/url";

export const metadata: Metadata = {
  title: "Undangan Pernikahan Irpan & Syafira",
  robots: { index: false, follow: false },
};

// Token validation + per-guest QR must render per request, never be prerendered.
function InactiveNotice({ displayName }: { displayName: string }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#efeae5] px-4 py-10 sm:px-6">
      <div
        data-inv-theme="rose"
        className="relative w-full max-w-[430px] overflow-hidden rounded-[36px] bg-[color:var(--inv-bg)] px-7 pb-14 pt-16 text-center shadow-[0_36px_70px_-30px_rgba(46,28,16,0.45)]"
      >
        <FloralDefs />
        <FloralCorner corner="tl" className="pointer-events-none absolute -left-3 -top-3 h-36 w-36" />
        <FloralCorner corner="br" className="pointer-events-none absolute -bottom-3 -right-3 h-36 w-36" />
        <div className="relative z-10 flex flex-col items-center">
          <p className="inv-kicker">Undangan</p>
          <h1 className="mt-3 font-serif text-[30px] font-medium italic leading-tight text-[color:var(--inv-ink)]">
            Undangan Tidak Aktif
          </h1>
          <FloralDivider className="mt-4 h-8 w-44" />
          <p className="mt-5 font-serif text-[17px] leading-relaxed text-[color:var(--inv-ink)]">
            Undangan untuk <span className="italic">{displayName}</span> sudah dinonaktifkan.
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-[color:var(--inv-ink-soft)]">
            Silakan hubungi penyelenggara atau keluarga yang mengundang Anda untuk informasi
            terbaru.
          </p>
        </div>
      </div>
    </main>
  );
}

export default async function GuestInvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;

  const invitation = await findGuestInvitation(token);
  if (!invitation) notFound();

  if (invitation.status !== "active") {
    return <InactiveNotice displayName={invitation.displayName} />;
  }

  const baseUrl = await getAppBaseUrl();
  const qrDataUrl = await createQrDataUrl(`${baseUrl}/undangan/${invitation.token}`);
  const content = {
    ...DEMO_INVITATION,
    coverDate: formatEventDate(invitation.event.startsAt),
  };
  const coupleNames = `${content.groom.name.split(" ")[0]} & ${content.bride.name.split(" ")[0]}`;

  return (
    <main className="min-h-dvh bg-[#efeae5] sm:px-6 sm:py-10">
      <div
        data-inv-theme="rose"
        className="inv-screen relative mx-auto w-full max-w-[430px] overflow-hidden bg-[color:var(--inv-bg)] sm:rounded-[36px] sm:shadow-[0_36px_70px_-30px_rgba(46,28,16,0.45)]"
      >
        <FloralDefs />
        <LoadingScreen names={coupleNames} />
        <BackgroundMusic />
        <Cover
          invitation={content}
          heroImage={HERO_COVER.src}
          heroAlt={HERO_COVER.alt}
          heroPosition={HERO_COVER.position}
        />
        <div id="inv-content">
          <GuestPass
            displayName={invitation.displayName}
            familyName={invitation.familyName}
            capacity={invitation.capacity}
            qrDataUrl={qrDataUrl}
            event={invitation.event}
            dateLabel={formatEventDate(invitation.event.startsAt)}
            timeLabel={formatEventTime(invitation.event.startsAt)}
          />
          <Opening />
          <Couple groom={content.groom} bride={content.bride} />
          <Prewedding />
          <Events events={content.events} />
          <Countdown target={invitation.event.startsAt} />
          <Closing text={content.closing} names={coupleNames} />
        </div>
      </div>
    </main>
  );
}
