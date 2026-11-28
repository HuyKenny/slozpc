// Build pricing and purchase optimization. Deterministic and exact: the number of shops is small, so we enumerate every
// subset of at most `maxShops` shops instead of using heuristics. Affiliate commission never enters the calculation.
import type { Offer } from '@/types/catalog';

export const czk = (h: number) => Math.round(h / 100);
export const formatCzk = (h: number | null | undefined) =>
  h == null ? '–' : `${czk(h).toLocaleString('cs-CZ').replace(/ /g, ' ')} Kč`;

export interface Line {
  id: string;
  name: string;
  qty: number;
  offers: Offer[];
}

export interface Assignment {
  /** item id -> chosen offer */
  pick: Record<string, Offer>;
  shops: string[];
  items: number; // sum of item prices × qty, haléře
  shipping: number | null; // null when any used shop has unknown shipping
  total: number | null; // items + shipping, null when shipping unknown
  uncovered: string[]; // item ids not available in the chosen shops
}

export function cheapestOffer(offers: Offer[]): Offer | undefined {
  return offers.reduce<Offer | undefined>((best, o) => (!best || o.price < best.price ? o : best), undefined);
}

/** Sum of the cheapest offer of each line (each part from wherever it is cheapest). */
export function buildPrice(lines: Line[]): { total: number; priced: number; unpriced: string[] } {
  let total = 0;
  let priced = 0;
  const unpriced: string[] = [];
  for (const l of lines) {
    const o = cheapestOffer(l.offers);
    if (!o) unpriced.push(l.id);
    else {
      total += o.price * l.qty;
      priced++;
    }
  }
  return { total, priced, unpriced };
}

function assign(lines: Line[], shops: string[]): Assignment {
  const pick: Record<string, Offer> = {};
  const uncovered: string[] = [];
  let items = 0;
  for (const l of lines) {
    const o = cheapestOffer(l.offers.filter((x) => shops.includes(x.shop)));
    if (!o) uncovered.push(l.id);
    else {
      pick[l.id] = o;
      items += o.price * l.qty;
    }
  }
  const used = [...new Set(Object.values(pick).map((o) => o.shop))].sort();
  // Shipping per shop = the highest shipping among that shop's chosen offers (shops charge per order, not per item).
  let shipping: number | null = 0;
  for (const s of used) {
    const fees = Object.values(pick)
      .filter((o) => o.shop === s)
      .map((o) => o.shipping);
    if (fees.some((f) => f === null)) {
      shipping = null;
      break;
    }
    shipping += Math.max(...(fees as number[]));
  }
  return { pick, shops: used, items, shipping, total: shipping === null ? null : items + shipping, uncovered };
}

function* subsets<T>(xs: T[], k: number): Generator<T[]> {
  const n = xs.length;
  const idx = Array.from({ length: k }, (_, i) => i);
  if (k > n) return;
  while (true) {
    yield idx.map((i) => xs[i]!);
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i--;
    if (i < 0) return;
    idx[i]!++;
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1]! + 1;
  }
}

export interface Plans {
  /** Every part at its cheapest shop (may need many shipments). */
  cheapestParts: Assignment;
  /** Lowest verifiable total including published shipping (null if no plan has known shipping). */
  cheapestWithShipping: Assignment | null;
  /** Fewest shops that cover all parts, cheapest among those. */
  fewestShipments: Assignment | null;
  /** Best of ≤ 2 shops covering everything (common real-life choice). */
  compromise: Assignment | null;
  shippingKnown: boolean;
}

/** Enumerate shop subsets up to `maxShops` (default 3). Budget: stops after `maxSubsets` evaluations. */
export function optimize(lines: Line[], maxShops = 3, maxSubsets = 5000): Plans {
  const allShops = [...new Set(lines.flatMap((l) => l.offers.map((o) => o.shop)))].sort();
  const cheapestParts = assign(lines, allShops);
  let fewest: Assignment | null = null;
  let bestKnown: Assignment | null = null;
  let compromise: Assignment | null = null;
  let evaluated = 0;
  for (let k = 1; k <= Math.min(maxShops, allShops.length); k++) {
    for (const set of subsets(allShops, k)) {
      if (++evaluated > maxSubsets) break;
      const a = assign(lines, set);
      if (a.uncovered.length) continue;
      if (!fewest || a.shops.length < fewest.shops.length || (a.shops.length === fewest.shops.length && a.items < fewest.items)) fewest = a;
      if (a.total !== null && (!bestKnown || a.total < bestKnown.total!)) bestKnown = a;
      if (a.shops.length <= 2 && (!compromise || a.items < compromise.items)) compromise = a;
    }
  }
  const known = cheapestParts.total !== null ? cheapestParts : null;
  const cheapestWithShipping = known && (!bestKnown || known.total! < bestKnown.total!) ? known : bestKnown;
  return { cheapestParts, cheapestWithShipping, fewestShipments: fewest, compromise, shippingKnown: !!cheapestWithShipping };
}
