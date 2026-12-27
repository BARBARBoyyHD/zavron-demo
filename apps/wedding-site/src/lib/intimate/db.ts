import "server-only";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { INTIMATE_EVENT, SEED_FAMILIES } from "@/data/intimate-seed";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS event (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  venue TEXT NOT NULL,
  address TEXT NOT NULL,
  maps_query TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subfamilies (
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
);

CREATE INDEX IF NOT EXISTS idx_subfamilies_token ON subfamilies(invite_token);

CREATE TABLE IF NOT EXISTS check_in_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subfamily_id TEXT NOT NULL REFERENCES subfamilies(id),
  action TEXT NOT NULL,
  staff_id TEXT NOT NULL,
  people_count INTEGER NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS panitia_sessions (
  token_hash TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
`;

function seedIfEmpty(db: DatabaseSync): void {
  const existing = db.prepare("SELECT COUNT(*) AS count FROM event").get() as { count: number };
  if (existing.count > 0) return;

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      "INSERT INTO event (id, name, starts_at, venue, address, maps_query) VALUES (?, ?, ?, ?, ?, ?)",
    ).run(
      INTIMATE_EVENT.id,
      INTIMATE_EVENT.name,
      INTIMATE_EVENT.startsAt,
      INTIMATE_EVENT.venue,
      INTIMATE_EVENT.address,
      INTIMATE_EVENT.mapsQuery,
    );

    const insertFamily = db.prepare("INSERT INTO families (id, display_name) VALUES (?, ?)");
    const insertSubfamily = db.prepare(
      `INSERT INTO subfamilies (id, family_id, invite_token, display_name, phone, members, capacity, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    for (const family of SEED_FAMILIES) {
      insertFamily.run(family.id, family.displayName);
      for (const subfamily of family.subfamilies) {
        insertSubfamily.run(
          subfamily.id,
          family.id,
          randomBytes(18).toString("base64url"),
          subfamily.displayName,
          subfamily.phone ?? null,
          JSON.stringify(subfamily.members),
          subfamily.capacity,
          subfamily.status,
        );
      }
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

/** Adds columns introduced after the first schema version (existing DB files). */
function migrate(db: DatabaseSync): void {
  const columns = db.prepare("PRAGMA table_info(subfamilies)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "phone")) {
    db.exec("ALTER TABLE subfamilies ADD COLUMN phone TEXT");
  }
}

function openDatabase(): DatabaseSync {
  const file = process.env.INTIMATE_DB_PATH ?? path.join(process.cwd(), "data", "intimate.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  migrate(db);
  seedIfEmpty(db);
  return db;
}

const globalForDatabase = globalThis as unknown as { __intimateDb?: DatabaseSync };

/** One synchronous connection per server process (Next.js dev HMR safe). */
export function getDb(): DatabaseSync {
  if (!globalForDatabase.__intimateDb) {
    globalForDatabase.__intimateDb = openDatabase();
  }
  return globalForDatabase.__intimateDb;
}
