// Build sharing format for the ?b= URL parameter and localStorage. Human-readable, short and strictly validated:
//   b=cpu.k3j9x2ab~ram.p0q8r7s6.2~ssd.a1b2c3d4
// slot "." product id [ "." quantity ]. Anything that does not validate is dropped, never executed or rendered as HTML.
import { z } from 'zod';
import { SLOT, SLOT_KEYS, type SlotKey } from '@/lib/catalog/categories';

export const ShareItemSchema = z.object({
  slot: z.enum(SLOT_KEYS),
  id: z.string().regex(/^[a-z0-9]{6,16}$/),
  qty: z.number().int().min(1).max(10),
});
export type ShareItem = z.infer<typeof ShareItemSchema>;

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
    const parsed = ShareItemSchema.safeParse({ slot, id, qty: q === undefined ? 1 : Number(q) });
    if (!parsed.success) continue;
    const s = SLOT[parsed.data.slot];
    const n = perSlot.get(s.key) ?? 0;
    if (!s.multi && n >= 1) continue; // single-item slot: first one wins
    if (out.some((x) => x.slot === s.key && x.id === parsed.data.id)) continue;
    perSlot.set(s.key, n + 1);
    out.push({ ...parsed.data, qty: Math.min(parsed.data.qty, s.maxQty) });
  }
  return out;
}
