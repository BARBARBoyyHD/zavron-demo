"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { postForm, postJson } from "@/lib/intimate/client";
import { buildInviteMessage, buildWaLink, normalizePhone } from "@/lib/intimate/phone";
import type { StaffSubfamilyView } from "@/lib/intimate/types";
import { useOrigin } from "./use-origin";

type GuestManagerProps = {
  /** Existing family names for the datalist so couples reuse one group spelling. */
  familyNames: string[];
  onChanged: () => void;
};

type ImportResult = {
  added: number;
  skipped: number;
  invalidCount: number;
  invalidRows: { row: number; message: string }[];
};

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

const inputClass =
  "h-11 w-full rounded-xl border border-[#cfc6b8] bg-white px-3 text-[14px] text-[#2a2520] outline-none focus:border-[#2a2520]";
const labelClass = "block text-[12px] font-medium text-[#5f564b]";
const secondaryButtonClass =
  "inline-flex h-11 items-center justify-center rounded-xl border border-[#cfc6b8] bg-white px-4 text-[12px] font-semibold text-[#2a2520] hover:border-[#2a2520]";

/** Manual guest add + Excel template/export/import for the panitia console. */
export function GuestManager({ familyNames, onChanged }: GuestManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const origin = useOrigin();
  const [capacity, setCapacity] = useState("2");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [addBusy, setAddBusy] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [created, setCreated] = useState<StaffSubfamilyView | null>(null);
  const [copied, setCopied] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = displayName.trim();
    const family = familyName.trim();
    const phoneValue = phone.trim();
    const capacityValue = Number(capacity);
    if (name.length < 2) {
      setCreated(null);
      setAddError("Nama rombongan minimal 2 karakter.");
      return;
    }
    if (family.length < 2) {
      setCreated(null);
      setAddError("Nama keluarga minimal 2 karakter.");
      return;
    }
    if (!Number.isInteger(capacityValue) || capacityValue < 1 || capacityValue > 50) {
      setCreated(null);
      setAddError("Kapasitas harus angka bulat 1–50.");
      return;
    }
    if (phoneValue && !normalizePhone(phoneValue)) {
      setCreated(null);
      setAddError("No HP harus 8–15 digit angka (contoh 0812-3456-7890).");
      return;
    }

    setAddBusy(true);
    setAddError(null);
    setCreated(null);
    setCopied(false);

    const response = await postJson<{
      subfamily?: StaffSubfamilyView;
      error?: string;
      issues?: { message: string }[];
    }>("/api/panitia/guests", {
      displayName: name,
      familyName: family,
      phone: phoneValue,
      capacity: capacityValue,
      status,
    });
    setAddBusy(false);

    if (response.status === 401) {
      router.refresh();
      return;
    }
    if (response.status === 0) {
      setAddError("Koneksi bermasalah. Coba lagi.");
      return;
    }
    if (response.status === 429) {
      setAddError("Terlalu banyak permintaan. Coba lagi sebentar.");
      return;
    }
    if (!response.ok || !response.data?.subfamily) {
      setAddError(response.data?.issues?.[0]?.message ?? "Tamu gagal ditambahkan. Coba lagi.");
      return;
    }

    setCreated(response.data.subfamily);
    setDisplayName("");
    setPhone("");
    onChanged();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    setImportError(null);
    setImportResult(null);
    if (picked && picked.size > MAX_IMPORT_BYTES) {
      setImportError("Ukuran file melebihi 2 MB.");
      setFile(null);
      event.target.value = "";
      return;
    }
    setFile(picked);
  }

  async function handleImport() {
    if (!file) return;
    setImportBusy(true);
    setImportError(null);
    setImportResult(null);

    const form = new FormData();
    form.append("file", file);
    const response = await postForm<ImportResult & { error?: string; message?: string }>(
      "/api/panitia/guests/import",
      form,
    );
    setImportBusy(false);

    if (response.status === 401) {
      router.refresh();
      return;
    }
    if (response.status === 0) {
      setImportError("Koneksi bermasalah. Coba lagi.");
      return;
    }
    if (response.status === 429) {
      setImportError("Terlalu banyak unggahan. Coba lagi sebentar.");
      return;
    }
    if (!response.ok || !response.data) {
      const status = response.status;
      if (status === 413) setImportError("Ukuran file melebihi 2 MB.");
      else if (status === 400 && response.data?.error === "invalid_file_type")
        setImportError("File harus .xlsx (Excel).");
      else if (status === 400 && response.data?.message) setImportError(response.data.message);
      else setImportError("Import gagal. Coba lagi.");
      return;
    }

    setImportResult(response.data);
    if (response.data.added > 0) onChanged();
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function copyCreatedLink() {
    if (!created) return;
    const url = `${window.location.origin}/undangan/${created.token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#ddd5c9] bg-[#fbf9f4] p-4">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
        Tambah tamu
      </h2>

      <form onSubmit={handleAdd} className="mt-3 space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label htmlFor="add-display-name" className={labelClass}>
              Nama rombongan
            </label>
            <input
              id="add-display-name"
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Keluarga Bapak Ahmad"
              maxLength={120}
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="add-family-name" className={labelClass}>
              Keluarga / grup
            </label>
            <input
              id="add-family-name"
              type="text"
              value={familyName}
              onChange={(event) => setFamilyName(event.target.value)}
              placeholder="Keluarga Bapak H. Suryana"
              maxLength={120}
              list="family-name-options"
              autoComplete="off"
              spellCheck={false}
              className={`${inputClass} mt-1`}
            />
            <datalist id="family-name-options">
              {familyNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="add-phone" className={labelClass}>
              No HP / WhatsApp (opsional)
            </label>
            <input
              id="add-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0812-3456-7890"
              maxLength={24}
              autoComplete="off"
              className={`${inputClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="add-capacity" className={labelClass}>
              Kapasitas (orang)
            </label>
            <input
              id="add-capacity"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              value={capacity}
              onChange={(event) => setCapacity(event.target.value)}
              className={`${inputClass} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="add-status" className={labelClass}>
              Status undangan
            </label>
            <select
              id="add-status"
              value={status}
              onChange={(event) => setStatus(event.target.value === "inactive" ? "inactive" : "active")}
              className={`${inputClass} mt-1`}
            >
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={addBusy}
          className="h-11 w-full rounded-xl bg-[#2a2520] px-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e8] transition-colors hover:bg-[#3b342d] disabled:opacity-50 sm:w-auto"
        >
          {addBusy ? "Menyimpan…" : "Tambah tamu"}
        </button>
      </form>

      {addError ? (
        <p role="alert" className="mt-3 rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] text-[#b42318]">
          {addError}
        </p>
      ) : null}

      {created ? (
        <div
          role="status"
          className="mt-3 rounded-xl border border-[#bfd6c6] bg-[#eef6ef] px-3 py-3 text-[13px] text-[#234a35]"
        >
          <p className="font-medium">
            &ldquo;{created.displayName}&rdquo; ditambahkan · {created.familyName} · {created.capacity} orang
            {created.phone ? ` · WA ${created.phone}` : ""}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href={`/undangan/${created.token}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center rounded-lg border border-[#bfd6c6] bg-white px-3 text-[12px] font-medium text-[#234a35]"
            >
              Buka undangan
            </a>
            {created.phone && origin ? (
              <a
                href={buildWaLink(
                  created.phone,
                  buildInviteMessage(created.displayName, `${origin}/undangan/${created.token}`),
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center rounded-lg bg-[#1f7a4d] px-3 text-[12px] font-semibold text-white hover:bg-[#17603c]"
              >
                Kirim WA
              </a>
            ) : null}
            <button
              type="button"
              onClick={copyCreatedLink}
              className="inline-flex h-9 items-center rounded-lg border border-[#bfd6c6] bg-white px-3 text-[12px] font-medium text-[#234a35]"
            >
              {copied ? "Tersalin" : "Salin tautan"}
            </button>
          </div>
        </div>
      ) : null}

      <hr className="my-4 border-[#e6dfd4]" />

      <h3 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#5f564b]">
        Excel — template, import, export
      </h3>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#6f665b]">
        Unduh template, isi daftar tamu, lalu unggah kembali. Kolom: Nama Rombongan, Keluarga /
        Grup, Kapasitas, Status, No HP (opsional — dipakai tombol Kirim WA).
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <a href="/api/panitia/guests/template" className={secondaryButtonClass}>
          Unduh template (.xlsx)
        </a>
        <a href="/api/panitia/guests/export" className={secondaryButtonClass}>
          Export data tamu (.xlsx)
        </a>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label
          htmlFor="import-file"
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-dashed border-[#cfc6b8] bg-white px-4 text-[12px] font-medium text-[#5f564b] hover:border-[#2a2520]"
        >
          {file ? file.name : "Pilih file .xlsx"}
        </label>
        <input
          ref={fileInputRef}
          id="import-file"
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={handleFileChange}
          className="sr-only"
        />
        <button
          type="button"
          onClick={handleImport}
          disabled={!file || importBusy}
          className="h-11 rounded-xl bg-[#2a2520] px-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f6f1e8] transition-colors hover:bg-[#3b342d] disabled:opacity-50"
        >
          {importBusy ? "Mengimpor…" : "Import Excel"}
        </button>
      </div>

      {importError ? (
        <p role="alert" className="mt-3 rounded-lg bg-[#fdecea] px-3 py-2 text-[13px] text-[#b42318]">
          {importError}
        </p>
      ) : null}

      {importResult ? (
        <div
          role="status"
          className="mt-3 rounded-xl border border-[#bfd6c6] bg-[#eef6ef] px-3 py-3 text-[13px] text-[#234a35]"
        >
          <p className="font-medium">
            {importResult.added} tamu ditambahkan
            {importResult.skipped > 0 ? ` · ${importResult.skipped} dilewati (duplikat)` : ""}
            {importResult.invalidCount > 0 ? ` · ${importResult.invalidCount} baris tidak valid` : ""}
          </p>
          {importResult.invalidRows.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px]">
              {importResult.invalidRows.map((issue) => (
                <li key={`${issue.row}-${issue.message}`}>
                  Baris {issue.row}: {issue.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
