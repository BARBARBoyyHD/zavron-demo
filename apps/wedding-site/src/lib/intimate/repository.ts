import "server-only";
import type { D1Database } from "./cf";
import { getDb } from "./db";
import { extractInviteToken } from "./format";
import type {
  CheckInRecord,
  GuestInvitationView,
  IntimateEvent,
  PanitiaOverview,
  RecentCheckIn,
  StaffSubfamilyView,
  SubfamilyStatus,
  ValidationResponse,
} from "./types";

type SubfamilyRow = {
  id: string;
  family_name: string;
  invite_token: string;
  display_name: string;
  phone: string | null;
  capacity: number;
  status: string;
  check_in_at: string | null;
  check_in_by: string | null;
  people_count: number | null;
  note: string | null;
  override_approved_by: string | null;
};

type EventRow = {
  id: string;
  name: string;
  starts_at: string;
  venue: string;
  address: string;
  maps_query: string;
};

type RecentRow = {
  display_name: string;
  family_name: string;
  check_in_at: string;
  check_in_by: string;
  people_count: number;
  override_approved_by: string | null;
};

const SUBFAMILY_SELECT = `
  SELECT s.id, f.display_name AS family_name, s.invite_token, s.display_name, s.phone, s.capacity, s.status,
         s.check_in_at, s.check_in_by, s.people_count, s.note, s.override_approved_by
  FROM subfamilies s
  JOIN families f ON f.id = s.family_id
`;

function mapCheckIn(row: SubfamilyRow): CheckInRecord | null {
  if (!row.check_in_at) return null;
  return {
    at: row.check_in_at,
    by: row.check_in_by ?? "-",
    peopleCount: row.people_count ?? 0,
    note: row.note,
    overrideApprovedBy: row.override_approved_by,
  };
}

function mapStatus(value: string): SubfamilyStatus {
  return value === "active" ? "active" : "inactive";
}

function mapSubfamily(row: SubfamilyRow): StaffSubfamilyView {
  return {
    token: row.invite_token,
    displayName: row.display_name,
    familyName: row.family_name,
    phone: row.phone ?? null,
    capacity: row.capacity,
    status: mapStatus(row.status),
    checkIn: mapCheckIn(row),
  };
}

async function findByToken(db: D1Database, token: string): Promise<SubfamilyRow | null> {
  return db
    .prepare(`${SUBFAMILY_SELECT} WHERE s.invite_token = ?`)
    .bind(token)
    .first<SubfamilyRow>();
}

export async function findGuestInvitation(token: string): Promise<GuestInvitationView | null> {
  if (!token) return null;
  const db = await getDb();
  const [event, row] = await Promise.all([
    db
      .prepare("SELECT id, name, starts_at, venue, address, maps_query FROM event LIMIT 1")
      .first<EventRow>(),
    findByToken(db, token),
  ]);
  if (!event || !row) return null;

  const eventView: IntimateEvent = {
    id: event.id,
    name: event.name,
    startsAt: event.starts_at,
    venue: event.venue,
    address: event.address,
    mapsQuery: event.maps_query,
  };

  return {
    token: row.invite_token,
    displayName: row.display_name,
    familyName: row.family_name,
    capacity: row.capacity,
    status: mapStatus(row.status),
    event: eventView,
  };
}

/**
 * Validate a scanned QR payload or manually entered code. The token is always
 * checked against the database — format alone never counts as valid (PRD §7).
 */
export async function validateInvitation(rawCode: string): Promise<ValidationResponse> {
  const token = extractInviteToken(rawCode);
  if (!token) return { status: "not_found" };

  const row = await findByToken(await getDb(), token);
  if (!row) return { status: "not_found" };

  const subfamily = mapSubfamily(row);
  if (subfamily.status !== "active") return { status: "inactive", subfamily };
  if (subfamily.checkIn) return { status: "checked_in", subfamily };
  return { status: "valid", subfamily };
}

export async function searchSubfamilies(query: string): Promise<StaffSubfamilyView[]> {
  const escaped = query.replace(/[\\%_]/g, (match) => `\\${match}`);
  const like = `%${escaped}%`;
  const result = await (await getDb())
    .prepare(
      `${SUBFAMILY_SELECT}
       WHERE s.display_name LIKE ? ESCAPE '\\' OR f.display_name LIKE ? ESCAPE '\\'
       ORDER BY f.display_name, s.display_name
       LIMIT 10`,
    )
    .bind(like, like)
    .all<SubfamilyRow>();
  return (result.results ?? []).map(mapSubfamily);
}

export type CheckInOutcome =
  | { ok: true; subfamily: StaffSubfamilyView }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "inactive"; subfamily: StaffSubfamilyView }
  | { ok: false; reason: "already_checked_in"; subfamily: StaffSubfamilyView }
  | { ok: false; reason: "needs_override"; subfamily: StaffSubfamilyView };

type CheckInInput = {
  rawToken: string;
  peopleCount: number;
  staffId: string;
  note?: string;
  overrideApprovedBy?: string;
};

/**
 * Single-use check-in (PRD §7, §14.10). D1 has no interactive transactions, so
 * atomicity comes from the guarded UPDATE (`WHERE check_in_at IS NULL`): only one
 * concurrent request can change the row; the rest re-read and report already_checked_in.
 */
export async function performCheckIn(input: CheckInInput): Promise<CheckInOutcome> {
  const token = extractInviteToken(input.rawToken);
  if (!token) return { ok: false, reason: "not_found" };

  const db = await getDb();
  const row = await findByToken(db, token);
  if (!row) return { ok: false, reason: "not_found" };

  const subfamily = mapSubfamily(row);
  if (subfamily.status !== "active") return { ok: false, reason: "inactive", subfamily };
  if (subfamily.checkIn) return { ok: false, reason: "already_checked_in", subfamily };
  if (input.peopleCount > subfamily.capacity && !input.overrideApprovedBy) {
    return { ok: false, reason: "needs_override", subfamily };
  }

  const checkedInAt = new Date().toISOString();
  const note = input.note?.trim() ? input.note.trim() : null;
  const update = await db
    .prepare(
      `UPDATE subfamilies
       SET check_in_at = ?, check_in_by = ?, people_count = ?, note = ?, override_approved_by = ?
       WHERE id = ? AND check_in_at IS NULL`,
    )
    .bind(
      checkedInAt,
      input.staffId,
      input.peopleCount,
      note,
      input.overrideApprovedBy ?? null,
      row.id,
    )
    .run();

  if (Number(update.meta.changes ?? 0) !== 1) {
    const latest = await findByToken(db, token);
    if (!latest) return { ok: false, reason: "not_found" };
    return { ok: false, reason: "already_checked_in", subfamily: mapSubfamily(latest) };
  }

  await db
    .prepare(
      `INSERT INTO check_in_audit (subfamily_id, action, staff_id, people_count, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      row.id,
      input.peopleCount > subfamily.capacity ? "check_in_override" : "check_in",
      input.staffId,
      input.peopleCount,
      note,
      checkedInAt,
    )
    .run();

  const updated = await findByToken(db, token);
  if (!updated) return { ok: false, reason: "not_found" };
  return { ok: true, subfamily: mapSubfamily(updated) };
}

export async function getOverview(): Promise<PanitiaOverview> {
  const db = await getDb();
  const [rowsResult, recentResult] = await Promise.all([
    db.prepare(`${SUBFAMILY_SELECT} ORDER BY f.display_name, s.display_name`).all<SubfamilyRow>(),
    db
      .prepare(
        `SELECT s.display_name, f.display_name AS family_name, s.check_in_at, s.check_in_by,
                s.people_count, s.override_approved_by
         FROM subfamilies s
         JOIN families f ON f.id = s.family_id
         WHERE s.check_in_at IS NOT NULL
         ORDER BY s.check_in_at DESC
         LIMIT 8`,
      )
      .all<RecentRow>(),
  ]);

  const invitations = (rowsResult.results ?? []).map(mapSubfamily);

  const summary = {
    subfamilies: invitations.length,
    capacity: invitations.reduce((total, item) => total + item.capacity, 0),
    checkedIn: invitations.filter((item) => item.checkIn).length,
    peopleCount: invitations.reduce((total, item) => total + (item.checkIn?.peopleCount ?? 0), 0),
    remaining: invitations.filter((item) => !item.checkIn).length,
  };

  const recent: RecentCheckIn[] = (recentResult.results ?? []).map((row) => ({
    displayName: row.display_name,
    familyName: row.family_name,
    at: row.check_in_at,
    by: row.check_in_by,
    peopleCount: row.people_count,
    overridden: Boolean(row.override_approved_by),
  }));

  return { summary, recent, invitations };
}
