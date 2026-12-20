// Runs the SQL files in db/migrations in filename order. Tables use IF NOT EXISTS, so reruns are safe.

import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";

const dir = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(dir, "migrations");
const files = (await readdir(migrationsDir))
  .filter((name) => name.endsWith(".sql"))
  .sort();

for (const file of files) {
  const sql = await readFile(join(migrationsDir, file), "utf8");
  const statements = sql
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }
}

await pool.end();
console.log(`Applied ${files.length} migration file(s).`);
