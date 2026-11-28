// ZERO-COST GUARD (import configuration) — prints the effective import limits and fails on unsafe configuration.
//   npx tsx scripts/check-import-limits.ts
import { existsSync } from 'node:fs';
import { HARD_CAP, readLimits } from './imports/guard';
import { STATE_FILE, loadState } from './imports/state';

const l = readLimits();
const errors: string[] = [];
const raw = process.env;
for (const [k, cap] of [
  ['MAX_DAILY_CJ_REQUESTS', HARD_CAP.cjRequests],
  ['MAX_PRODUCTS_PER_IMPORT', HARD_CAP.products],
  ['MAX_IMPORT_MINUTES', HARD_CAP.minutes],
] as const) {
  const v = raw[k];
  if (v && !/^\d+$/.test(v)) errors.push(`${k}="${v}" is not a number`);
  else if (v && Number(v) > cap) errors.push(`${k}=${v} exceeds the hard cap ${cap} (it would be clamped — fix the variable)`);
}
console.log(`import: enabled=${l.importEnabled} dryRun=${l.dryRun} cj/day=${l.maxDailyCjRequests} products=${l.maxProductsPerImport} minutes=${l.maxImportMinutes}`);
if (existsSync(STATE_FILE)) {
  const s = loadState();
  const last = s.runs[s.runs.length - 1];
  console.log(`state: budget ${s.budget.date} cj=${s.budget.cj}; breakers ${JSON.stringify(s.breaker)}; last run ${last?.end ?? '–'} (${last?.errors.length ?? 0} errors)`);
}
if (errors.length) {
  console.error(`check-import-limits FAILED:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
