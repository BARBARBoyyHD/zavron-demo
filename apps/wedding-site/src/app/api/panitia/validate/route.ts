import { NextResponse, type NextRequest } from "next/server";
import { readSession } from "@/lib/intimate/auth";
import { jsonError, readJsonBody } from "@/lib/intimate/http";
import { validateInvitation } from "@/lib/intimate/repository";
import { validateSchema } from "@/lib/intimate/schemas";

export async function POST(request: NextRequest) {
  if (!readSession(request)) return jsonError(401, "unauthorized");

  const parsed = validateSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonError(400, "invalid_request");

  return NextResponse.json(validateInvitation(parsed.data.code));
}
