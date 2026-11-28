import { products } from '@/lib/data';
import type { Cand } from './index';
import { recommend, type Request } from './index';
import { PRESETS } from './presets';

let pool: Cand[] | null = null;
export const catalogPool = () =>
  (pool ??= products()
    .filter((p) => p.offers.length)
    .map((p) => ({ id: p.id, cat: p.cat, n: p.name, b: p.brand, p: p.offers[0]!.price, sp: p.specs, slug: p.slug })));

let presetCache: Array<{ preset: (typeof PRESETS)[number]; result: ReturnType<typeof recommend> }> | null = null;
export const presetResults = () => (presetCache ??= PRESETS.map((preset) => ({ preset, result: recommend(preset.req as Request, catalogPool()) })));
