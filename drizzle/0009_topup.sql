CREATE TABLE IF NOT EXISTS topup_orders (
  code TEXT PRIMARY KEY,
  player TEXT NOT NULL,
  pack TEXT NOT NULL,
  amount INTEGER NOT NULL,
  gems INTEGER NOT NULL,
  bonus INTEGER NOT NULL,
  coins INTEGER NOT NULL,
  days INTEGER NOT NULL,
  daily INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'wait',
  created INTEGER NOT NULL,
  paid INTEGER,
  transfer TEXT
);
CREATE INDEX IF NOT EXISTS topup_by_player ON topup_orders(player, created DESC);
CREATE INDEX IF NOT EXISTS topup_by_status ON topup_orders(status, created DESC);
CREATE TABLE IF NOT EXISTS topup_transfers (
  id TEXT PRIMARY KEY,
  at INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  content TEXT NOT NULL,
  reference TEXT NOT NULL,
  code TEXT NOT NULL,
  state TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS topup_cards (
  player TEXT PRIMARY KEY,
  daily INTEGER NOT NULL,
  until INTEGER NOT NULL,
  claimed INTEGER NOT NULL
);
