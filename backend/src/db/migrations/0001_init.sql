CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (current_timestamp)
);

CREATE TABLE IF NOT EXISTS garmin_connections (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  garmin_user_id TEXT NOT NULL,
  access_token TEXT NOT NULL,
  access_token_secret TEXT NOT NULL,
  connected_at TEXT NOT NULL DEFAULT (current_timestamp),
  revoked_at TEXT
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  garmin_activity_id TEXT NOT NULL,
  sport_type TEXT NOT NULL,
  distance_meters REAL NOT NULL,
  duration_seconds INTEGER NOT NULL,
  avg_heart_rate INTEGER,
  start_time TEXT NOT NULL,
  raw_payload TEXT NOT NULL,
  xp_awarded INTEGER NOT NULL,
  coins_awarded INTEGER NOT NULL,
  processed_at TEXT NOT NULL DEFAULT (current_timestamp)
);
CREATE UNIQUE INDEX IF NOT EXISTS activities_user_garmin_activity_unique
  ON activities(user_id, garmin_activity_id);

CREATE TABLE IF NOT EXISTS xp_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  activity_id TEXT REFERENCES activities(id),
  delta_xp INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (current_timestamp)
);

CREATE TABLE IF NOT EXISTS coin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  activity_id TEXT REFERENCES activities(id),
  delta_coins INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (current_timestamp)
);

CREATE TABLE IF NOT EXISTS user_progression (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  total_xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  coin_balance INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS shop_items (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price_coins INTEGER NOT NULL,
  asset_key TEXT NOT NULL,
  rarity TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  shop_item_id TEXT NOT NULL REFERENCES shop_items(id),
  acquired_at TEXT NOT NULL DEFAULT (current_timestamp)
);
CREATE UNIQUE INDEX IF NOT EXISTS inventory_user_item_unique
  ON inventory(user_id, shop_item_id);

CREATE TABLE IF NOT EXISTS avatar_state (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  equipped_hat_id TEXT REFERENCES shop_items(id),
  equipped_outfit_id TEXT REFERENCES shop_items(id),
  equipped_background_id TEXT REFERENCES shop_items(id),
  equipped_accessory_id TEXT REFERENCES shop_items(id)
);
