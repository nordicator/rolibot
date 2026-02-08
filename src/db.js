const Database = require("better-sqlite3");

const db = new Database("rolibot.sqlite");
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS watches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  metric TEXT NOT NULL,          -- rap | value | best_price
  direction TEXT NOT NULL,       -- above | below
  target INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_value INTEGER,
  armed INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')*1000)
);

CREATE INDEX IF NOT EXISTS idx_watches_active ON watches(is_active, guild_id);
CREATE INDEX IF NOT EXISTS idx_watches_user ON watches(user_id, guild_id);
`);

// lightweight migration
const cols = db.prepare("PRAGMA table_info(watches)").all().map(r => r.name);
function addCol(name, ddl) { if (!cols.includes(name)) db.exec(`ALTER TABLE watches ADD COLUMN ${ddl};`); }
addCol("armed", "armed INTEGER NOT NULL DEFAULT 1");
addCol("created_at", "created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')*1000)");

module.exports = db;
