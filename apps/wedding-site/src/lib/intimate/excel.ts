import "server-only";
import ExcelJS from "exceljs";
import type { GuestInput } from "./guests";
import { normalizePhone } from "./phone";
import type { SubfamilyStatus } from "./types";

export const GUEST_SHEET = "Daftar Tamu";
export const MAX_IMPORT_ROWS = 500;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

const HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF143229" },
};
const BORDER: Partial<ExcelJS.Borders> = {
  bottom: { style: "thin", color: { argb: "FFD9D2C4" } },
};

const columns: { header: string; key: keyof GuestInput; width: number }[] = [
  { header: "Nama Rombongan", key: "displayName", width: 40 },
  { header: "Keluarga / Grup", key: "familyName", width: 40 },
  { header: "Kapasitas", key: "capacity", width: 12 },
  { header: "Status", key: "status", width: 14 },
  { header: "No HP (opsional)", key: "phone", width: 22 },
];

function styleSheet(sheet: ExcelJS.Worksheet, rowCount: number): void {
  sheet.columns = columns.map((column) => ({
    header: column.header,
    key: column.key,
    width: column.width,
  }));

  const header = sheet.getRow(1);
  header.height = 26;
  header.eachCell((cell) => {
    cell.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
    cell.fill = HEADER_FILL;
    cell.alignment = { vertical: "middle", horizontal: "left" };
  });

  for (let rowNumber = 2; rowNumber <= rowCount; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    row.getCell("capacity").numFmt = "0";
    row.getCell("capacity").alignment = { horizontal: "left" };
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = BORDER;
    });
  }
}

function addGuidanceSheet(workbook: ExcelJS.Workbook): void {
  const sheet = workbook.addWorksheet("Petunjuk");
  sheet.columns = [
    { key: "label", width: 24 },
    { key: "text", width: 76 },
  ];

  const lines: [string, string][] = [
    ["Cara pakai", "Isi sheet \"Daftar Tamu\" mulai baris 2, lalu unggah file ini di halaman Panitia → Tambah tamu → Import Excel."],
    ["Nama Rombongan", "Wajib. Nama sapaan di undangan, mis. \"Keluarga Bapak Ahmad\"."],
    ["Keluarga / Grup", "Wajib. Nama keluarga besar, mis. \"Keluarga Bapak H. Suryana\". Nama yang sama digabung otomatis."],
    ["Kapasitas", "Wajib. Jumlah orang (angka bulat 1–50)."],
    ["Status", "Opsional: active atau inactive. Kosong dianggap active."],
    ["No HP (opsional)", "Nomor WhatsApp tamu, mis. 0812-3456-7890 atau +62 812-3456-7890. Dipakai tombol \"Kirim WA\" di halaman Panitia."],
    ["Duplikat", "Baris dengan nama rombongan + keluarga yang sudah ada akan dilewati (tidak ditimpa)."],
    ["Contoh", "Keluarga Bapak Ahmad | Keluarga Besar Bapak H. Suryana | 4 | active | 0812-3456-7890"],
    ["Batas", `${MAX_IMPORT_ROWS} baris per file, maksimal 2 MB, format .xlsx.`],
  ];

  lines.forEach(([label, text], index) => {
    const row = sheet.getRow(index + 1);
    row.getCell("label").value = label;
    row.getCell("text").value = text;
    row.getCell("label").font = { bold: true, size: 11, color: { argb: "FF2A2520" } };
    row.getCell("text").font = { size: 11, color: { argb: "FF3B342D" } };
    row.getCell("text").alignment = { wrapText: true, vertical: "top" };
    row.height = 20;
  });
}

/** Blank, pre-validated workbook the couple downloads, fills and re-uploads. */
export async function buildGuestTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Zavron";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(GUEST_SHEET, {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  const blankRows = 200;
  styleSheet(sheet, blankRows + 1);

  for (let rowNumber = 2; rowNumber <= blankRows + 1; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    row.getCell("capacity").dataValidation = {
      type: "whole",
      operator: "between",
      allowBlank: false,
      showErrorMessage: true,
      formulae: [1, 50],
      errorTitle: "Kapasitas",
      error: "Isi angka bulat 1–50.",
    };
    row.getCell("status").dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"active,inactive"'],
      showErrorMessage: true,
      errorTitle: "Status",
      error: "Pilih active atau inactive.",
    };
  }

  addGuidanceSheet(workbook);
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}

/** Current guest list in the same column layout, so it can be edited and re-imported. */
export async function buildGuestExport(rows: readonly GuestInput[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Zavron";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(GUEST_SHEET, {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  styleSheet(sheet, rows.length + 1);
  rows.forEach((row, index) => {
    const sheetRow = sheet.getRow(index + 2);
    sheetRow.getCell("displayName").value = row.displayName;
    sheetRow.getCell("familyName").value = row.familyName;
    sheetRow.getCell("capacity").value = row.capacity;
    sheetRow.getCell("status").value = row.status;
    sheetRow.getCell("phone").value = row.phone ?? "";
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}

export type GuestParseResult =
  | {
      ok: true;
      rows: GuestInput[];
      errors: { row: number; message: string }[];
    }
  | { ok: false; error: string };

const HEADER_ALIASES: Record<"displayName" | "familyName" | "capacity" | "status" | "phone", string[]> = {
  displayName: ["namarombongan", "namatamu", "rombongan", "subfamily", "nama"],
  familyName: ["keluargagrup", "keluarga", "grup", "group", "family", "keluargabesar"],
  capacity: ["kapasitas", "jumlah", "jumlahorang", "orang"],
  status: ["status", "aktif"],
  phone: ["nohpopsional", "nohp", "nomorhp", "nomorwa", "whatsapp", "nowa", "wa", "telepon", "phone", "hp"],
};

function normalizeHeader(value: ExcelJS.CellValue): string {
  return cellText(value).toLowerCase().replace(/[^a-z]/g, "");
}

function cellText(value: ExcelJS.CellValue): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") {
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join("").trim();
    }
    if ("text" in value && typeof value.text === "string") return value.text.trim();
    if ("result" in value) return cellText(value.result as ExcelJS.CellValue);
    if ("error" in value) return "";
    return "";
  }
  return String(value).trim();
}

function parseStatus(raw: string): SubfamilyStatus | null {
  const value = raw.trim().toLowerCase();
  if (!value || value === "active" || value === "aktif") return "active";
  if (value === "inactive" || value === "nonaktif" || value === "non aktif") return "inactive";
  return null;
}

/** Parses an uploaded .xlsx into validated guest rows; bad rows are reported, not inserted. */
export async function parseGuestWorkbook(data: Buffer): Promise<GuestParseResult> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(data as unknown as ExcelJS.Buffer);
  } catch {
    return { ok: false, error: "File tidak dapat dibaca. Pastikan format .xlsx." };
  }

  const sheet = workbook.getWorksheet(GUEST_SHEET) ?? workbook.worksheets[0];
  if (!sheet) return { ok: false, error: "File tidak memiliki sheet." };

  const headerRow = sheet.getRow(1);
  const headerIndex: Partial<Record<keyof typeof HEADER_ALIASES, number>> = {};
  headerRow.eachCell((cell, colNumber) => {
    const normalized = normalizeHeader(cell.value);
    for (const key of Object.keys(HEADER_ALIASES) as (keyof typeof HEADER_ALIASES)[]) {
      if (!headerIndex[key] && HEADER_ALIASES[key].includes(normalized)) {
        headerIndex[key] = colNumber;
      }
    }
  });

  const missing = (["displayName", "familyName", "capacity"] as const).filter(
    (key) => !headerIndex[key],
  );
  if (missing.length > 0) {
    return {
      ok: false,
      error:
        "Header tidak dikenali. Gunakan template terbaru (kolom: Nama Rombongan, Keluarga / Grup, Kapasitas, Status).",
    };
  }

  const rows: GuestInput[] = [];
  const errors: { row: number; message: string }[] = [];
  const lastRow = Math.min(sheet.rowCount, MAX_IMPORT_ROWS + 1);

  for (let rowNumber = 2; rowNumber <= lastRow; rowNumber += 1) {
    const row = sheet.getRow(rowNumber);
    const get = (col?: number) => (col ? cellText(row.getCell(col).value) : "");
    const displayName = get(headerIndex.displayName).replace(/\s+/g, " ");
    const familyName = get(headerIndex.familyName).replace(/\s+/g, " ");
    const capacityRaw = get(headerIndex.capacity);
    const statusRaw = get(headerIndex.status);
    const phoneRaw = get(headerIndex.phone);

    if (!displayName && !familyName && !capacityRaw && !statusRaw && !phoneRaw) continue;

    if (displayName.length < 2 || displayName.length > 120) {
      errors.push({ row: rowNumber, message: "Nama rombongan wajib diisi (2–120 karakter)." });
      continue;
    }
    if (familyName.length < 2 || familyName.length > 120) {
      errors.push({ row: rowNumber, message: "Keluarga / grup wajib diisi (2–120 karakter)." });
      continue;
    }
    const capacity = Number(capacityRaw.replace(",", "."));
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50) {
      errors.push({ row: rowNumber, message: "Kapasitas harus angka bulat 1–50." });
      continue;
    }
    const status = parseStatus(statusRaw);
    if (!status) {
      errors.push({ row: rowNumber, message: "Status harus active atau inactive." });
      continue;
    }

    let phone: string | null = null;
    if (phoneRaw) {
      phone = normalizePhone(phoneRaw);
      if (!phone) {
        errors.push({ row: rowNumber, message: "No HP harus 8–15 digit angka." });
        continue;
      }
    }

    rows.push({ displayName, familyName, phone, capacity, status });
  }

  if (rows.length === 0 && errors.length === 0) {
    return { ok: false, error: "Tidak ada baris data di file. Isi mulai baris 2." };
  }
  if (rows.length > MAX_IMPORT_ROWS) {
    return { ok: false, error: `Maksimal ${MAX_IMPORT_ROWS} baris per file.` };
  }

  return { ok: true, rows, errors };
}
