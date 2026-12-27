"use client";

import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/intimate/client";
import { formatCheckInTime } from "@/lib/intimate/format";
import type { CheckInSuccessResponse, StaffSubfamilyView, ValidationResponse } from "@/lib/intimate/types";

type ScanResultPanelProps = {
  result: ValidationResponse;
  token: string | null;
  online: boolean;
  onCheckedIn: (subfamily: StaffSubfamilyView) => void;
  onDismiss: () => void;
  onSessionExpired: () => void;
};

type CheckInErrorResponse = { error?: string; subfamily?: StaffSubfamilyView };

const STATUS_STYLES: Record<string, string> = {
  valid: "border-[#8ec5a3] bg-[#f1faf4]",
  checked_in: "border-[#e2b34a] bg-[#fdf7e7]",
  inactive: "border-[#e6a29b] bg-[#fdf1ef]",
  not_found: "border-[#e6a29b] bg-[#fdf1ef]",
};

const STATUS_LABEL: Record<string, string> = {
  valid: "Valid — belum check-in",
  checked_in: "Sudah check-in",
  inactive: "Undangan nonaktif",
  not_found: "QR tidak dikenal",
};

function StatusIcon({ status }: { status: string }) {
  if (status === "valid") {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#1e7a4a" />
        <path d="m5.8 10.3 2.7 2.7 5.7-6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "checked_in") {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="#a86a00" />
        <path d="M10 5.5V10l3 2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#b42318" />
      <path d="M6.5 6.5l7 7m0-7-7 7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Identity({ subfamily }: { subfamily: StaffSubfamilyView }) {
  return (
    <div className="mt-2">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
        {subfamily.familyName}
      </p>
      <p className="mt-1 text-[18px] font-medium leading-snug text-[#2a2520]">{subfamily.displayName}</p>
      <p className="mt-1 text-[13px] text-[#6f665b]">Kapasitas undangan: {subfamily.capacity} orang</p>
    </div>
  );
}

export function ScanResultPanel({
  result,
  token,
  online,
  onCheckedIn,
  onDismiss,
  onSessionExpired,
}: ScanResultPanelProps) {
  const subfamily = result.subfamily;
  const [peopleCount, setPeopleCount] = useState(subfamily?.capacity ?? 1);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [overridePin, setOverridePin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capacity = subfamily?.capacity ?? 0;
  const needsOverride = result.status === "valid" && peopleCount > capacity;
  const isOverride = result.status === "checked_in" && Boolean(subfamily?.checkIn?.overrideApprovedBy);
  const heading = isOverride
    ? "Sudah check-in — override koordinator"
    : (STATUS_LABEL[result.status] ?? "Status");

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !subfamily) return;
    if (!online) {
      setError("Koneksi terputus — check-in tidak dapat disimpan.");
      return;
    }
    setError(null);
    setBusy(true);

    const response = await postJson<CheckInSuccessResponse & CheckInErrorResponse>(
      "/api/panitia/check-in",
      {
        token,
        peopleCount,
        note: note.trim() || undefined,
        reason: needsOverride ? reason.trim() : undefined,
        overridePin: needsOverride ? overridePin : undefined,
      },
    );
    setBusy(false);

    if (response.status === 401) {
      onSessionExpired();
      return;
    }
    if (response.status === 0) {
      setError("Koneksi bermasalah — check-in TIDAK tersimpan. Coba lagi setelah koneksi pulih.");
      return;
    }
    if (response.ok && response.data?.subfamily) {
      onCheckedIn(response.data.subfamily);
      return;
    }

    const code = response.data?.error ?? "unknown";
    if (code === "already_checked_in" && response.data?.subfamily) {
      onCheckedIn(response.data.subfamily);
      return;
    }
    if (code === "override_required") {
      setError("Jumlah hadir melebihi kapasitas — perlu override koordinator (alasan + PIN).");
    } else if (code === "override_denied") {
      setError("PIN koordinator salah.");
    } else if (code === "override_reason_required") {
      setError("Tulis alasan override minimal 3 karakter.");
    } else if (code === "inactive") {
      setError("Undangan nonaktif — tidak dapat check-in. Arahkan tamu ke koordinator.");
    } else if (code === "not_found") {
      setError("Undangan tidak ditemukan.");
    } else {
      setError("Check-in gagal. Coba lagi.");
    }
  }

  return (
    <section
      aria-live="polite"
      className={`rounded-2xl border-2 p-5 ${STATUS_STYLES[result.status] ?? STATUS_STYLES.not_found}`}
    >
      <div className="flex items-center gap-2">
        <StatusIcon status={result.status} />
        <h2 className="text-[15px] font-semibold tracking-[0.02em] text-[#2a2520]">{heading}</h2>
      </div>

      {result.status === "not_found" ? (
        <>
          <p className="mt-2 text-[13px] leading-relaxed text-[#5f564b]">
            QR tidak terdaftar pada acara ini. Periksa kembali kode QR, atau cari nama tamu secara
            manual di bawah.
          </p>
          <button type="button" onClick={onDismiss} className="mt-4 h-12 w-full rounded-xl bg-[#2a2520] text-[13px] font-semibold uppercase tracking-[0.16em] text-[#f6f1e8]">
            Scan berikutnya
          </button>
        </>
      ) : null}

      {result.status === "inactive" && subfamily ? (
        <>
          <Identity subfamily={subfamily} />
          <p className="mt-2 text-[13px] leading-relaxed text-[#8a2a20]">
            Undangan ini sudah dinonaktifkan. Jangan catat check-in — arahkan tamu menghubungi
            koordinator.
          </p>
          <button type="button" onClick={onDismiss} className="mt-4 h-12 w-full rounded-xl bg-[#2a2520] text-[13px] font-semibold uppercase tracking-[0.16em] text-[#f6f1e8]">
            Scan berikutnya
          </button>
        </>
      ) : null}

      {result.status === "checked_in" && subfamily?.checkIn ? (
        <>
          <Identity subfamily={subfamily} />
          <dl className="mt-3 space-y-1 text-[13px] text-[#2a2520]">
            <div className="flex gap-2">
              <dt className="text-[#6f665b]">Waktu check-in</dt>
              <dd className="font-medium">{formatCheckInTime(subfamily.checkIn.at)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-[#6f665b]">Petugas</dt>
              <dd className="font-medium">{subfamily.checkIn.by}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-[#6f665b]">Tercatat hadir</dt>
              <dd className="font-medium">{subfamily.checkIn.peopleCount} orang</dd>
            </div>
            {subfamily.checkIn.note ? (
              <div className="flex gap-2">
                <dt className="text-[#6f665b]">Catatan</dt>
                <dd className="font-medium">{subfamily.checkIn.note}</dd>
              </div>
            ) : null}
            {subfamily.checkIn.overrideApprovedBy ? (
              <p className="mt-2 inline-flex items-center rounded-full bg-[#fdf6e3] px-2.5 py-1 text-[11px] font-semibold text-[#7a5200]">
                Override disetujui koordinator
              </p>
            ) : null}
          </dl>
          <p className="mt-2 text-[12px] leading-relaxed text-[#6f665b]">
            QR ini tidak dapat dipakai ulang.
          </p>
          <button type="button" onClick={onDismiss} className="mt-4 h-12 w-full rounded-xl bg-[#2a2520] text-[13px] font-semibold uppercase tracking-[0.16em] text-[#f6f1e8]">
            Scan berikutnya
          </button>
        </>
      ) : null}

      {result.status === "valid" && subfamily ? (
        <>
          <Identity subfamily={subfamily} />
          <form onSubmit={handleConfirm} className="mt-4 space-y-4">
            <div>
              <label htmlFor="people-count" className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]">
                Jumlah hadir
              </label>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Kurangi jumlah hadir"
                  onClick={() => setPeopleCount((value) => Math.max(1, value - 1))}
                  className="h-11 w-11 rounded-xl border border-[#cfc6b8] bg-white text-[20px] font-medium text-[#2a2520]"
                >
                  −
                </button>
                <input
                  id="people-count"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={50}
                  value={peopleCount}
                  onChange={(event) =>
                    setPeopleCount(Math.min(50, Math.max(1, Number(event.target.value) || 1)))
                  }
                  className="h-11 w-20 rounded-xl border border-[#cfc6b8] bg-white text-center text-[18px] font-medium tabular-nums text-[#2a2520] outline-none focus:border-[#2a2520]"
                />
                <button
                  type="button"
                  aria-label="Tambah jumlah hadir"
                  onClick={() => setPeopleCount((value) => Math.min(50, value + 1))}
                  className="h-11 w-11 rounded-xl border border-[#cfc6b8] bg-white text-[20px] font-medium text-[#2a2520]"
                >
                  +
                </button>
                <span className="ml-1 text-[12px] text-[#6f665b]">orang</span>
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#6f665b]">
                Kapasitas undangan {capacity} orang. Jumlah lebih besar perlu override koordinator.
              </p>
            </div>

            <div>
              <label htmlFor="checkin-note" className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]">
                Catatan (opsional)
              </label>
              <input
                id="checkin-note"
                type="text"
                maxLength={200}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] text-[#2a2520] outline-none focus:border-[#2a2520]"
              />
            </div>

            {needsOverride ? (
              <div className="space-y-3 rounded-xl border border-[#e2b34a] bg-[#fdf6e3] p-3.5">
                <p className="text-[13px] font-medium leading-relaxed text-[#7a5200]">
                  Jumlah hadir melebihi kapasitas ({capacity}). Perlu override koordinator.
                </p>
                <div>
                  <label htmlFor="override-reason" className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]">
                    Alasan override
                  </label>
                  <input
                    id="override-reason"
                    type="text"
                    required
                    minLength={3}
                    maxLength={200}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] text-[#2a2520] outline-none focus:border-[#2a2520]"
                  />
                </div>
                <div>
                  <label htmlFor="override-pin" className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]">
                    PIN koordinator
                  </label>
                  <input
                    id="override-pin"
                    type="password"
                    inputMode="numeric"
                    required
                    maxLength={32}
                    value={overridePin}
                    onChange={(event) => setOverridePin(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] tracking-[0.2em] text-[#2a2520] outline-none focus:border-[#2a2520]"
                  />
                </div>
              </div>
            ) : null}

            {!online ? (
              <p role="status" className="rounded-lg bg-[#fdf6e3] px-3 py-2 text-[13px] leading-relaxed text-[#7a5200]">
                Koneksi terputus. Validasi belum tersinkron — check-in dinonaktifkan sampai koneksi
                pulih.
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] leading-relaxed text-[#b42318]">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy || !online}
              className="h-12 w-full rounded-xl bg-[#1e7a4a] text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#16603a] disabled:opacity-50"
            >
              {busy ? "Menyimpan…" : needsOverride ? "Konfirmasi dengan override" : "Konfirmasi check-in"}
            </button>
          </form>
        </>
      ) : null}
    </section>
  );
}
