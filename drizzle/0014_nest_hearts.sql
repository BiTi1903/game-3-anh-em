CREATE TABLE IF NOT EXISTS nest_hearts (
  week INTEGER NOT NULL,
  target TEXT NOT NULL,
  giver TEXT NOT NULL,
  day INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY(week,target,giver)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS nest_hearts_giver ON nest_hearts(giver,day);
