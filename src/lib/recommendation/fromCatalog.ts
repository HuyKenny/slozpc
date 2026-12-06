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
export const presetResults = () => {
  if (!presetCache) {
    presetCache = PRESETS.map((preset) => ({ preset, result: recommend(preset.req as Request, catalogPool()) }));
    // a preset page exists only when the engine finds a clean build: say why one is missing (hreflang map pairs point at them)
    for (const x of presetCache) if (!x.result.ok) console.warn(`[presets] ${x.preset.slug} not generated: ${x.result.reason ?? 'no build'}${x.result.cheapestTotal ? ` (cheapest ${Math.round(x.result.cheapestTotal / 100)} Kč)` : ''}`);
  }
  return presetCache;
};
