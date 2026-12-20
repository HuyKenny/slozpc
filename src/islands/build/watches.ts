import { atom } from 'nanostores';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';

const KEY = 'slozpc:watches:v1';
export interface Watch {
  key: string;
  initial: number;
  target: number;
  created: number;
}
export const $watches = atom<Watch[]>([]);
export const $prices = atom<Record<string, number> | null>(null);
export const $priceError = atom(false);
export function watchTotal(items: ShareItem[], prices: Record<string, number>) {
  let total = 0;
  for (const it of items) {
    const p = prices[it.id];
    if (!p || !Number.isSafeInteger(p) || p < 0) return null;
    total += p * it.qty;
  }
  return items.length ? total : null;
}
export function readWatches() {
  try {
    const list: Watch[] = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    $watches.set(
      list
        .filter(
          (w) =>
            w?.key &&
            encodeBuild(decodeBuild(w.key)) === w.key &&
            Number.isSafeInteger(w.initial) &&
            Number.isSafeInteger(w.target) &&
            w.target > 0 &&
            w.initial > w.target &&
            Number.isFinite(w.created),
        )
        .slice(0, 30),
    );
  } catch {
    $watches.set([]);
  }
}
export function saveWatches(list: Watch[]) {
  try {
    if (list.length > 30) return false;
    localStorage.setItem(KEY, JSON.stringify(list));
    $watches.set(list);
    return true;
  } catch {
    return false;
  }
}
let loading = false;
export async function refreshPrices() {
  if (loading || !$watches.get().length) return;
  loading = true;
  try {
    const res = await fetch('/data/prices.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error();
    $prices.set(await res.json());
    $priceError.set(false);
  } catch {
    $prices.set(null);
    $priceError.set(true);
  } finally {
    loading = false;
  }
}
