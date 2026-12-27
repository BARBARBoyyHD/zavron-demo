import "server-only";
import { randomBytes } from "node:crypto";
import type { D1Database, D1PreparedStatement } from "./cf";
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
async function findOrCreateFamily(
  db: D1Database,
  familyName: string,
): Promise<{ id: string; displayName: string }> {
  const name = familyName.trim().replace(/\s+/g, " ");
  const existing = await db
    .prepare("SELECT id, display_name FROM families WHERE lower(trim(display_name)) = lower(?)")
    .bind(name)
    .first<{ id: string; display_name: string }>();
  if (existing) return { id: existing.id, displayName: existing.display_name };

  const id = newId("fam");
  await db.prepare("INSERT INTO families (id, display_name) VALUES (?, ?)").bind(id, name).run();
  return { id, displayName: name };
}

const INSERT_SUBFAMILY = `INSERT INTO subfamilies
  (id, family_id, invite_token, display_name, phone, members, capacity, status)
  VALUES (?, ?, ?, ?, ?, '[]', ?, ?)`;

/** Manual add: creates a sub-family (guest group) with a fresh invite token. */
export async function createGuest(input: GuestInput): Promise<StaffSubfamilyView> {
  const db = await getDb();
  const family = await findOrCreateFamily(db, input.familyName);
  const token = newInviteToken();
  await db
    .prepare(INSERT_SUBFAMILY)
    .bind(
      newId("sub"),
      family.id,
      token,
      input.displayName.trim(),
      input.phone,
      input.capacity,
      input.status,
    )
    .run();
  return {
    token,
    displayName: input.displayName.trim(),
    familyName: family.displayName,
    phone: input.phone,
    capacity: input.capacity,
    status: input.status,
    checkIn: null,
  };
}

/**
 * Bulk import from Excel. Reads existing families/sub-families once, then sends
 * every insert in a single D1 batch (atomic); duplicates (same family + same
 * display name, case-insensitive) are skipped rather than erroring the file.
 */
export async function importGuests(inputs: readonly GuestInput[]): Promise<ImportSummary> {
  if (inputs.length === 0) return { added: 0, skipped: 0 };

  const db = await getDb();
  const [familiesResult, existingResult] = await Promise.all([
    db.prepare("SELECT id, display_name FROM families").all<{ id: string; display_name: string }>(),
    db
      .prepare("SELECT family_id, lower(trim(display_name)) AS name FROM subfamilies")
      .all<{ family_id: string; name: string }>(),
  ]);

  const familyByKey = new Map<string, string>();
  for (const row of familiesResult.results ?? []) {
    familyByKey.set(row.display_name.trim().toLowerCase(), row.id);
  }
  const existingKeys = new Set<string>();
  for (const row of existingResult.results ?? []) {
    existingKeys.add(`${row.family_id}::${row.name}`);
  }

  const statements: D1PreparedStatement[] = [];
  let added = 0;
  let skipped = 0;

  for (const input of inputs) {
    const familyName = input.familyName.trim().replace(/\s+/g, " ");
    const familyKey = familyName.toLowerCase();
    let familyId = familyByKey.get(familyKey);
    if (!familyId) {
      familyId = newId("fam");
      familyByKey.set(familyKey, familyId);
      statements.push(
        db.prepare("INSERT INTO families (id, display_name) VALUES (?, ?)").bind(familyId, familyName),
      );
    }

    const displayName = input.displayName.trim();
    const subKey = `${familyId}::${displayName.toLowerCase()}`;
    if (existingKeys.has(subKey)) {
      skipped += 1;
      continue;
    }
    existingKeys.add(subKey);
    statements.push(
      db
        .prepare(INSERT_SUBFAMILY)
        .bind(
          newId("sub"),
          familyId,
          newInviteToken(),
          displayName,
          input.phone,
          input.capacity,
          input.status,
        ),
    );
    added += 1;
  }

  if (statements.length > 0) await db.batch(statements);
  return { added, skipped };
}

/** Current guest groups in template column order — used for the Excel export. */
export async function listGuestsForExport(): Promise<GuestInput[]> {
  const result = await (await getDb())
    .prepare(
      `SELECT s.display_name, f.display_name AS family_name, s.phone, s.capacity, s.status
       FROM subfamilies s
       JOIN families f ON f.id = s.family_id
       ORDER BY f.display_name, s.display_name`,
    )
    .all<{
      display_name: string;
      family_name: string;
      phone: string | null;
      capacity: number;
      status: string;
    }>();

  return (result.results ?? []).map((row) => ({
    displayName: row.display_name,
    familyName: row.family_name,
    phone: row.phone ?? null,
    capacity: row.capacity,
    status: row.status === "inactive" ? "inactive" : "active",
  }));
}
