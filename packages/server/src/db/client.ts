import initSqlJs, { Database } from 'sql.js';
import { DATABASE_CONFIG } from '../config/database.js';
import { SCHEMA } from './schema.js';
import fs from 'fs';
import path from 'path';

let db: Database | null = null;
let sqlJs: Awaited<ReturnType<typeof initSqlJs>> | null = null;

export async function initDatabase(): Promise<Database> {
  if (db) {
    return db;
  }

  // Initialize sql.js
  sqlJs = await initSqlJs();

  // Ensure data directory exists
  const dataDir = path.dirname(DATABASE_CONFIG.filename);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Load existing database or create new one
  let buffer: Buffer | undefined;
  if (fs.existsSync(DATABASE_CONFIG.filename)) {
    buffer = fs.readFileSync(DATABASE_CONFIG.filename);
  }

  db = new sqlJs.Database(buffer);

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Initialize schema
  db.exec(SCHEMA);

  console.log(`✓ Database initialized at: ${DATABASE_CONFIG.filename}`);

  // Save database to file periodically
  startAutoSave();

  return db;
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function saveDatabase(): void {
  if (!db) return;

  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DATABASE_CONFIG.filename, buffer);

  if (process.env.NODE_ENV === 'development') {
    console.log('✓ Database saved to disk');
  }
}

export function closeDatabase(): void {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
    console.log('✓ Database connection closed');
  }
}

// Auto-save every 10 seconds in development, 30 seconds in production
let saveInterval: NodeJS.Timeout | null = null;

function startAutoSave(): void {
  const interval = process.env.NODE_ENV === 'production' ? 30000 : 10000;

  saveInterval = setInterval(() => {
    saveDatabase();
  }, interval);
}

export function stopAutoSave(): void {
  if (saveInterval) {
    clearInterval(saveInterval);
    saveInterval = null;
  }
}
