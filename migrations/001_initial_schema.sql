-- Reference relational schema migration for Epic Signs & Graphics
-- The local dev server uses atomic JSON storage in ./private_data/db.json
-- matching these exact entity shapes so Postgres/SQLite migration is 1:1.

CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('New', 'Reviewing', 'Quoted', 'Closed')),
  service TEXT NOT NULL,
  product TEXT,
  industry TEXT,
  source_path TEXT NOT NULL,
  project_fields_json TEXT NOT NULL,
  contact_fields_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS print_items (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  product TEXT NOT NULL,
  size_mode TEXT NOT NULL CHECK (size_mode IN ('preset', 'custom')),
  preset_size TEXT,
  width REAL,
  height REAL,
  units TEXT NOT NULL,
  options_json TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity >= 1),
  notes TEXT,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  object_key TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  verified_mime TEXT NOT NULL,
  byte_count INTEGER NOT NULL,
  processing_status TEXT NOT NULL CHECK (processing_status IN ('stored', 'rejected')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_events (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  administrator_id TEXT NOT NULL,
  action TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notification_events (
  id TEXT PRIMARY KEY,
  request_ref TEXT NOT NULL,
  adapter TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
