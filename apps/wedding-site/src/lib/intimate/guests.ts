import "server-only";
import { randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDb } from "./db";
import type { StaffSubfamilyView, SubfamilyStatus } from "./types";

export type GuestInput = {
  displayName: string;
  familyName: string;
  /** Optional WhatsApp number (normalized) for the panitia "Kirim WA" button. */
  phone: string | null;
  capacity: number;
  status: SubfamilyStatus;
};

export type ImportSummary = {
  added: number;
  skipped: number;
};

function newId(prefix: string): string {
  return `${prefix}-${randomBytes(5).toString("hex")}`;
}

function newInviteToken(): string {
  return randomBytes(18).toString("base64url");
}

/** Case/space-insensitive family lookup; creates the family row when missing. */
function findOrCreateFamily(
  db: DatabaseSync,
  familyName: string,
): { id: string; displayName: string } {
  const name = familyName.trim().replace(/\s+/g, " ");
  const existing = db
    .prepare("SELECT id, display_name FROM families WHERE lower(trim(display_name)) = lower(?)")
    .get(name) as { id: string; display_name: string } | undefined;
  if (existing) return { id: existing.id, displayName: existing.display_name };

  const id = newId("fam");
  db.prepare("INSERT INTO families (id, display_name) VALUES (?, ?)").run(id, name);
  return { id, displayName: name };
}

/** Manual add: creates a sub-family (guest group) with a fresh invite token. */
export function createGuest(input: GuestInput): StaffSubfamilyView {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const family = findOrCreateFamily(db, input.familyName);
    const token = newInviteToken();
    db.prepare(
      `INSERT INTO subfamilies (id, family_id, invite_token, display_name, phone, members, capacity, status)
       VALUES (?, ?, ?, ?, ?, '[]', ?, ?)`,
    ).run(
      newId("sub"),
      family.id,
      token,
      input.displayName.trim(),
      input.phone,
      input.capacity,
      input.status,
    );
    db.exec("COMMIT");
    return {
      token,
      displayName: input.displayName.trim(),
      familyName: family.displayName,
      phone: input.phone,
      capacity: input.capacity,
      status: input.status,
      checkIn: null,
    };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/**
 * Bulk import from Excel. One transaction; duplicates (same family + same
 * display name, case-insensitive) are skipped rather than erroring the file.
 */
export function importGuests(inputs: readonly GuestInput[]): ImportSummary {
  if (inputs.length === 0) return { added: 0, skipped: 0 };

  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const exists = db.prepare(
      "SELECT 1 FROM subfamilies WHERE family_id = ? AND lower(trim(display_name)) = lower(?)",
    );
    const insert = db.prepare(
      `INSERT INTO subfamilies (id, family_id, invite_token, display_name, phone, members, capacity, status)
       VALUES (?, ?, ?, ?, ?, '[]', ?, ?)`,
    );

    let added = 0;
    let skipped = 0;
    for (const input of inputs) {
      const family = findOrCreateFamily(db, input.familyName);
      if (exists.get(family.id, input.displayName.trim())) {
        skipped += 1;
        continue;
      }
      insert.run(
        newId("sub"),
        family.id,
        newInviteToken(),
        input.displayName.trim(),
        input.phone,
        input.capacity,
        input.status,
      );
      added += 1;
    }
    db.exec("COMMIT");
    return { added, skipped };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** Current guest groups in template column order — used for the Excel export. */
export function listGuestsForExport(): GuestInput[] {
  const rows = getDb()
    .prepare(
      `SELECT s.display_name, f.display_name AS family_name, s.phone, s.capacity, s.status
       FROM subfamilies s
       JOIN families f ON f.id = s.family_id
       ORDER BY f.display_name, s.display_name`,
    )
    .all() as {
    display_name: string;
    family_name: string;
    phone: string | null;
    capacity: number;
    status: string;
  }[];

  return rows.map((row) => ({
    displayName: row.display_name,
    familyName: row.family_name,
    phone: row.phone ?? null,
    capacity: row.capacity,
    status: row.status === "inactive" ? "inactive" : "active",
  }));
}
