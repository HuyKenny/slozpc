// Build sharing format for the ?b= URL parameter and localStorage. Human-readable, short and strictly validated:
//   b=cpu.k3j9x2ab~ram.p0q8r7s6.2~ssd.a1b2c3d4
// slot "." product id [ "." quantity ]. Anything that does not validate is dropped, never executed or rendered as HTML.
import { SLOT, SLOT_KEYS, type SlotKey } from '@/lib/catalog/categories';

// Plain checks instead of zod: this module is loaded on every page (header build badge), zod would add ~25 kB gzip there.
export interface ShareItem {
  slot: SlotKey;
  id: string;
  qty: number;
}
const ID = /^[a-z0-9]{6,16}$/;
const isSlot = (v: unknown): v is SlotKey => typeof v === 'string' && (SLOT_KEYS as readonly string[]).includes(v);
function parseItem(slot: unknown, id: unknown, qty: unknown): ShareItem | null {
  if (!isSlot(slot) || typeof id !== 'string' || !ID.test(id)) return null;
  if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 10) return null;
  return { slot, id, qty };
}

export const MAX_ITEMS = 30;
export const MAX_PARAM_LENGTH = 1200;

export function encodeBuild(items: ShareItem[]): string {
  return items
    .slice(0, MAX_ITEMS)
    .map((x) => `${x.slot}.${x.id}${x.qty > 1 ? `.${x.qty}` : ''}`)
    .join('~');
}

export function decodeBuild(param: string | null | undefined): ShareItem[] {
  if (!param || param.length > MAX_PARAM_LENGTH) return [];
  const out: ShareItem[] = [];
  const perSlot = new Map<SlotKey, number>();
  for (const raw of param.split('~').slice(0, MAX_ITEMS)) {
    const [slot, id, q] = raw.split('.');
    const item = parseItem(slot, id, q === undefined ? 1 : Number(q));
    if (!item) continue;
    const s = SLOT[item.slot];
    const n = perSlot.get(s.key) ?? 0;
    if (!s.multi && n >= 1) continue; // single-item slot: first one wins
    if (out.some((x) => x.slot === s.key && x.id === item.id)) continue;
    perSlot.set(s.key, n + 1);
    out.push({ ...item, qty: Math.min(item.qty, s.maxQty) });
  }
  return out;
}
