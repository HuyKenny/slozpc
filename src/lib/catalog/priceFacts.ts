// Facts for product badges, computed only from current offers (no history needed, nothing estimated).
import type { Offer } from '@/types/catalog';

/** Lowest offer per shop, cheapest first. */
export function perShop(offers: Pick<Offer, 'shop' | 'price' | 'dispatchDays'>[]) {
  const m = new Map<string, Pick<Offer, 'shop' | 'price' | 'dispatchDays'>>();
  for (const o of offers) {
    const cur = m.get(o.shop);
    if (!cur || o.price < cur.price) m.set(o.shop, o);
  }
  return [...m.values()].sort((a, b) => a.price - b.price);
}

/** Difference between the most and the least expensive shop (haléře), only for 2+ shops and a plausible spread
 * (≥ 200 Kč and 5 %, ≤ 60 % of the low price — a bigger gap is more likely a mismatched variant than a real price difference). */
export function spread(offers: Pick<Offer, 'shop' | 'price' | 'dispatchDays'>[]): number | null {
  const s = perShop(offers);
  if (s.length < 2) return null;
  const lo = s[0]!.price;
  const hi = s[s.length - 1]!.price;
  const d = hi - lo;
  // Shown only when it matters: at least 200 Kč and 5 % of the price.
  return d >= Math.max(20000, lo * 0.05) && d <= lo * 0.6 ? d : null;
}

export const inStock = (offers: Pick<Offer, 'dispatchDays'>[]) => offers.some((o) => o.dispatchDays === 0);
