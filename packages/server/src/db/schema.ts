export const SCHEMA = `
-- Sessions (anonymous play)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL
);

-- Characters
CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  name TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  experience INTEGER NOT NULL DEFAULT 0,

  -- Stats
  strength INTEGER NOT NULL,
  dexterity INTEGER NOT NULL,
  vitality INTEGER NOT NULL,
  intelligence INTEGER NOT NULL,

  -- Combat stats
  current_health INTEGER NOT NULL,
  max_health INTEGER NOT NULL,
  attack INTEGER NOT NULL,
  defense INTEGER NOT NULL,
  critical_chance INTEGER NOT NULL,

  -- Resources
  gold INTEGER NOT NULL DEFAULT 0,
  action_points INTEGER NOT NULL DEFAULT 200,
  last_action_point_recovery TEXT,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory_items (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL,
  item_data TEXT NOT NULL,
  slot_index INTEGER,

  FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

-- Equipment
CREATE TABLE IF NOT EXISTS equipped_items (
  character_id TEXT NOT NULL,
  slot TEXT NOT NULL,
  item_data TEXT NOT NULL,

  PRIMARY KEY (character_id, slot),
  FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

-- Dungeon progress
CREATE TABLE IF NOT EXISTS dungeon_progress (
  character_id TEXT PRIMARY KEY,
  floor_number INTEGER NOT NULL,
  steps_completed INTEGER NOT NULL DEFAULT 0,
  total_steps INTEGER NOT NULL,
  encounter_log TEXT NOT NULL,

  FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_characters_session_id ON characters(session_id);
CREATE INDEX IF NOT EXISTS idx_inventory_character_id ON inventory_items(character_id);
CREATE INDEX IF NOT EXISTS idx_equipped_character_id ON equipped_items(character_id);
`;
