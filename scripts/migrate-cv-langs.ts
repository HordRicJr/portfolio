import { getClient } from "../src/lib/db/index";

async function main() {
  const c = getClient();
  for (const sql of [
    "ALTER TABLE profile ADD COLUMN cv_pdf_url_fr TEXT",
    "ALTER TABLE profile ADD COLUMN cv_pdf_url_en TEXT",
  ]) {
    try {
      await c.execute(sql);
      console.log("ok", sql);
    } catch {
      console.log("skip", sql);
    }
  }
}

main();
