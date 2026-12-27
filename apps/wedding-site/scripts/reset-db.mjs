import { rmSync } from "node:fs";
import path from "node:path";

const file = process.env.INTIMATE_DB_PATH ?? path.join(process.cwd(), "data", "intimate.db");

for (const suffix of ["", "-wal", "-shm"]) {
  rmSync(`${file}${suffix}`, { force: true });
}

console.log(`Removed ${path.relative(process.cwd(), file)} — it is re-seeded on the next request.`);
