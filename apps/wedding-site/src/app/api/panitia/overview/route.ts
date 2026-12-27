import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/intimate/auth";
import { jsonError } from "@/lib/intimate/http";
import { getOverview } from "@/lib/intimate/repository";

export async function POST(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");
  return NextResponse.json(await getOverview());
}
