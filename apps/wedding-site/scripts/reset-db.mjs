import { rmSync } from "node:fs";
import path from "node:path";

const cwd = process.cwd();

// Local D1 state used by `next dev` / `wrangler dev` (miniflare). The schema and demo
// seed are recreated automatically on the next request (see src/lib/intimate/db.ts).
const d1State = path.join(cwd, ".wrangler", "state", "v3", "d1");
rmSync(d1State, { recursive: true, force: true });

// Legacy node:sqlite file from before the D1 migration.
const legacy = path.join(cwd, "data", "intimate.db");
for (const suffix of ["", "-wal", "-shm"]) {
  rmSync(`${legacy}${suffix}`, { force: true });
}

console.log(
  `Removed local D1 state (${path.relative(cwd, d1State)}) — it is re-seeded on the next request.`,
);
