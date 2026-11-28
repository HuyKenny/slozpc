// Compare list (max 4 products of one category), localStorage only.
import type { CategoryKey } from '@/lib/catalog/categories';
import { isCategoryKey } from '@/lib/catalog/categories';

const KEY = 'slozpc:compare:v1';
export interface CompareList {
  cat: CategoryKey | null;
  ids: string[];
}
export const MAX_COMPARE = 4;

export function readCompare(): CompareList {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as CompareList | null;
    if (s && (s.cat === null || isCategoryKey(s.cat)) && Array.isArray(s.ids)) return { cat: s.cat, ids: s.ids.filter((x) => /^[a-z0-9]{6,16}$/.test(x)).slice(0, MAX_COMPARE) };
  } catch {
    /* ignore */
  }
  return { cat: null, ids: [] };
}
export function writeCompare(c: CompareList) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
}
/** Adds a product; a product of another category starts a new comparison. Returns the new list. */
export function addCompare(cat: CategoryKey, id: string): CompareList {
  const c = readCompare();
  const next: CompareList = c.cat === cat ? { cat, ids: [...c.ids.filter((x) => x !== id), id].slice(-MAX_COMPARE) } : { cat, ids: [id] };
  writeCompare(next);
  return next;
}
