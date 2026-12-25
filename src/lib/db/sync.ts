/**
 * npm run db:sync              shows what would change
 * npm run db:sync -- --apply   writes it
 * Add --keep-cv to leave the résumé links alone, for a site that does not
 * serve public/cv yet.
 *
 * Works on TURSO_DATABASE_URL when it is set (also from .env.local), otherwise
 * on data/portfolio.db.
 */
import { mkdirSync } from "fs";
import { syncContent } from "./content";
import { readyDb } from "./index";

async function main() {
  const apply = process.argv.includes("--apply");
  const target = process.env.TURSO_DATABASE_URL;
  if (!target) mkdirSync("data", { recursive: true });
  console.log(`Database: ${target ? target.replace(/\?.*$/, "") : "data/portfolio.db (local)"}`);

  const report = await syncContent(await readyDb(), apply, {
    keepCv: process.argv.includes("--keep-cv"),
  });
  console.log(report.length > 0 ? report.join("\n") : "Already up to date.");
  if (report.length > 0) {
    console.log(apply ? "\nApplied." : "\nNothing was written. Add --apply to write these changes.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
