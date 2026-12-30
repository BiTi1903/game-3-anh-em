CREATE TABLE IF NOT EXISTS player_blocks (
  owner TEXT NOT NULL,
  other TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  at INTEGER NOT NULL,
  PRIMARY KEY(owner,other)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS player_blocks_other ON player_blocks(other,owner);
CREATE TABLE IF NOT EXISTS player_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  reporter TEXT NOT NULL,
  target TEXT NOT NULL,
  reason INTEGER NOT NULL,
  place TEXT NOT NULL DEFAULT '',
  said TEXT NOT NULL DEFAULT '',
  closed INTEGER
);
CREATE INDEX IF NOT EXISTS player_reports_open ON player_reports(closed,id);
CREATE INDEX IF NOT EXISTS player_reports_reporter ON player_reports(reporter,at);
