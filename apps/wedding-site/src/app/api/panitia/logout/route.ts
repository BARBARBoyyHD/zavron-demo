import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, revokeSessionToken } from "@/lib/intimate/auth";

export async function POST(request: NextRequest) {
  await revokeSessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
