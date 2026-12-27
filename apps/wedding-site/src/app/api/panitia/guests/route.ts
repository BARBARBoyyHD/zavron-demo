import { NextResponse, type NextRequest } from "next/server";
import { clientIp, readSession } from "@/lib/intimate/auth";
import { createGuest } from "@/lib/intimate/guests";
import { jsonError, readJsonBody } from "@/lib/intimate/http";
import { rateLimit } from "@/lib/intimate/rate-limit";
import { createGuestSchema } from "@/lib/intimate/schemas";

export async function POST(request: NextRequest) {
  if (!(await readSession(request))) return jsonError(401, "unauthorized");

  const limit = rateLimit(`guests-write:${clientIp(request)}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const parsed = createGuestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid_request",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const subfamily = await createGuest(parsed.data);
  return NextResponse.json({ subfamily }, { status: 201 });
}
