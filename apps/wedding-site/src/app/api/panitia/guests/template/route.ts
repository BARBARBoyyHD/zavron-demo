import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/intimate/auth";
import { buildGuestTemplate } from "@/lib/intimate/excel";
import { jsonError } from "@/lib/intimate/http";

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function GET(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");

  const buffer = await buildGuestTemplate();
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": XLSX_MIME,
      "Content-Disposition": 'attachment; filename="template-tamu-irpan-syafira.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
