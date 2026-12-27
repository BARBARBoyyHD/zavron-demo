import "server-only";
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

function findByToken(token: string): SubfamilyRow | undefined {
  return getDb()
    .prepare(`${SUBFAMILY_SELECT} WHERE s.invite_token = ?`)
    .get(token) as SubfamilyRow | undefined;
}

export function findGuestInvitation(token: string): GuestInvitationView | null {
  if (!token) return null;
  const db = getDb();
  const event = db
    .prepare("SELECT id, name, starts_at, venue, address, maps_query FROM event LIMIT 1")
    .get() as EventRow | undefined;
  if (!event) return null;

  const row = findByToken(token);
  if (!row) return null;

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
export function validateInvitation(rawCode: string): ValidationResponse {
  const token = extractInviteToken(rawCode);
  if (!token) return { status: "not_found" };

  const row = findByToken(token);
  if (!row) return { status: "not_found" };

  const subfamily = mapSubfamily(row);
  if (subfamily.status !== "active") return { status: "inactive", subfamily };
  if (subfamily.checkIn) return { status: "checked_in", subfamily };
  return { status: "valid", subfamily };
}

export function searchSubfamilies(query: string): StaffSubfamilyView[] {
  const escaped = query.replace(/[\\%_]/g, (match) => `\\${match}`);
  const like = `%${escaped}%`;
  const rows = getDb()
    .prepare(
      `${SUBFAMILY_SELECT}
       WHERE s.display_name LIKE ? ESCAPE '\\' OR f.display_name LIKE ? ESCAPE '\\'
       ORDER BY f.display_name, s.display_name
       LIMIT 10`,
    )
    .all(like, like) as SubfamilyRow[];
  return rows.map(mapSubfamily);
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
 * Atomic single-use check-in (PRD §7, §14.10). `BEGIN IMMEDIATE` serialises
 * writers and the guarded UPDATE (`WHERE check_in_at IS NULL`) guarantees only
 * one scan can ever succeed, even with concurrent requests.
 */
export function performCheckIn(input: CheckInInput): CheckInOutcome {
  const token = extractInviteToken(input.rawToken);
  if (!token) return { ok: false, reason: "not_found" };

  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = findByToken(token);
    if (!row) {
      db.exec("ROLLBACK");
      return { ok: false, reason: "not_found" };
    }

    const subfamily = mapSubfamily(row);
    if (subfamily.status !== "active") {
      db.exec("ROLLBACK");
      return { ok: false, reason: "inactive", subfamily };
    }
    if (subfamily.checkIn) {
      db.exec("ROLLBACK");
      return { ok: false, reason: "already_checked_in", subfamily };
    }
    if (input.peopleCount > subfamily.capacity && !input.overrideApprovedBy) {
      db.exec("ROLLBACK");
      return { ok: false, reason: "needs_override", subfamily };
    }

    const checkedInAt = new Date().toISOString();
    const note = input.note?.trim() ? input.note.trim() : null;
    const update = db
      .prepare(
        `UPDATE subfamilies
         SET check_in_at = ?, check_in_by = ?, people_count = ?, note = ?, override_approved_by = ?
         WHERE id = ? AND check_in_at IS NULL`,
      )
      .run(
        checkedInAt,
        input.staffId,
        input.peopleCount,
        note,
        input.overrideApprovedBy ?? null,
        row.id,
      );

    if (Number(update.changes) !== 1) {
      db.exec("ROLLBACK");
      const latest = findByToken(token);
      if (!latest) return { ok: false, reason: "not_found" };
      return { ok: false, reason: "already_checked_in", subfamily: mapSubfamily(latest) };
    }

    db.prepare(
      `INSERT INTO check_in_audit (subfamily_id, action, staff_id, people_count, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      row.id,
      input.peopleCount > subfamily.capacity ? "check_in_override" : "check_in",
      input.staffId,
      input.peopleCount,
      note,
      checkedInAt,
    );

    db.exec("COMMIT");

    const updated = findByToken(token);
    if (!updated) return { ok: false, reason: "not_found" };
    return { ok: true, subfamily: mapSubfamily(updated) };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getOverview(): PanitiaOverview {
  const db = getDb();
  const rows = db
    .prepare(`${SUBFAMILY_SELECT} ORDER BY f.display_name, s.display_name`)
    .all() as SubfamilyRow[];
  const invitations = rows.map(mapSubfamily);

  const summary = {
    subfamilies: invitations.length,
    capacity: invitations.reduce((total, item) => total + item.capacity, 0),
    checkedIn: invitations.filter((item) => item.checkIn).length,
    peopleCount: invitations.reduce((total, item) => total + (item.checkIn?.peopleCount ?? 0), 0),
    remaining: invitations.filter((item) => !item.checkIn).length,
  };

  const recentRows = db
    .prepare(
      `SELECT s.display_name, f.display_name AS family_name, s.check_in_at, s.check_in_by,
              s.people_count, s.override_approved_by
       FROM subfamilies s
       JOIN families f ON f.id = s.family_id
       WHERE s.check_in_at IS NOT NULL
       ORDER BY s.check_in_at DESC
       LIMIT 8`,
    )
    .all() as RecentRow[];

  const recent: RecentCheckIn[] = recentRows.map((row) => ({
    displayName: row.display_name,
    familyName: row.family_name,
    at: row.check_in_at,
    by: row.check_in_by,
    peopleCount: row.people_count,
    overridden: Boolean(row.override_approved_by),
  }));

  return { summary, recent, invitations };
}
