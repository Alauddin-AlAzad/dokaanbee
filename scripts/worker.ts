/**
 * Job runner: publishes scheduled posts when they are due.
 * Run it next to the web app:  npm run worker
 * (Or call /api/cron/publish every minute with CRON_SECRET instead.)
 */
import "dotenv/config";
import { runDuePosts } from "../src/server/publisher";

const EVERY_MS = Number(process.env.WORKER_INTERVAL_MS || 30_000);
let stopping = false;

async function tick() {
  try {
    const n = await runDuePosts(20);
    if (n) console.log(`${new Date().toISOString()} published ${n} post(s)`);
  } catch (e) {
    console.error("worker error:", e instanceof Error ? e.message : e);
  }
}

async function loop() {
  console.log(`Dokanbee worker started, checking every ${EVERY_MS / 1000}s`);
  while (!stopping) {
    await tick();
    if (process.argv.includes("--once")) break;
    await new Promise((r) => setTimeout(r, EVERY_MS));
  }
  process.exit(0);
}

for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { stopping = true; });
void loop();
