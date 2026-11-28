// ZERO-COST GUARD (static part) — runs in CI before every deploy. Fails when the deploy could cost money or exceed
// a free-plan limit. Official limits and our internal margins are documented in docs/ZERO-COST.md.
//   npx tsx scripts/check-budget.ts [dist]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
/** Cloudflare Workers Free: 20 000 static asset files per version, 25 MiB per file (developers.cloudflare.com/workers/platform/limits, checked 2026-11-28). */
export const CF_FREE_FILES = 20_000;
export const CF_FILE_MAX = 25 * 1024 * 1024;
/** Internal safety margins below the official limits. */
export const MAX_FILES = 19_000;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_DIST_BYTES = 600 * 1024 * 1024;

const errors: string[] = [];
const warn: string[] = [];

// 1. wrangler config: assets only. Any Worker code or binding could start billing on a paid account.
const cfgText = readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, '');
const cfg = JSON.parse(cfgText) as Record<string, unknown>;
const FORBIDDEN = ['main', 'd1_databases', 'kv_namespaces', 'r2_buckets', 'durable_objects', 'queues', 'services', 'ai', 'vectorize', 'hyperdrive', 'browser', 'workflows', 'analytics_engine_datasets', 'triggers', 'tail_consumers', 'send_email', 'mtls_certificates'];
for (const k of FORBIDDEN) if (k in cfg) errors.push(`wrangler.jsonc: "${k}" is not allowed (static assets only)`);
const assets = cfg.assets as Record<string, unknown> | undefined;
if (!assets || assets.directory !== './dist') errors.push('wrangler.jsonc: assets.directory must be ./dist');
if (assets && 'run_worker_first' in assets) errors.push('wrangler.jsonc: run_worker_first would invoke a Worker on every request');
if (assets && 'binding' in assets) errors.push('wrangler.jsonc: assets.binding implies Worker code');

// 2. Repository must be public (GitHub Actions minutes are free only for public repos on GitHub Free).
if (process.env.REPO_PRIVATE === 'true') errors.push('repository is private: Actions minutes would count against the shared 2 000 min/month');

// 3. Build output size and file count.
if (existsSync(dist)) {
  let files = 0;
  let bytes = 0;
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else {
        files++;
        bytes += st.size;
        if (st.size > MAX_FILE_BYTES) errors.push(`${p}: ${(st.size / 1048576).toFixed(1)} MiB > internal limit ${MAX_FILE_BYTES / 1048576} MiB (CF max ${CF_FILE_MAX / 1048576} MiB)`);
      }
    }
  };
  walk(dist);
  if (files > MAX_FILES) errors.push(`dist has ${files} files > internal limit ${MAX_FILES} (Workers Free: ${CF_FREE_FILES} per version)`);
  else if (files > MAX_FILES * 0.85) warn.push(`dist has ${files} files — over 85 % of the internal limit`);
  if (bytes > MAX_DIST_BYTES) errors.push(`dist is ${(bytes / 1048576).toFixed(0)} MiB > ${MAX_DIST_BYTES / 1048576} MiB`);
  console.log(`check-budget: dist ${files} files, ${(bytes / 1048576).toFixed(1)} MiB`);
}

for (const w of warn) console.log(`::warning::${w}`);
if (errors.length) {
  console.error(`check-budget FAILED:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log('check-budget: OK — static assets only, within free limits');
