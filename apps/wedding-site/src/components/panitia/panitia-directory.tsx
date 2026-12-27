"use client";

import { useState } from "react";
import { formatCheckInTime } from "@/lib/intimate/format";
import { buildInviteMessage, buildWaLink } from "@/lib/intimate/phone";
import type { PanitiaOverview, StaffSubfamilyView } from "@/lib/intimate/types";
import { useOrigin } from "./use-origin";

type PanitiaDirectoryProps = {
  overview: PanitiaOverview | null;
};

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border border-[#ddd5c9] bg-white px-3 py-3 text-center">
      <p className="font-serif text-[25px] font-medium leading-none tabular-nums text-[#2a2520]">{value}</p>
      <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#5f564b]">{label}</p>
      <p className="mt-0.5 text-[10px] text-[#6f665b]">{detail}</p>
    </div>
  );
}

function statusText(item: StaffSubfamilyView): string {
  if (item.checkIn) return "sudah check-in";
  return item.status === "active" ? "belum check-in" : "nonaktif";
}

function InvitationRow({ item }: { item: StaffSubfamilyView }) {
  const [copied, setCopied] = useState(false);
  const origin = useOrigin();
  const path = `/undangan/${item.token}`;

  const waHref =
    item.phone && origin
      ? buildWaLink(item.phone, buildInviteMessage(item.displayName, `${origin}${path}`))
      : null;

  async function copyLink() {
    const url = `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable (permissions / insecure context) — the link stays openable below.
      setCopied(false);
    }
  }

  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-[14px] font-medium text-[#2a2520]">{item.displayName}</p>
        <p className="mt-0.5 text-[12px] text-[#6f665b]">
          {item.familyName} · {item.capacity} orang · {statusText(item)}
        </p>
        <p className="mt-0.5 text-[12px] text-[#6f665b]">
          {item.phone ? `No HP: ${item.phone}` : "No HP belum diisi"}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <a
          href={path}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center rounded-lg border border-[#cfc6b8] bg-white px-3 text-[12px] font-medium text-[#2a2520] hover:border-[#2a2520]"
        >
          Buka
        </a>
        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center rounded-lg bg-[#1f7a4d] px-3 text-[12px] font-semibold text-white hover:bg-[#17603c]"
          >
            Kirim WA
          </a>
        ) : null}
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex h-11 items-center rounded-lg border border-[#cfc6b8] bg-white px-3 text-[12px] font-medium text-[#2a2520] hover:border-[#2a2520]"
        >
          {copied ? "Tersalin" : "Salin tautan"}
        </button>
      </div>
    </li>
  );
}

/** Authenticated-only directory: summary, recent check-ins, and invite links to share. */
export function PanitiaDirectory({ overview }: PanitiaDirectoryProps) {
  if (!overview) {
    return <p className="mt-6 text-center text-[13px] text-[#6f665b]">Memuat ringkasan…</p>;
  }

  const { summary } = overview;

  return (
    <div className="mt-6 space-y-6">
      <section aria-label="Ringkasan kehadiran">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">Ringkasan</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <Stat label="Sub-family" value={String(summary.subfamilies)} detail="total undangan" />
          <Stat label="Kapasitas" value={String(summary.capacity)} detail="orang diundang" />
          <Stat
            label="Sudah check-in"
            value={`${summary.checkedIn}/${summary.subfamilies}`}
            detail="sub-family"
          />
          <Stat
            label="Hadir aktual"
            value={`${summary.peopleCount}/${summary.capacity}`}
            detail="orang"
          />
          <div className="col-span-2 sm:col-span-1">
            <Stat label="Belum hadir" value={String(summary.remaining)} detail="sub-family" />
          </div>
        </div>
      </section>

      <section aria-label="Check-in terbaru" className="rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-4">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
          Check-in terbaru
        </h2>
        {overview.recent.length === 0 ? (
          <p className="mt-3 text-[13px] text-[#6f665b]">Belum ada tamu yang check-in.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[#e6dfd4]">
            {overview.recent.map((item) => (
              <li key={`${item.displayName}-${item.at}`} className="py-3">
                <p className="text-[14px] font-medium text-[#2a2520]">{item.displayName}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {item.overridden ? (
                    <span className="rounded-full bg-[#fdf6e3] px-2 py-0.5 text-[11px] font-semibold text-[#7a5200]">
                      Override
                    </span>
                  ) : null}
                  <span className="rounded-full bg-[#efece5] px-2 py-0.5 text-[11px] text-[#5f564b]">
                    {formatCheckInTime(item.at)}
                  </span>
                  <span className="rounded-full bg-[#efece5] px-2 py-0.5 text-[11px] text-[#5f564b]">
                    {item.peopleCount} orang
                  </span>
                  <span className="rounded-full bg-[#efece5] px-2 py-0.5 text-[11px] text-[#5f564b]">
                    petugas {item.by}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-4">
        <summary className="cursor-pointer py-1 text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
          Daftar undangan &amp; tautan ({overview.invitations.length})
        </summary>
        <ul className="mt-2 divide-y divide-[#e6dfd4]">
          {overview.invitations.map((item) => (
            <InvitationRow key={item.token} item={item} />
          ))}
        </ul>
      </details>
    </div>
  );
}
