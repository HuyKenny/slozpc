// Catalog generation: import state (or test fixtures) -> validated products -> files the Astro build reads.
//   npx tsx scripts/generation/catalog.ts                 # from data/state/state.json.gz
//   npx tsx scripts/generation/catalog.ts --update-history # also records today's lowest prices into the state (CI, after import)
//   SP_DATA=fixtures npx tsx scripts/generation/catalog.ts # test data for CI/e2e (refused when SP_ENV=production)
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { CATEGORIES, CATEGORY_KEYS, type CategoryKey } from '../../src/lib/catalog/categories';
import { ProductSchema, type PrebuiltRow, type CatalogRow, type Offer, type PricePoint, type Product } from '../../src/types/catalog';
import { ALLEGRO_MAX_AGE_DAYS } from '../imports/allegro';
import { emptyState, loadState, saveState, today, type RawProduct, type State } from '../imports/state';
import { boardPowerRow } from '../../src/lib/catalog/gpuChip';
import { extractSpecs } from '../../src/lib/catalog/params';
import { verifiedPsu } from '../../src/lib/catalog/verifiedPsu';
import { fillSpecs, type EnrichStats } from '../../src/lib/catalog/enrich';
import { MERCHANT, MERCHANTS } from '../../src/lib/merchants';
import { plainText } from '../../src/lib/security/text';
import { implausible } from '../../src/lib/catalog/plausible';
import { bestTitle, cleanTitle, mergeSpecs, modelTokens, rejectGroup, sameModel } from '../../src/lib/catalog/candidates';
import { goLink, learnTemplates, type GoStats } from '../../src/lib/affiliate/go';
import { isCjClickUrl } from '../../src/lib/affiliate/cj/validation';
import { isAlzaLink } from '../../src/lib/affiliate/alza/links';

/** Outbound links must be official network click links (fail-closed: anything else is dropped before publishing). */
const NETWORK_HOSTS = new Set(['tracking.affiliateport.eu', 'ehub.cz', 'go.dognet.com']);
const trustedLink = (u: string) => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' && (NETWORK_HOSTS.has(x.hostname) || isCjClickUrl(u) || isAlzaLink(u, MERCHANT.alza?.networkId ?? '', MERCHANT.alza?.bannerId ?? ''));
  } catch {
    return false;
  }
};

const OUT_GEN = 'src/data/gen';
const OUT_PUB = 'public/data';
const log = (m: string) => console.log(`[catalog] ${m}`);
const fixtures = process.env.SP_DATA === 'fixtures';
const updateHistory = process.argv.includes('--update-history');
const HISTORY_DAYS = 400;
// Kenny 22. 12. 2026: a product page that left the catalog redirects to its category (meta refresh page, see
// src/pages/komponenty/[cat]/[slug].astro) for GONE_DAYS after its last build; newest GONE_CAP only (files count).
const GONE_DAYS = 365;
const GONE_CAP = 20_000;
const CAT_SLUG = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.slug])) as Record<CategoryKey, string>;

if (fixtures && process.env.SP_ENV === 'production') {
  console.error('[catalog] refusing to generate a production catalog from test fixtures');
  process.exit(1);
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
export const slugify = (s: string) =>
  fold(s)
    .replace(/["'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
const hashId = (key: string) => createHash('sha1').update(key).digest('hex').slice(0, 10);
const daysAgo = (d: string) => (Date.parse(today()) - Date.parse(d)) / 86_400_000;

function loadSource(): { s: State; source: 'feed' | 'fixture' } {
  if (fixtures) {
    const raw = JSON.parse(readFileSync('tests/fixtures/raw-products.json', 'utf8')) as { raw: Record<string, RawProduct[]>; allegro?: State['allegro']; prebuilt?: State['prebuilt'] };
    const s = emptyState();
    s.raw = raw.raw;
    s.allegro = raw.allegro ?? {};
    s.prebuilt = raw.prebuilt ?? {};
    for (const shop of Object.keys(s.raw)) s.feeds[shop] = { items: s.raw[shop]!.length, kept: s.raw[shop]!.length, date: today() };
    return { s, source: 'fixture' };
  }
  return { s: loadState(), source: 'feed' };
}

function main() {
  const { s, source } = loadSource();
  const groups = new Map<string, RawProduct[]>();
  for (const [shop, items] of Object.entries(s.raw)) {
    for (const r of items) {
      const key = r.ean ? `ean:${r.ean}` : `${shop}:${r.itemId}`;
      const g = groups.get(key);
      if (g) g.push(r);
      else groups.set(key, [r]);
    }
  }
  const usedSlugs = new Set(Object.values(s.ids).map((x) => x.slug));
  const products: Product[] = [];
  let invalid = 0;
  let dropped = 0;
  const enrichStats: EnrichStats = { filled: 0, conflicts: 0, kept: 0 };
  const excluded: Record<string, string[]> = {};
  const specShops = new Set(MERCHANTS.filter((m) => m.role === 'specs').map((m) => m.id));
  // MPNs of products a specs shop already lists: a candidate with the same MPN but another EAN would be a duplicate page.
  const normMpn = (m: string | null | undefined) => (m ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const knownMpns = new Set<string>();
  for (const rows of groups.values()) for (const r of rows) if (specShops.has(r.shop) && normMpn(r.mpn).length >= 4) knownMpns.add(normMpn(r.mpn));
  // name signatures of the specs-shop products per category: a candidate with the same model under another EAN is a duplicate page
  const specSigs = new Map<string, Array<Set<string>>>();
  for (const rows of groups.values()) {
    const r = rows.find((x) => specShops.has(x.shop));
    if (r) (specSigs.get(r.cat) ?? specSigs.set(r.cat, []).get(r.cat)!).push(modelTokens(r.title));
  }
  const candMpn = new Map<string, string>();
  let dupOfSpecs = 0;
  for (const [key, rows] of groups) {
    // A product needs a row from a specs shop (parameters for compatibility); offer-only groups are skipped.
    const hasSpecsRow = rows.some((r) => specShops.has(r.shop));
    // ...or a candidate listed by ≥ 2 offers shops whose names carry the defining parameter (src/lib/catalog/candidates.ts)
    const candidate = !fixtures && !hasSpecsRow && rows.length > 0 && rows.every((r) => r.cand);
    if (!fixtures && !hasSpecsRow) {
      if (!candidate) continue;
      if (rows.some((r) => normMpn(r.mpn).length >= 4 && knownMpns.has(normMpn(r.mpn)))) continue;
      const sig = modelTokens(bestTitle(rows).title);
      if ((specSigs.get(rows[0]!.cat) ?? []).some((x) => sameModel(x, sig))) {
        dupOfSpecs++;
        continue;
      }
      const cats = new Set(rows.map((r) => r.cat));
      const why = cats.size > 1 ? 'obchody ho řadí do různých kategorií' : rejectGroup(rows[0]!.cat, rows);
      if (why) {
        if (new Set(rows.map((r) => r.shop)).size >= 2 || rows.some((r) => MERCHANT[r.shop]?.solo)) (excluded[rows[0]!.cat] ??= []).push(`${rows[0]!.title} (kandidát: ${why})`);
        continue;
      }
    }
    const primary = candidate ? bestTitle(rows) : [...rows].sort((a, b) => Number(specShops.has(b.shop)) - Number(specShops.has(a.shop)) || b.params.length - a.params.length)[0]!;
    let ids = s.ids[key];
    if (!ids) {
      const id = hashId(key);
      let slug = slugify(candidate ? cleanTitle(primary.title) : primary.title) || id;
      if (usedSlugs.has(slug)) slug = `${slug}-${id.slice(0, 4)}`;
      usedSlugs.add(slug);
      ids = { id, slug };
      s.ids[key] = ids;
    }
    if (candidate && /^(akce|sleva|novinka|vyprodej|top)-/.test(ids.slug)) {
      // first build kept the shop's promo prefix in the slug of a fresh candidate: renew it once (the page is a day old)
      let slug = slugify(cleanTitle(primary.title)) || ids.id;
      if (usedSlugs.has(slug)) slug = `${slug}-${ids.id.slice(0, 4)}`;
      usedSlugs.add(slug);
      ids.slug = slug;
    }
    s.firstSeen[ids.id] ??= today();
    const offers: Offer[] = rows.map((r) => ({ shop: r.shop, price: r.price, url: r.url, dispatchDays: r.dispatchDays, shipping: r.shipping ?? null, seen: s.feeds[r.shop]?.date ?? today(), title: plainText(r.title, 300) }));
    const alg = primary.ean ? s.allegro[primary.ean] : undefined;
    if (alg?.offer && daysAgo(alg.offer.seen) <= ALLEGRO_MAX_AGE_DAYS) offers.push(alg.offer);
    const untrusted = offers.filter((o) => !trustedLink(o.url)).length;
    if (untrusted) {
      dropped += untrusted;
      offers.splice(0, offers.length, ...offers.filter((o) => trustedLink(o.url)));
    }
    offers.sort((a, b) => a.price - b.price);
    // Specs are re-derived from the stored shop parameters on every build, so parser fixes apply without a new import.
    // candidates: parameters only from the names; the first shop that states a value wins (agreement was checked above)
    const base = candidate ? mergeSpecs(primary.cat, [primary, ...rows.filter((x) => x !== primary)]) : !fixtures && primary.params.length ? extractSpecs(primary.cat, Object.fromEntries(primary.params.map(([k, v]) => [k.toLowerCase(), v])), primary.title) : { ...primary.specs };
    const specs = candidate || fixtures ? base : fillSpecs(base, rows.filter((x) => x !== primary), enrichStats);
    const psu = verifiedPsu(primary.cat, primary.ean, primary.params);
    if (psu) specs.psuW = psu.watts;
    const why = implausible(primary.cat, specs, primary.title);
    if (why) {
      (excluded[primary.cat] ??= []).push(`${primary.title} (${why})`);
      continue;
    }
    const specSrc: Record<string, string> = psu ? { psuW: psu.source } : {};
    if (primary.cat === 'gpu') {
      const chip = boardPowerRow(specs.gpuChip, specs.vramGb);
      if (chip?.boardPowerW) {
        specs.boardPowerW = chip.boardPowerW;
        specSrc.boardPowerW = chip.src;
      }
    }
    const p = {
      id: ids.id,
      slug: ids.slug,
      cat: primary.cat,
      name: plainText(candidate ? cleanTitle(primary.title) : primary.title, 300),
      brand: primary.brand,
      eans: [...new Set(rows.flatMap((r) => (r.ean ? [r.ean] : [])))],
      img: primary.img ?? (candidate ? (rows.find((r) => r.img)?.img ?? null) : null),
      specs,
      specSrc,
      params: psu?.params ?? primary.params,
      offers,
      firstSeen: s.firstSeen[ids.id]!,
      source,
    };
    const ok = ProductSchema.safeParse(p);
    if (!ok.success) {
      invalid++;
      if (invalid <= 5) log(`invalid product ${key}: ${ok.error.issues[0]?.path.join('.')} ${ok.error.issues[0]?.message}`);
      continue;
    }
    products.push(ok.data);
    candMpn.set(ok.data.id, rows.map((r) => r.mpn).find((m) => m && normMpn(m).length >= 4) ?? '');
  }
  // two products with the same name (shops list one model under several EANs, e.g. Kingston ValueRAM variants): the MPN tells them apart
  const nameCount = new Map<string, number>();
  for (const p of products) nameCount.set(`${p.cat}|${p.name}`, (nameCount.get(`${p.cat}|${p.name}`) ?? 0) + 1);
  for (const p of products) {
    const m = candMpn.get(p.id);
    if (m && (nameCount.get(`${p.cat}|${p.name}`) ?? 0) > 1 && !p.name.includes(m)) p.name = `${p.name} (${m})`;
  }
  // a motherboard whose socket no processor in the catalog fits cannot be part of a build the visitor can finish (sTR5 boards without Threadrippers)
  const cpuSockets = new Set(products.filter((p) => p.cat === 'cpu').map((p) => p.specs.socket));
  if (cpuSockets.size) {
    const orphan = products.filter((p) => p.cat === 'motherboard' && p.specs.socket && !cpuSockets.has(p.specs.socket));
    if (orphan.length) {
      for (const p of orphan) products.splice(products.indexOf(p), 1);
      log(`motherboards hidden: ${orphan.length} (no processor in the catalog for socket ${[...new Set(orphan.map((p) => p.specs.socket))].join(', ')})`);
    }
  }
  if (dupOfSpecs) log(`candidates: ${dupOfSpecs} skipped (same model already in the catalog under another EAN)`);
  if (enrichStats.filled || enrichStats.conflicts || enrichStats.kept) log(`enrich: ${enrichStats.filled} spec values filled from other shops, ${enrichStats.conflicts} left unknown (shops disagree), ${enrichStats.kept} differ from the primary source (primary kept)`);
  for (const [k, d] of Object.entries(enrichStats.diff ?? {}).sort((a, b) => b[1].n - a[1].n)) log(`enrich diff ${k}: ${d.n}× e.g. ${d.ex}`);

  // Price history: one point per change of the day's lowest price (step series), bounded retention.
  if (updateHistory && source === 'feed') {
    const cutoff = new Date(Date.now() - HISTORY_DAYS * 86_400_000).toISOString().slice(0, 10);
    for (const p of products) {
      const low = p.offers[0]?.price;
      if (!low) continue;
      const h = (s.history[p.id] ??= []);
      const last = h[h.length - 1];
      if (!last || last[1] !== low) {
        if (last?.[0] === today()) h.pop();
        h.push([today(), low]);
      }
      s.history[p.id] = h.filter((x, i) => x[0] >= cutoff || i === h.length - 1);
    }
    const pages = (s.pages ??= {});
    for (const p of products) pages[`${CAT_SLUG[p.cat]}/${p.slug}`] = today();
    s.pages = Object.fromEntries(
      Object.entries(pages)
        .filter(([, d]) => daysAgo(d) <= GONE_DAYS)
        .sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0]))
        .slice(0, products.length + GONE_CAP),
    );
    s.updated = new Date().toISOString();
    saveState(s);
    log('price history updated in state');
  }

  const exN = Object.values(excluded).flat();
  if (exN.length) {
    log(`excluded (not a real part of the category): ${JSON.stringify(Object.fromEntries(Object.entries(excluded).map(([k, v]) => [k, v.length])))}`);
    for (const x of exN.slice(0, 60)) log(`  - ${x}`);
  }
  if (dropped) log(`::warning::${dropped} offers dropped: link is not an official network click link`);
  // Shop links via /go/<shop>/ (src/lib/affiliate/go.ts): short local links, the raw affiliate link is not shown on hover.
  const prebuiltAll = Object.values(s.prebuilt ?? {}).flat().filter((x) => trustedLink(x.url));
  const goTpl = learnTemplates([...products.flatMap((p) => p.offers.map((o) => ({ shop: o.shop, url: o.url }))), ...prebuiltAll.map((x) => ({ shop: x.shop, url: x.url }))]);
  const goSt: GoStats = { u: 0, g: 0, kept: 0 };
  for (const p of products) for (const o of p.offers) {
    const go = goLink(o.shop, o.url, goTpl, goSt);
    if (go.startsWith('/go/')) o.go = go;
  }
  const goTotal = goSt.u + goSt.g + goSt.kept || 1;
  log(`go links: ${JSON.stringify(goSt)} (${Object.keys(goTpl).length} shops)`);
  if ((goSt.g + goSt.kept) / goTotal > 0.05) log(`::warning::go links: ${(((goSt.g + goSt.kept) / goTotal) * 100).toFixed(1)} % of offers do not follow their shop's link template`);

  products.sort((a, b) => CATEGORY_KEYS.indexOf(a.cat) - CATEGORY_KEYS.indexOf(b.cat) || (a.offers[0]?.price ?? 0) - (b.offers[0]?.price ?? 0));
  const history: Record<string, PricePoint[]> = {};
  for (const p of products) if (s.history[p.id]?.length) history[p.id] = s.history[p.id]!;
  const lastImport = Object.values(s.feeds)
    .map((f) => f.date)
    .sort()
    .pop();

  mkdirSync(OUT_GEN, { recursive: true });
  writeFileSync(
    `${OUT_GEN}/catalog.json`,
    JSON.stringify({ generated: new Date().toISOString(), lastImport: lastImport ?? null, source, products, history, feeds: s.feeds }),
  );
  // Dead product URLs (state pages not built today + old URLs from the 404 logs in data/gone-legacy.json) -> redirect pages.
  const live = new Set(products.map((p) => `${CAT_SLUG[p.cat]}/${p.slug}`));
  const legacy: string[] = existsSync('data/gone-legacy.json') ? JSON.parse(readFileSync('data/gone-legacy.json', 'utf8')) : [];
  const gone = [
    ...Object.entries(s.pages ?? {})
      .sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0]))
      .map(([k]) => k),
    ...legacy,
  ].filter((k, i, all) => !live.has(k) && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(k) && all.indexOf(k) === i);
  writeFileSync(`${OUT_GEN}/gone.json`, JSON.stringify(fixtures ? [] : gone.slice(0, GONE_CAP)));
  log(`redirect pages: ${Math.min(gone.length, GONE_CAP)} dead product URLs -> their category`);
  if (existsSync(`${OUT_PUB}/c`)) rmSync(`${OUT_PUB}/c`, { recursive: true });
  mkdirSync(`${OUT_PUB}/c`, { recursive: true });
  const counts: Partial<Record<CategoryKey, number>> = {};
  for (const c of CATEGORIES) {
    const rows: CatalogRow[] = products
      .filter((p) => p.cat === c.key)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        n: p.name,
        b: p.brand,
        img: p.img,
        p: p.offers[0]?.price ?? null,
        s: new Set(p.offers.map((o) => o.shop)).size,
        d: p.offers.reduce<number | null>((m, o) => (o.dispatchDays == null ? m : m == null ? o.dispatchDays : Math.min(m, o.dispatchDays)), null),
        sp: p.specs,
        o: p.offers.map((o) => [o.shop, o.price, o.dispatchDays, o.go ?? o.url, o.seen, o.shipping] as CatalogRow['o'][number]),
      }));
    counts[c.key] = rows.length;
    writeFileSync(`${OUT_PUB}/c/${c.key}.json`, JSON.stringify({ v: 1, source, rows }));
  }
  // Prebuilt PCs for the "build vs. buy" comparison: only non-AIO PCs with a recognised processor and memory.
  const prebuilt: PrebuiltRow[] = prebuiltAll
    .filter((x) => !x.aio && x.cpu && x.ramGb && x.price > 0)
    .sort((a, b) => a.price - b.price)
    .map((x) => ({ s: x.shop, n: x.name.slice(0, 140), p: x.price, u: goLink(x.shop, x.url, goTpl), img: x.img, cpu: x.cpu!, gpu: x.gpu, ram: x.ramGb!, disk: x.storageGb, win: x.windows, ...(x.refurb ? { r: 1 as const } : {}), ...(x.mini ? { m: 1 as const } : {}) }));
  writeFileSync(`${OUT_GEN}/go.json`, JSON.stringify(goTpl));
  writeFileSync(`${OUT_PUB}/prebuilt.json`, JSON.stringify({ v: 1, source, date: lastImport ?? null, rows: prebuilt }));
  // One small price snapshot per day for opt-in local watches and community cards.
  writeFileSync(`${OUT_PUB}/prices.json`, JSON.stringify(Object.fromEntries(products.filter(p=>p.offers.length).map(p=>[p.id,p.offers[0]!.price]))));
  writeFileSync(`${OUT_PUB}/search.json`, JSON.stringify(products.map((p) => [p.id, p.name, p.cat, p.slug, p.offers[0]?.price ?? null])));
  log(`${prebuilt.length} prebuilt PCs`);
  log(`${products.length} products (${invalid} invalid skipped), source=${source}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}

main();
// One immutable snapshot for all static pages and sitemaps. Never use a previous snapshot on failure.
let community: unknown[]=[];
if(!fixtures && process.env.SP_ENV==='production'){
  try {
    const response=await fetch('https://slozpc.cz/api/komunita/vyber/',{signal:AbortSignal.timeout(6000),redirect:'error'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const rows=await response.json();
    if(!Array.isArray(rows))throw new Error('Invalid community response');
    community=rows.slice(0,24);
  }catch(e){console.warn('[community] Skipping optional public picks:',String(e));}
}
writeFileSync(OUT_GEN+'/community.json',JSON.stringify(community));
