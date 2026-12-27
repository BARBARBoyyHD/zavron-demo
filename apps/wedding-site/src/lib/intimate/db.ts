import "server-only";
import { randomBytes } from "node:crypto";
import { INTIMATE_EVENT, SEED_FAMILIES } from "@/data/intimate-seed";
import { getBindings, type D1Database } from "./cf";

const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS event (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    starts_at TEXT NOT NULL,
    venue TEXT NOT NULL,
    address TEXT NOT NULL,
    maps_query TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS families (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS subfamilies (
    id TEXT PRIMARY KEY,
    family_id TEXT NOT NULL REFERENCES families(id),
    invite_token TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    phone TEXT,
    members TEXT NOT NULL DEFAULT '[]',
    capacity INTEGER NOT NULL CHECK (capacity >= 1),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    check_in_at TEXT,
    check_in_by TEXT,
    people_count INTEGER,
    note TEXT,
    override_approved_by TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_subfamilies_token ON subfamilies(invite_token)`,
  `CREATE TABLE IF NOT EXISTS check_in_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subfamily_id TEXT NOT NULL REFERENCES subfamilies(id),
    action TEXT NOT NULL,
    staff_id TEXT NOT NULL,
    people_count INTEGER NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS panitia_sessions (
    token_hash TEXT PRIMARY KEY,
    staff_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
];

function seedStatements(db: D1Database) {
  const statements = [
    db
      .prepare(
        "INSERT OR IGNORE INTO event (id, name, starts_at, venue, address, maps_query) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(
        INTIMATE_EVENT.id,
        INTIMATE_EVENT.name,
        INTIMATE_EVENT.startsAt,
        INTIMATE_EVENT.venue,
        INTIMATE_EVENT.address,
        INTIMATE_EVENT.mapsQuery,
      ),
  ];

  for (const family of SEED_FAMILIES) {
    statements.push(
      db
        .prepare("INSERT OR IGNORE INTO families (id, display_name) VALUES (?, ?)")
        .bind(family.id, family.displayName),
    );
    for (const subfamily of family.subfamilies) {
      statements.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO subfamilies
               (id, family_id, invite_token, display_name, phone, members, capacity, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            subfamily.id,
            family.id,
            randomBytes(18).toString("base64url"),
            subfamily.displayName,
            subfamily.phone ?? null,
            JSON.stringify(subfamily.members),
            subfamily.capacity,
            subfamily.status,
          ),
      );
    }
  }
  return statements;
}

/** Idempotent bootstrap: tables → optional phone migration → demo seed when empty. */
async function bootstrap(db: D1Database): Promise<void> {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));

  try {
    const columns = await db.prepare("PRAGMA table_info(subfamilies)").all<{ name: string }>();
    if (!columns.results?.some((column) => column.name === "phone")) {
      await db.prepare("ALTER TABLE subfamilies ADD COLUMN phone TEXT").run();
    }
  } catch {
    // PRAGMA unsupported or column already present — new databases get `phone` from SCHEMA.
  }

  const existing = await db.prepare("SELECT COUNT(*) AS count FROM event").first<{ count: number }>();
  if ((existing?.count ?? 0) > 0) return;

  await db.batch(seedStatements(db));
}

let bootstrapped = false;

/**
 * Per-isolate D1 handle; runs the idempotent bootstrap once per cold start. A plain
 * boolean (not a cached promise) is used on purpose: on Workers, awaiting a promise
 * created by an earlier request is dropped by the runtime.
 */
export async function getDb(): Promise<D1Database> {
  const { DB } = await getBindings();
  if (!DB) {
    throw new Error('D1 binding "DB" is missing. Add d1_databases to wrangler.jsonc.');
  }
  if (!bootstrapped) {
    await bootstrap(DB);
    bootstrapped = true;
  }
  return DB;
}
