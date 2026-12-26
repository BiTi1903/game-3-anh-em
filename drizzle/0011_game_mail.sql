CREATE TABLE IF NOT EXISTS game_mail (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  send_id TEXT NOT NULL UNIQUE,
  recipient TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sent INTEGER NOT NULL,
  withdrawn INTEGER
);
CREATE INDEX IF NOT EXISTS mailbox ON game_mail(recipient,seq DESC) WHERE withdrawn IS NULL;
CREATE TABLE IF NOT EXISTS mail_reads (
  player TEXT NOT NULL,
  mail INTEGER NOT NULL,
  opened INTEGER NOT NULL,
  PRIMARY KEY(player,mail)
);
