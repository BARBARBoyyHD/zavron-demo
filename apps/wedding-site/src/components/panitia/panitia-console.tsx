"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useSyncExternalStore, type FormEvent } from "react";
import { postJson } from "@/lib/intimate/client";
import type { PanitiaOverview, StaffSubfamilyView, ValidationResponse } from "@/lib/intimate/types";
import { GuestManager } from "./guest-manager";
import { PanitiaDirectory } from "./panitia-directory";
import { QrScanner } from "./qr-scanner";
import { ScanResultPanel } from "./scan-result";

type PanitiaConsoleProps = {
  staffId: string;
  initialOverview: PanitiaOverview;
};

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getServerOnlineSnapshot() {
  return true;
}

export function PanitiaConsole({ staffId, initialOverview }: PanitiaConsoleProps) {
  const router = useRouter();
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getServerOnlineSnapshot);
  const [overview, setOverview] = useState<PanitiaOverview | null>(initialOverview);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [result, setResult] = useState<ValidationResponse | null>(null);
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<StaffSubfamilyView[] | null>(null);

  const loadOverview = useCallback(async () => {
    const response = await postJson<PanitiaOverview>("/api/panitia/overview", {});
    if (response.status === 401) {
      router.refresh();
      return;
    }
    if (response.ok && response.data?.summary) {
      setOverview(response.data);
      setOverviewError(null);
    } else {
      setOverviewError("Ringkasan belum dapat dimuat. Periksa koneksi lalu muat ulang.");
    }
  }, [router]);

  const validateCode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (!code) return;
      if (!navigator.onLine) {
        setLookupError(
          "Koneksi terputus. Validasi tidak dapat dilakukan — jangan catat check-in, hubungi koordinator.",
        );
        return;
      }
      setScanning(false);
      setCameraNotice(null);
      setChecking(true);
      setLookupError(null);
      setResult(null);
      setActiveToken(null);

      const response = await postJson<ValidationResponse & { error?: string }>(
        "/api/panitia/validate",
        { code },
      );
      setChecking(false);

      if (response.status === 401) {
        router.refresh();
        return;
      }
      if (response.status === 0) {
        setLookupError(
          "Validasi gagal — koneksi bermasalah. Jangan catat check-in; hubungi koordinator.",
        );
        return;
      }
      if (!response.ok || !response.data?.status) {
        setLookupError("Validasi gagal. Coba lagi.");
        return;
      }
      setResult(response.data);
      setActiveToken(response.data.subfamily?.token ?? null);
    },
    [router],
  );

  const handleDetected = useCallback(
    (text: string) => {
      void validateCode(text);
    },
    [validateCode],
  );

  const handleCameraError = useCallback((message: string) => {
    setScanning(false);
    setCameraNotice(message);
  }, []);

  function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void validateCode(manualCode);
    setManualCode("");
  }

  const handleCheckedIn = useCallback(
    (subfamily: StaffSubfamilyView) => {
      setResult({ status: "checked_in", subfamily });
      setActiveToken(subfamily.token);
      void loadOverview();
    },
    [loadOverview],
  );

  function dismissResult() {
    setResult(null);
    setActiveToken(null);
    setLookupError(null);
    setCameraNotice(null);
  }

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSearchError("Tulis minimal 2 karakter nama.");
      return;
    }
    setSearchBusy(true);
    setSearchError(null);

    const response = await postJson<{ results?: StaffSubfamilyView[]; error?: string }>(
      "/api/panitia/search",
      { query },
    );
    setSearchBusy(false);

    if (response.status === 401) {
      router.refresh();
      return;
    }
    if (response.status === 0) {
      setSearchError("Koneksi bermasalah. Coba lagi.");
      return;
    }
    if (!response.ok || !response.data?.results) {
      setSearchError("Pencarian gagal. Coba lagi.");
      return;
    }
    setSearchResults(response.data.results);
    if (response.data.results.length === 0) {
      setSearchError("Tidak ada undangan yang cocok.");
    }
  }

  function pickSearchResult(subfamily: StaffSubfamilyView) {
    const status: ValidationResponse["status"] = subfamily.checkIn
      ? "checked_in"
      : subfamily.status === "active"
        ? "valid"
        : "inactive";
    setResult({ status, subfamily });
    setActiveToken(subfamily.token);
    setLookupError(null);
    setCameraNotice(null);
    setSearchResults(null);
    setSearchQuery("");
    setSearchError(null);
  }

  async function handleLogout() {
    await postJson<{ ok?: boolean }>("/api/panitia/logout", {});
    router.refresh();
  }

  const familyNames = overview
    ? [...new Set(overview.invitations.map((item) => item.familyName))].sort((a, b) =>
        a.localeCompare(b, "id"),
      )
    : [];

  return (
    <div className="mx-auto w-full max-w-xl">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a7f70]">Panitia</p>
          <h1 className="mt-2 font-serif text-[30px] font-medium italic leading-tight text-[#2a2520]">
            Check-in Tamu
          </h1>
          <p className="mt-1 text-[13px] text-[#6f665b]">
            Pernikahan Irpan &amp; Syafira · Petugas: {staffId}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 h-11 shrink-0 rounded-xl border border-[#cfc6b8] bg-white px-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a2520]"
        >
          Keluar
        </button>
      </header>

      {!online ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[#e2b34a] bg-[#fdf6e3] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#7a5200]"
        >
          Koneksi terputus. Jangan mencatat check-in dari cache — validasi dan konfirmasi
          dinonaktifkan sampai koneksi pulih.
        </p>
      ) : null}

      <section className="mt-6 rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
            Pindai QR
          </h2>
          {scanning ? (
            <button
              type="button"
              onClick={() => setScanning(false)}
              className="h-11 rounded-xl border border-[#cfc6b8] bg-white px-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a2520]"
            >
              Hentikan kamera
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                // A fresh scan must never show the previous guest's result underneath the camera.
                setCameraNotice(null);
                setLookupError(null);
                setResult(null);
                setActiveToken(null);
                setScanning(true);
              }}
              disabled={!online}
              className="h-11 rounded-xl bg-[#2a2520] px-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e8] transition-colors hover:bg-[#3b342d] disabled:opacity-50"
            >
              Scan QR
            </button>
          )}
        </div>

        {scanning ? (
          <div className="mt-3">
            <QrScanner onDetected={handleDetected} onError={handleCameraError} />
            <p className="mt-2 text-[12px] text-[#6f665b]">Arahkan kamera ke QR pada undangan tamu.</p>
          </div>
        ) : null}

        {cameraNotice ? (
          <p
            role="status"
            className="mt-3 rounded-lg bg-[#fdf6e3] px-3 py-2 text-[13px] leading-relaxed text-[#7a5200]"
          >
            {cameraNotice}
          </p>
        ) : null}

        <form onSubmit={handleManualSubmit} className="mt-3 flex gap-2">
          <label htmlFor="manual-code" className="sr-only">
            Kode undangan
          </label>
          <input
            id="manual-code"
            type="text"
            value={manualCode}
            onChange={(event) => setManualCode(event.target.value)}
            placeholder="Input kode manual jika kamera gagal"
            className="h-11 min-w-0 flex-1 rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] text-[#2a2520] outline-none focus:border-[#2a2520]"
          />
          <button
            type="submit"
            disabled={checking || !online || manualCode.trim().length === 0}
            className="h-11 shrink-0 rounded-xl border border-[#2a2520] px-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a2520] disabled:opacity-50"
          >
            {checking ? "Memeriksa…" : "Periksa"}
          </button>
        </form>

        {lookupError ? (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] leading-relaxed text-[#b42318]"
          >
            {lookupError}
          </p>
        ) : null}

        {result ? (
          <div className="mt-4">
            <ScanResultPanel
              key={`${result.status}-${result.subfamily?.token ?? "none"}`}
              result={result}
              token={activeToken}
              online={online}
              onCheckedIn={handleCheckedIn}
              onDismiss={dismissResult}
              onSessionExpired={() => router.refresh()}
            />
          </div>
        ) : null}
      </section>

      <section className="mt-5 rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-4">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
          Pencarian manual
        </h2>
        <form onSubmit={handleSearch} className="mt-2.5 flex gap-2">
          <label htmlFor="search-query" className="sr-only">
            Nama tamu atau keluarga
          </label>
          <input
            id="search-query"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama keluarga atau sub-family"
            className="h-11 min-w-0 flex-1 rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] text-[#2a2520] outline-none focus:border-[#2a2520]"
          />
          <button
            type="submit"
            disabled={searchBusy || !online}
            className="h-11 shrink-0 rounded-xl border border-[#2a2520] px-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2a2520] disabled:opacity-50"
          >
            {searchBusy ? "Mencari…" : "Cari"}
          </button>
        </form>

        {searchError ? (
          <p role="status" className="mt-2 text-[13px] text-[#7a5200]">
            {searchError}
          </p>
        ) : null}

        {searchResults && searchResults.length > 0 ? (
          <ul className="mt-2 divide-y divide-[#e6dfd4]">
            {searchResults.map((item) => (
              <li key={item.token} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-[#2a2520]">{item.displayName}</p>
                  <p className="mt-0.5 text-[12px] text-[#6f665b]">
                    {item.familyName} · {item.capacity} orang ·{" "}
                    {item.checkIn ? "sudah check-in" : item.status === "active" ? "belum check-in" : "nonaktif"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => pickSearchResult(item)}
                  className="h-9 shrink-0 rounded-lg border border-[#cfc6b8] bg-white px-3 text-[12px] font-medium text-[#2a2520] hover:border-[#2a2520]"
                >
                  Buka
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {overviewError ? (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] leading-relaxed text-[#b42318]"
        >
          {overviewError}
        </p>
      ) : null}

      <PanitiaDirectory overview={overview} />

      <GuestManager
        familyNames={familyNames}
        onChanged={() => {
          void loadOverview();
        }}
      />
    </div>
  );
}
