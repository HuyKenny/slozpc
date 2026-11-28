// The visitor's shop choices, kept only in their browser (localStorage): a chosen shop per part and shops to avoid
// (e.g. someone who does not want to buy on a marketplace). Applied to price lines before totals and shop plans.
import { atom } from 'nanostores';
import { useEffect } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { MERCHANT } from '@/lib/merchants';
import type { Line } from '@/lib/pricing';
import type { Offer } from '@/types/catalog';

export interface ShopPrefs {
  /** part id -> shop id the visitor picked for it */
  pick: Record<string, string>;
  /** shop ids the visitor does not want to buy from */
  avoid: string[];
}

const KEY = 'slozpc:shops:v1';
const EMPTY: ShopPrefs = { pick: {}, avoid: [] };
const known = (s: unknown): s is string => typeof s === 'string' && !!MERCHANT[s];

function read(): ShopPrefs {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<ShopPrefs> | null;
    if (!j || typeof j !== 'object') return EMPTY;
    // localStorage is user-editable: keep only known shop ids and short part ids.
    const pick: Record<string, string> = {};
    for (const [id, s] of Object.entries(j.pick ?? {})) if (id.length <= 80 && known(s)) pick[id] = s;
    return { pick, avoid: Array.isArray(j.avoid) ? [...new Set(j.avoid.filter(known))] : [] };
  } catch {
    return EMPTY;
  }
}

export const $prefs = atom<ShopPrefs>(EMPTY);
let loaded = false;
export function initPrefs(): ShopPrefs {
  if (!loaded && typeof localStorage !== 'undefined') {
    loaded = true;
    $prefs.set(read());
  }
  return $prefs.get();
}

function save(p: ShopPrefs) {
  $prefs.set(p);
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode: the choice still works for this page view */
  }
}

/** Pick a shop for one part; null = back to the cheapest. */
export function pickShop(id: string, shop: string | null) {
  const p = initPrefs();
  const pick = { ...p.pick };
  if (shop) pick[id] = shop;
  else delete pick[id];
  save({ ...p, pick });
}

/** Toggle "do not buy from this shop" for the whole build. Clears per-part picks of that shop when avoiding it. */
export function toggleAvoid(shop: string) {
  const p = initPrefs();
  const on = !p.avoid.includes(shop);
  const pick = on ? Object.fromEntries(Object.entries(p.pick).filter(([, s]) => s !== shop)) : p.pick;
  save({ pick, avoid: on ? [...p.avoid, shop] : p.avoid.filter((s) => s !== shop) });
}

/** Offers a part can be bought from under the visitor's choices: the picked shop if it still has an offer, else every
 * shop that is not avoided (all shops when every offer is avoided, so the part never disappears from the total). */
export function allowedOffers(id: string, offers: Offer[], p: ShopPrefs): Offer[] {
  const picked = p.pick[id];
  if (picked) {
    const o = offers.filter((x) => x.shop === picked);
    if (o.length) return o;
  }
  const pool = offers.filter((x) => !p.avoid.includes(x.shop));
  return pool.length ? pool : offers;
}

export const applyPrefs = (lines: Line[], p: ShopPrefs): Line[] => lines.map((l) => ({ ...l, offers: allowedOffers(l.id, l.offers, p) }));

/** True when the part had to fall back to an avoided shop (no other shop sells it). */
export const onlyAvoided = (offers: Offer[], p: ShopPrefs) => offers.length > 0 && offers.every((x) => p.avoid.includes(x.shop));

export function usePrefs(): ShopPrefs {
  const p = useStore($prefs);
  useEffect(() => void initPrefs(), []);
  return p;
}
