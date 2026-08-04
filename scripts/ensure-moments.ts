/**
 * One-shot: create moments table on Turso (uses .env.local).
 * Run: npx tsx scripts/ensure-moments.ts
 */
import { createClient } from "@libsql/client";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnvLocal() {
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([^#=]+)=(.*)$/);
      if (!m) continue;
      const key = m[1].trim();
      const val = m[2].trim();
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    /* no local env */
  }
}

async function main() {
  loadEnvLocal();

  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN");
    process.exit(1);
  }

  const client = createClient({ url, authToken });

  await client.execute(`
CREATE TABLE IF NOT EXISTS moments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  caption_fr TEXT DEFAULT '',
  caption_en TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  location TEXT,
  taken_at TEXT,
  sort_order INTEGER DEFAULT 0,
  published INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
)
`);

  console.log("moments table ready on Turso");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
