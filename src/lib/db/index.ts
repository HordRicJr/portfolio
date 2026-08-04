import path from "path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

function getDbUrl() {
  if (process.env.TURSO_DATABASE_URL) {
    return process.env.TURSO_DATABASE_URL;
  }
  // Absolute path — Next.js cwd can vary under turbopack
  const file = path.resolve(process.cwd(), "data", "portfolio.db").replace(/\\/g, "/");
  return `file:${file}`;
}

let client: Client | null = null;
let migrated = false;

async function softMigrate(c: Client) {
  if (migrated) return;
  migrated = true;
  const alters = [
    "ALTER TABLE profile ADD COLUMN cv_fr TEXT DEFAULT ''",
    "ALTER TABLE profile ADD COLUMN cv_en TEXT DEFAULT ''",
    "ALTER TABLE profile ADD COLUMN cv_pdf_url TEXT",
    "ALTER TABLE profile ADD COLUMN cv_pdf_url_fr TEXT",
    "ALTER TABLE profile ADD COLUMN cv_pdf_url_en TEXT",
  ];
  for (const sql of alters) {
    try {
      await c.execute(sql);
    } catch {
      /* column exists */
    }
  }
  try {
    await c.execute(`
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  issuer TEXT,
  year TEXT,
  file_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
)`);
  } catch {
    /* exists */
  }
}

export function getClient() {
  if (!client) {
    client = createClient({
      url: getDbUrl(),
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    void softMigrate(client);
  }
  return client;
}

export function getDb() {
  const c = getClient();
  void softMigrate(c);
  return drizzle(c, { schema });
}

export type Database = ReturnType<typeof getDb>;
