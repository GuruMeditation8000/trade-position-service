import "dotenv/config";
import { db, pool } from "./index.js";
import { trades } from "./schema.js";
import { SEED_TRADES } from "./seedData.js";

async function main() {
  await db.insert(trades).values(SEED_TRADES).onConflictDoNothing();
  console.log("Seed completed (skipped rows that already exist).");
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
