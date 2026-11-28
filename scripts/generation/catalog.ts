// Catalog generation: import state (or test fixtures) -> validated products -> files the Astro build reads.
//   npx tsx scripts/generation/catalog.ts                 # from data/state/state.json.gz
//   npx tsx scripts/generation/catalog.ts --update-history # also records today's lowest prices into the state (CI, after import)
//   SP_DATA=fixtures npx tsx scripts/generation/catalog.ts # test data for CI/e2e (refused when SP_ENV=production)
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { CATEGORIES, CATEGORY_KEYS, type CategoryKey } from '../../src/lib/catalog/categories';
import { ProductSchema, type CatalogRow, type Offer, type PricePoint, type Product } from '../../src/types/catalog';
import { ALLEGRO_MAX_AGE_DAYS } from '../imports/allegro';
import { emptyState, loadState, saveState, today, type RawProduct, type State } from '../imports/state';
import gpuChips from '../../data/specs/gpu-chips.json';
import { extractSpecs } from '../../src/lib/catalog/params';
import { MERCHANTS } from '../../src/lib/merchants';

const OUT_GEN = 'src/data/gen';
const OUT_PUB = 'public/data';
const log = (m: string) => console.log(`[catalog] ${m}`);
const fixtures = process.env.SP_DATA === 'fixtures';
const updateHistory = process.argv.includes('--update-history');
const HISTORY_DAYS = 400;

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

interface ChipRow {
  chip: string;
  match: string[];
  exclude?: string[];
  vramGb?: number | null;
  boardPowerW: number | null;
  src: string;
}
const CHIPS = ((gpuChips as { chips?: ChipRow[] }).chips ?? []).filter((c) => c.boardPowerW);

function boardPower(chip: string | undefined, vram: number | undefined): ChipRow | undefined {
  if (!chip) return undefined;
  // Matching rules documented in data/specs/gpu-chips.json `_doc`: lower-case, non-alphanumerics -> one space, match/exclude substrings.
  const c = ` ${fold(chip).replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const hits = CHIPS.filter((x) => x.match.some((m) => c.includes(m)) && !(x.exclude ?? []).some((e) => c.includes(e)));
  if (!hits.length) return undefined;
  // Variant rows: the one whose VRAM equals the product's; if undecidable, the HIGHEST board power (safe for PSU sizing), never an average.
  const sameChip = hits.filter((h) => h.chip === hits[0]!.chip);
  return sameChip.find((h) => h.vramGb != null && h.vramGb === vram) ?? sameChip.find((h) => h.vramGb == null) ?? [...sameChip].sort((a, b) => (b.boardPowerW ?? 0) - (a.boardPowerW ?? 0))[0];
}

function loadSource(): { s: State; source: 'feed' | 'fixture' } {
  if (fixtures) {
    const raw = JSON.parse(readFileSync('tests/fixtures/raw-products.json', 'utf8')) as { raw: Record<string, RawProduct[]>; allegro?: State['allegro'] };
    const s = emptyState();
    s.raw = raw.raw;
    s.allegro = raw.allegro ?? {};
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
  const specShops = new Set(MERCHANTS.filter((m) => m.role === 'specs').map((m) => m.id));
  for (const [key, rows] of groups) {
    // A product needs a row from a specs shop (parameters for compatibility); offer-only groups are skipped.
    if (!fixtures && !rows.some((r) => specShops.has(r.shop))) continue;
    const primary = [...rows].sort((a, b) => Number(specShops.has(b.shop)) - Number(specShops.has(a.shop)) || b.params.length - a.params.length)[0]!;
    let ids = s.ids[key];
    if (!ids) {
      const id = hashId(key);
      let slug = slugify(primary.title) || id;
      if (usedSlugs.has(slug)) slug = `${slug}-${id.slice(0, 4)}`;
      usedSlugs.add(slug);
      ids = { id, slug };
      s.ids[key] = ids;
    }
    s.firstSeen[ids.id] ??= today();
    const offers: Offer[] = rows.map((r) => ({ shop: r.shop, price: r.price, url: r.url, dispatchDays: r.dispatchDays, shipping: r.shipping ?? null, seen: s.feeds[r.shop]?.date ?? today(), title: r.title }));
    const alg = primary.ean ? s.allegro[primary.ean] : undefined;
    if (alg?.offer && daysAgo(alg.offer.seen) <= ALLEGRO_MAX_AGE_DAYS) offers.push(alg.offer);
    offers.sort((a, b) => a.price - b.price);
    // Specs are re-derived from the stored shop parameters on every build, so parser fixes apply without a new import.
    const specs = !fixtures && primary.params.length ? extractSpecs(primary.cat, Object.fromEntries(primary.params.map(([k, v]) => [k.toLowerCase(), v])), primary.title) : { ...primary.specs };
    const specSrc: Record<string, string> = {};
    if (primary.cat === 'gpu') {
      const chip = boardPower(specs.gpuChip, specs.vramGb);
      if (chip?.boardPowerW) {
        specs.boardPowerW = chip.boardPowerW;
        specSrc.boardPowerW = chip.src;
      }
    }
    const p = {
      id: ids.id,
      slug: ids.slug,
      cat: primary.cat,
      name: primary.title,
      brand: primary.brand,
      eans: [...new Set(rows.flatMap((r) => (r.ean ? [r.ean] : [])))],
      img: primary.img,
      specs,
      specSrc,
      params: primary.params,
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
  }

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
    s.updated = new Date().toISOString();
    saveState(s);
    log('price history updated in state');
  }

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
        o: p.offers.map((o) => [o.shop, o.price, o.dispatchDays, o.url, o.seen] as [string, number, number | null, string, string]),
      }));
    counts[c.key] = rows.length;
    writeFileSync(`${OUT_PUB}/c/${c.key}.json`, JSON.stringify({ v: 1, source, rows }));
  }
  writeFileSync(`${OUT_PUB}/search.json`, JSON.stringify(products.map((p) => [p.id, p.name, p.cat, p.slug, p.offers[0]?.price ?? null])));
  log(`${products.length} products (${invalid} invalid skipped), source=${source}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}

main();
