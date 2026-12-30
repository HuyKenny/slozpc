// Budget headroom for one step of the build guide: how much the visitor can spend on this part so that the remaining
// required parts can still be bought at their cheapest listed price. A lower bound for the reserve (compatibility of
// the not-yet-chosen parts is not considered), so it is shown as "at the cheapest remaining parts", never as a promise.
import type { SlotKey } from '@/lib/catalog/categories';
import { SLOT } from '@/lib/catalog/categories';
import type { Cand } from './index';

export interface Headroom {
  /** haléře already spent on chosen parts of other slots */
  spent: number;
  /** haléře left of the budget after the other chosen parts */
  remaining: number;
  /** haléře needed for the cheapest listing of every empty required slot (except this one) */
  reserve: number;
  /** haléře this slot may cost so the rest still fits (0 when already over) */
  maxForSlot: number;
  /** the build is already over budget without this slot */
  over: boolean;
  /** required empty slots that have no priced part at all (not counted in the reserve) */
  unpriced: SlotKey[];
}

export interface HeadroomInput {
  /** haléře */
  budget: number;
  items: ReadonlyArray<{ slot: SlotKey; id: string; qty: number }>;
  pool: readonly Cand[];
  slot: SlotKey;
  requiredSlots: readonly SlotKey[];
}

export function stepHeadroom({ budget, items, pool, slot, requiredSlots }: HeadroomInput): Headroom {
  const price = new Map(pool.map((c) => [c.id, c.p]));
  const spent = items.filter((x) => x.slot !== slot).reduce((a, x) => a + (price.get(x.id) ?? 0) * x.qty, 0);
  const filled = new Set(items.map((x) => x.slot));
  let reserve = 0;
  const unpriced: SlotKey[] = [];
  for (const s of requiredSlots) {
    if (s === slot || filled.has(s)) continue;
    const cats = SLOT[s].cats;
    const prices = pool.filter((c) => cats.includes(c.cat) && c.p > 0).map((c) => c.p);
    if (prices.length) reserve += Math.min(...prices);
    else unpriced.push(s);
  }
  const remaining = budget - spent;
  return { spent, remaining, reserve, maxForSlot: Math.max(0, remaining - reserve), over: remaining - reserve < 0, unpriced };
}
