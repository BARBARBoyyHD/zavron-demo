import type { Metadata } from "next";
import { connection } from "next/server";
import { FullPreview } from "@/components/invitation/full-preview";
import { DEMO_INVITATION } from "@/data/invitation";
import { INTIMATE_EVENT } from "@/data/intimate-seed";
import { formatEventDate, formatEventTime } from "@/lib/intimate/format";
import { createQrDataUrl } from "@/lib/intimate/qr";
import { getAppBaseUrl } from "@/lib/intimate/url";
import { INVITATION_THEMES } from "@/lib/invitation-themes";

export const metadata: Metadata = {
  title: "Full Preview — Undangan Irpan & Syafira",
  robots: { index: false, follow: false },
};

// QR placeholder encodes the request origin, so the page renders per request.
export const instant = false;

export default async function PreviewPage() {
  await connection();
  const baseUrl = await getAppBaseUrl();
  const qrDataUrl = await createQrDataUrl(`${baseUrl}/preview`);

  return (
    <FullPreview
      invitation={DEMO_INVITATION}
      guest={{
        displayName: "Keluarga Bapak Sudirman",
        familyName: "Keluarga Besar Bapak Sudirman",
        capacity: 4,
        event: { ...INTIMATE_EVENT },
        dateLabel: formatEventDate(INTIMATE_EVENT.startsAt),
        timeLabel: formatEventTime(INTIMATE_EVENT.startsAt),
      }}
      qrDataUrl={qrDataUrl}
      themes={INVITATION_THEMES}
    />
  );
}
