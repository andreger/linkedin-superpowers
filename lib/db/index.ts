import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "fs";
import path from "path";
import * as schema from "./schema";

const databasePath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db");

const dir = path.dirname(databasePath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const sqlite = new Database(databasePath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, { schema });

export function initDb() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS presentations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      topic TEXT NOT NULL,
      description TEXT,
      audience TEXT,
      slide_count INTEGER NOT NULL DEFAULT 6,
      presentation_style_id TEXT NOT NULL DEFAULT 'linkedin-carousel',
      status TEXT NOT NULL DEFAULT 'pending',
      outline TEXT,
      slides TEXT,
      google_slides_id TEXT,
      google_slides_url TEXT,
      error_message TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS google_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      access_token TEXT NOT NULL,
      refresh_token TEXT,
      expiry_date INTEGER,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);

  const presentationColumns = sqlite.pragma("table_info(presentations)") as {
    name: string;
  }[];
  if (!presentationColumns.some((column) => column.name === "presentation_style_id")) {
    sqlite.exec(`
      ALTER TABLE presentations
      ADD COLUMN presentation_style_id TEXT NOT NULL DEFAULT 'linkedin-carousel';
    `);
  }
}
