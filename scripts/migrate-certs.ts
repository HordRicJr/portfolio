import { getClient } from "../src/lib/db/index";

async function main() {
  const c = getClient();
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
  console.log("certs table ok");
}

main();
