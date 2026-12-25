/** Fills a local database with src/content. Never deletes anything. */
import { mkdirSync } from "fs";
import { syncContent } from "./content";
import { readyDb } from "./index";

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  if (url && !url.startsWith("file:")) {
    throw new Error("db:seed is for a local database. Use db:sync for a remote one.");
  }
  mkdirSync("data", { recursive: true });
  const report = await syncContent(await readyDb(), true);
  console.log(report.length > 0 ? report.join("\n") : "Already up to date.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
