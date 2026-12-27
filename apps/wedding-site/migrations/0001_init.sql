-- D1 schema for zavron-undangan (undangan digital intimate).
-- The app also bootstraps this idempotently on first request; applying this file
-- explicitly keeps remote D1 in sync: wrangler d1 execute DB --remote --file=./migrations/0001_init.sql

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
