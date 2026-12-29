CREATE TABLE IF NOT EXISTS nest_links (
  owner TEXT NOT NULL,
  other TEXT NOT NULL,
  slot INTEGER,
  at INTEGER NOT NULL,
  PRIMARY KEY(owner,other)
) WITHOUT ROWID;
CREATE UNIQUE INDEX IF NOT EXISTS nest_links_slot ON nest_links(owner,slot);
CREATE TABLE IF NOT EXISTS nest_invites (
  giver TEXT NOT NULL,
  target TEXT NOT NULL,
  state TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY(giver,target)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS nest_invites_target ON nest_invites(target,state);
CREATE TABLE IF NOT EXISTS nest_link_turns (
  turn INTEGER PRIMARY KEY
);
