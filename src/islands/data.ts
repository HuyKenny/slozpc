// Client-side catalog access: per-category JSON from /data/c/<cat>.json, fetched once and cached in memory.
import type { CatalogRow } from '@/types/catalog';
import { isCategoryKey, type CategoryKey } from '@/lib/catalog/categories';
import type { Part } from '@/lib/compatibility';
import type { Offer, PrebuiltRow } from '@/types/catalog';

const cache = new Map<CategoryKey, Promise<CatalogRow[]>>();

export function loadCategory(cat: CategoryKey): Promise<CatalogRow[]> {
  if (!isCategoryKey(cat)) return Promise.resolve([]);
  let p = cache.get(cat);
  if (!p) {
    p = fetch(`/data/c/${cat}.json`, {cache: 'no-cache'})
      .then((r) => (r.ok ? r.json() : { rows: [] }))
      .then((j: { rows?: CatalogRow[] }) => (Array.isArray(j.rows) ? j.rows : []))
      .catch(() => {
        cache.delete(cat);
        return [];
      });
    cache.set(cat, p);
  }
  return p;
}

export const rowOffers = (r: CatalogRow): Offer[] =>
  r.o.map(([shop, price, dispatchDays, url, seen, shipping]) => ({ shop, price, dispatchDays, url, seen, shipping: shipping ?? null, title: r.n }));

export const toPart = (r: CatalogRow, cat: CategoryKey, qty = 1, shopName?: (id: string) => string): Part => ({
  id: r.id,
  cat,
  name: r.n,
  specs: r.sp,
  qty,
  src: r.o[0] ? `parametry z feedu ${shopName ? shopName(r.o[0][0]) : r.o[0][0]}` : undefined,
});

let prebuiltP: Promise<PrebuiltRow[]> | null = null;
/** Prebuilt PCs for the build-vs-buy comparison (/data/prebuilt.json). */
export function loadPrebuilt(): Promise<PrebuiltRow[]> {
  prebuiltP ??= fetch('/data/prebuilt.json')
    .then((r) => (r.ok ? r.json() : { rows: [] }))
    .then((j: { rows?: PrebuiltRow[] }) => (Array.isArray(j.rows) ? j.rows : []))
    .catch(() => {
      prebuiltP = null;
      return [];
    });
  return prebuiltP;
}
