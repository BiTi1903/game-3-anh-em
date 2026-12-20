CREATE TABLE IF NOT EXISTS admin_devices (
  fingerprint TEXT PRIMARY KEY,
  approved INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  device TEXT NOT NULL,
  target TEXT NOT NULL,
  revision INTEGER NOT NULL,
  summary TEXT NOT NULL,
  snapshot TEXT,
  UNIQUE(target, revision)
);
