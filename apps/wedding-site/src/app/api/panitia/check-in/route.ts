import { NextResponse, type NextRequest } from "next/server";
import { readSession, verifyPin } from "@/lib/intimate/auth";
import { jsonError, readJsonBody } from "@/lib/intimate/http";
import { performCheckIn, validateInvitation } from "@/lib/intimate/repository";
import { checkInSchema } from "@/lib/intimate/schemas";

export async function POST(request: NextRequest) {
  const session = await readSession(request);
  if (!session) return jsonError(401, "unauthorized");

  const parsed = checkInSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return jsonError(400, "invalid_request");
  const { token, peopleCount, note, reason, overridePin } = parsed.data;

  const current = await validateInvitation(token);
  if (current.status === "not_found" || !current.subfamily) {
    return jsonError(404, "not_found");
  }
  if (current.status === "inactive") {
    return jsonError(403, "inactive", { subfamily: current.subfamily });
  }
  if (current.status === "checked_in") {
    return jsonError(409, "already_checked_in", { subfamily: current.subfamily });
  }

  let overrideApprovedBy: string | undefined;
  let storedNote = note?.trim() || undefined;
  if (peopleCount > current.subfamily.capacity) {
    if (!overridePin?.trim()) return jsonError(403, "override_required");
    if (!(await verifyPin("koordinator", overridePin.trim()))) return jsonError(403, "override_denied");
    if (!reason || reason.trim().length < 3) return jsonError(400, "override_reason_required");
    overrideApprovedBy = "koordinator";
    storedNote = [note?.trim(), reason.trim()].filter(Boolean).join(" — ");
  }

  const outcome = await performCheckIn({
    rawToken: token,
    peopleCount,
    staffId: session.staffId,
    note: storedNote,
    overrideApprovedBy,
  });

  if (outcome.ok) {
    return NextResponse.json({ status: "checked_in", subfamily: outcome.subfamily });
  }

  switch (outcome.reason) {
    case "not_found":
      return jsonError(404, "not_found");
    case "inactive":
      return jsonError(403, "inactive", { subfamily: outcome.subfamily });
    case "already_checked_in":
      return jsonError(409, "already_checked_in", { subfamily: outcome.subfamily });
    case "needs_override":
      return jsonError(403, "override_required", { subfamily: outcome.subfamily });
  }
}
