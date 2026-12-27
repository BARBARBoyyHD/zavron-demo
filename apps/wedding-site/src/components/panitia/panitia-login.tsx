"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { postJson } from "@/lib/intimate/client";

export function PanitiaLogin() {
  const router = useRouter();
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const response = await postJson<{ error?: string }>("/api/panitia/login", {
      staffId: staffId.trim(),
      pin,
    });
    setBusy(false);

    if (response.ok) {
      router.refresh();
      return;
    }
    if (response.status === 0) {
      setError("Koneksi bermasalah. Periksa jaringan lalu coba lagi.");
    } else if (response.status === 429) {
      setError("Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
    } else if (response.data?.error === "invalid_credentials") {
      setError("PIN atau ID petugas salah.");
    } else {
      setError("Tidak dapat masuk. Coba lagi.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <header className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a7f70]">Panitia</p>
        <h1 className="mt-3 font-serif text-[32px] font-medium italic leading-tight text-[#2a2520]">
          Check-in Tamu
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#6f665b]">
          Pernikahan Irpan &amp; Syafira · 12 Juni 2027
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-6"
      >
        <div>
          <label
            htmlFor="staff-id"
            className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]"
          >
            ID Petugas
          </label>
          <input
            id="staff-id"
            name="staffId"
            autoComplete="username"
            required
            minLength={2}
            maxLength={40}
            value={staffId}
            onChange={(event) => setStaffId(event.target.value)}
            placeholder="cth. staff-01"
            className="mt-1.5 h-12 w-full rounded-xl border border-[#cfc6b8] bg-white px-3.5 text-[15px] text-[#2a2520] outline-none focus:border-[#2a2520] focus:ring-2 focus:ring-[#2a2520]/15"
          />
        </div>

        <div>
          <label
            htmlFor="staff-pin"
            className="block text-[12px] font-medium uppercase tracking-[0.14em] text-[#5f564b]"
          >
            PIN Panitia
          </label>
          <input
            id="staff-pin"
            name="pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            required
            minLength={4}
            maxLength={32}
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            className="mt-1.5 h-12 w-full rounded-xl border border-[#cfc6b8] bg-white px-3.5 text-[15px] tracking-[0.2em] text-[#2a2520] outline-none focus:border-[#2a2520] focus:ring-2 focus:ring-[#2a2520]/15"
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] leading-relaxed text-[#b42318]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-xl bg-[#2a2520] text-[13px] font-semibold uppercase tracking-[0.18em] text-[#f6f1e8] transition-colors hover:bg-[#3b342d] disabled:opacity-60"
        >
          {busy ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </div>
  );
}
