/** Creates the missing tables and columns listed in ./index. Safe to run again. */
import { mkdirSync } from "fs";
import { readyDb } from "./index";

async function main() {
  const target = process.env.TURSO_DATABASE_URL;
  if (!target) mkdirSync("data", { recursive: true });
  console.log(`Database: ${target ? target.replace(/\?.*$/, "") : "data/portfolio.db (local)"}`);
  await readyDb();
  console.log("Schema up to date.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
