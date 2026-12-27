import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/intimate/auth";
import { jsonError, readJsonBody } from "@/lib/intimate/http";
import { searchSubfamilies } from "@/lib/intimate/repository";
import { searchSchema } from "@/lib/intimate/schemas";

export async function POST(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");

  const parsed = searchSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonError(400, "invalid_request");

  return NextResponse.json({ results: await searchSubfamilies(parsed.data.query) });
}
