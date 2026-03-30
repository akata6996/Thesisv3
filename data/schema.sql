PRAGMA journal_mode=WAL;

CREATE TABLE IF NOT EXISTS nodes (
  node_id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  session_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','INTERRUPTED','CONCLUDED')),
  admitted INTEGER NOT NULL DEFAULT 0,
  rejected INTEGER NOT NULL DEFAULT 0,
  last_seen TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS verification_logs (
  record_id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  admission TEXT NOT NULL CHECK (admission IN ('ACCEPT','REJECT')),
  reason TEXT,
  seq INTEGER NOT NULL,
  owner TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (node_id) REFERENCES nodes(node_id)
);

CREATE TABLE IF NOT EXISTS enrollments (
  receipt_id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  owner TEXT NOT NULL,
  sensor_type TEXT NOT NULL,
  enrolled_at TEXT NOT NULL DEFAULT (datetime('now'))
);
