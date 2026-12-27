import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  clearLoginFailures,
  clientIp,
  createSessionToken,
  loginRateLimit,
  recordLoginFailure,
  sessionCookieOptions,
  verifyPin,
} from "@/lib/intimate/auth";
import { readJsonBody } from "@/lib/intimate/http";
import { loginSchema } from "@/lib/intimate/schemas";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limit = loginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const parsed = loginSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!(await verifyPin("panitia", parsed.data.pin))) {
    recordLoginFailure(ip);
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  clearLoginFailures(ip);
  const response = NextResponse.json({ staffId: parsed.data.staffId });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(parsed.data.staffId), sessionCookieOptions());
  return response;
}
