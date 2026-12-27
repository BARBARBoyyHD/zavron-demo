import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/intimate/auth";
import { buildGuestExport } from "@/lib/intimate/excel";
import { listGuestsForExport } from "@/lib/intimate/guests";
import { jsonError } from "@/lib/intimate/http";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function GET(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");

  const rows = await listGuestsForExport();
  const buffer = await buildGuestExport(rows);
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": XLSX_MIME,
      "Content-Disposition": `attachment; filename="data-tamu-irpan-syafira-${stamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
