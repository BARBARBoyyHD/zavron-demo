import { NextResponse, type NextRequest } from "next/server";
import { clientIp, readSession } from "@/lib/intimate/auth";
import { MAX_IMPORT_BYTES, parseGuestWorkbook } from "@/lib/intimate/excel";
import { importGuests } from "@/lib/intimate/guests";
import { jsonError } from "@/lib/intimate/http";
import { rateLimit } from "@/lib/intimate/rate-limit";

function isZipHeader(bytes: Buffer): boolean {
  return (
    bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
  );
}

export async function POST(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");

  const limit = rateLimit(`guests-import:${clientIp(request)}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(400, "invalid_request");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return jsonError(400, "file_required");
  if (file.size === 0) return jsonError(400, "file_empty");
  if (file.size > MAX_IMPORT_BYTES) return jsonError(413, "file_too_large");
  if (!file.name.toLowerCase().endsWith(".xlsx")) return jsonError(400, "invalid_file_type");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isZipHeader(bytes)) return jsonError(400, "invalid_file_type");

  const parsed = await parseGuestWorkbook(bytes);
  if (!parsed.ok) return jsonError(400, "invalid_workbook", { message: parsed.error });

  const summary = await importGuests(parsed.rows);
  return NextResponse.json({
    added: summary.added,
    skipped: summary.skipped,
    invalidCount: parsed.errors.length,
    invalidRows: parsed.errors.slice(0, 20),
  });
}
