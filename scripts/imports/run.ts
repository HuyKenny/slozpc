// Nightly import: budget check → feeds → CJ enrichment → state. Never deletes the last good data on failure.
//   IMPORT_ENABLED=true DRY_RUN=false MAX_DAILY_CJ_REQUESTS=… npx tsx scripts/imports/run.ts
import { MERCHANTS } from '../../src/lib/merchants';
import { refreshAllegro } from './allegro';
import { cjEnv, loadLocalEnv } from './env';
import { Budget, acquireLock, feedShrank, readLimits } from './guard';
import { importHeurekaFeed } from './smarty';
import { importGoogleOffers } from './google';
import { importGooglePrebuilt, importHeurekaPrebuilt } from './prebuilt';
import type { Prebuilt } from '../../src/lib/catalog/prebuilt';
import { loadState, saveState, today, type ImportRun, type RawProduct } from './state';
import { CATEGORY_KEYS } from '../../src/lib/catalog/categories';

const log = (m: string) => console.log(`[import] ${m}`);

async function main() {
  loadLocalEnv();
  const limits = readLimits();
  log(`limits: enabled=${limits.importEnabled} dryRun=${limits.dryRun} cj/day=${limits.maxDailyCjRequests} products=${limits.maxProductsPerImport} minutes=${limits.maxImportMinutes}`);
  if (!limits.importEnabled) {
    log('IMPORT_ENABLED is not "true" (kill switch) — no network requests, keeping the current catalog.');
    return;
  }
  const release = acquireLock();
  try {
    const s = loadState();
    const budget = new Budget(s, limits);
    const run: ImportRun = { start: new Date().toISOString(), end: '', dryRun: limits.dryRun, feeds: {}, cj: { requests: 0, matched: 0, review: 0, status: 'not run' }, products: 0, errors: [] };
    const feeds = JSON.parse(process.env.FEEDS_JSON || '{}') as Record<string, string>;

    // 1) Specs shops (Heureka feeds with parameters) define the catalog; 2) offer shops (Google feeds) add EAN-matched offers.
    const feedShops = MERCHANTS.filter((x) => x.feedKey);
    for (const m of [...feedShops.filter((x) => x.role === 'specs'), ...feedShops.filter((x) => x.role !== 'specs')]) {
      const url = feeds[m.feedKey!];
      if (!url) {
        run.feeds[m.id] = { items: 0, kept: 0, status: 'skipped: feed URL missing (FEEDS_JSON)' };
        continue;
      }
      const savePrebuilt = (list: Prebuilt[]) => {
        const prev = s.prebuilt[m.id]?.length;
        if (feedShrank(prev, list.length)) return log(`${m.id}: prebuilt PCs shrank ${prev} → ${list.length} — keeping previous snapshot`);
        s.prebuilt[m.id] = list;
      };
      try {
        if (m.role === 'prebuilt') {
          const r = m.feedFormat === 'heureka' ? await importHeurekaPrebuilt(m, url, log) : await importGooglePrebuilt(m, url, log);
          savePrebuilt(r.prebuilt);
          s.feeds[m.id] = { items: r.items, kept: r.prebuilt.length, date: today() };
          run.feeds[m.id] = { items: r.items, kept: r.prebuilt.length, status: 'ok (prebuilt PCs)' };
          continue;
        }
        let res: { items: number; kept: RawProduct[] };
        if (m.role === 'offers') {
          const ref = new Map<string, RawProduct>();
          for (const x of feedShops.filter((y) => y.role === 'specs')) for (const p of s.raw[x.id] ?? []) if (p.ean && !ref.has(p.ean)) ref.set(p.ean, p);
          res = await importGoogleOffers(m, url, ref, s.queue, log);
        } else {
          const h = await importHeurekaFeed(m, url, log);
          if (m.prebuilt) savePrebuilt(h.prebuilt);
          res = h;
        }
        const { items, kept } = res;
        const prev = s.feeds[m.id]?.kept;
        if (feedShrank(prev, kept.length)) {
          run.feeds[m.id] = { items, kept: kept.length, status: `kept previous snapshot: shrank ${prev} → ${kept.length}` };
          log(`${m.id}: feed shrank below 50 % — keeping previous snapshot`);
          continue;
        }
        // Product cap per import: core components first, then peripherals.
        const order = (p: RawProduct) => CATEGORY_KEYS.indexOf(p.cat);
        const capped = kept.sort((a, b) => Number(!!a.cand) - Number(!!b.cand) || order(a) - order(b) || a.price - b.price).slice(0, limits.maxProductsPerImport);
        if (capped.length < kept.length) log(`${m.id}: capped ${kept.length} → ${capped.length} products (MAX_PRODUCTS_PER_IMPORT)`);
        s.raw[m.id] = capped;
        s.feeds[m.id] = { items, kept: capped.length, date: today() };
        run.feeds[m.id] = { items, kept: capped.length, status: 'ok' };
      } catch (e) {
        run.feeds[m.id] = { items: 0, kept: 0, status: `error: ${(e as Error).message.slice(0, 160)}` };
        run.errors.push(`${m.id}: ${(e as Error).message.slice(0, 160)}`);
        log(`${m.id}: ${(e as Error).message} — keeping previous snapshot`);
      }
    }

    // Allegro (CJ) lookups only for products that come from a specs shop.
    const specIds = new Set(MERCHANTS.filter((x) => x.role === 'specs').map((x) => x.id));
    const all = Object.entries(s.raw).flatMap(([id, list]) => (specIds.has(id) ? list : []));
    run.cj = await refreshAllegro(s, all, budget, cjEnv(), log);
    log(`CJ/Allegro: ${run.cj.requests} requests, ${run.cj.matched} matched, ${run.cj.review} to review — ${run.cj.status} (budget used today ${budget.cjUsed})`);
    run.products = all.length;
    run.end = new Date().toISOString();
    s.runs.push(run);
    s.updated = run.end;
    if (limits.dryRun) log('DRY_RUN — state not written.');
    else saveState(s);
    log(`done: ${all.length} catalog products, ${Object.entries(s.raw).filter(([id]) => !specIds.has(id)).reduce((a, [, l]) => a + l.length, 0)} offers from offer shops`);
  } finally {
    release();
  }
}

main().catch((e: unknown) => {
  console.error(`[import] fatal: ${(e as Error).message}`);
  process.exit(1);
});
