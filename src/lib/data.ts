// Build-time access to the generated catalog (src/data/gen/catalog.json, written by scripts/generation/catalog.ts).
import { existsSync, readFileSync } from 'node:fs';
import { CATEGORIES, CAT, type CategoryKey } from '@/lib/catalog/categories';
import type { PricePoint, Product } from '@/types/catalog';
import { IS_PROD } from '@/lib/site';

interface CatalogFile {
  generated: string;
  lastImport: string | null;
  source: 'feed' | 'fixture';
  products: Product[];
  history: Record<string, PricePoint[]>;
  feeds: Record<string, { items: number; kept: number; date: string }>;
}

let cache: CatalogFile | null = null;
export function catalog(): CatalogFile {
  if (cache) return cache;
  const f = 'src/data/gen/catalog.json';
  if (!existsSync(f)) throw new Error('Catalog missing: run `npm run catalog` (or SP_DATA=fixtures npm run catalog for test data).');
  cache = JSON.parse(readFileSync(f, 'utf8')) as CatalogFile;
  if (IS_PROD && cache.source !== 'feed') throw new Error('Refusing to build production with fixture data.');
  return cache;
}

import { productTitles } from './catalog/productSeo';
let titles: Map<string, string> | undefined;
export const seoTitle = (p: Product) => (titles ??= productTitles(products())).get(p.id) ?? p.name;
export const products = () => catalog().products;
export const byCat = (k: CategoryKey) => products().filter((p) => p.cat === k);
export const isFixture = () => catalog().source === 'fixture';
export const productUrl = (p: Pick<Product, 'cat' | 'slug'>) => `/komponenty/${CAT[p.cat].slug}/${p.slug}/`;
export const lowPrice = (p: Product) => p.offers[0]?.price ?? null;
export const shopCount = (p: Product) => new Set(p.offers.map((o) => o.shop)).size;
export const historyOf = (id: string) => catalog().history[id] ?? [];
/** Dead product URLs "<category slug>/<product slug>" (src/data/gen/gone.json): rendered as redirect pages to the category. */
export const goneUrls = (): string[] => {
  const f = 'src/data/gen/gone.json';
  return existsSync(f) && !isFixture() ? (JSON.parse(readFileSync(f, 'utf8')) as string[]) : [];
};
export const categoryCounts = () => Object.fromEntries(CATEGORIES.map((c) => [c.key, byCat(c.key).length])) as Record<CategoryKey, number>;
export const productById = (() => {
  let m: Map<string, Product> | null = null;
  return (id: string) => {
    m ??= new Map(products().map((p) => [p.id, p]));
    return m.get(id);
  };
})();

import { buildFacets } from '@/lib/catalog/facets';
let facetCache: ReturnType<typeof buildFacets> | null = null;
/** All facet landing pages (cached for the whole build). */
export const allFacets = () => (facetCache ??= buildFacets(products(), new Set(products().map((p) => `${p.cat}/${p.slug}`))));
let facetIndex: Map<string, ReturnType<typeof allFacets>> | null = null;
/** Indexable facet landing pages a product belongs to (internal links product → its chip/socket/capacity page). */
/** Indexable landing pages of a category in link order: grouped classes and combos first (OLED, NVMe, mechanické…),
 * then series/chips, then the rest by size. Used for the category chips and the „Další výběry“ block. */
export const facetsByCat = (cat: string) => {
  const rank = (f: ReturnType<typeof allFacets>[number]) => (f.preset ? 0 : f.key === 'cpuSeries' || f.key === 'gpuChip' ? 1 : f.key === 'brand' ? 3 : 2);
  return allFacets()
    .filter((f) => f.cat === cat && f.index)
    .sort((a, b) => rank(a) - rank(b) || b.products.length - a.products.length);
};

export const facetsOf = (id: string) => {
  if (!facetIndex) {
    facetIndex = new Map();
    for (const f of allFacets()) if (f.index) for (const p of f.products) (facetIndex.get(p.id) ?? facetIndex.set(p.id, []).get(p.id)!).push(f);
  }
  return facetIndex.get(id) ?? [];
};
