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
    presetCache = PRESETS.map((preset) => {
      let result = recommend(preset.req as Request, catalogPool());
      // Prices move: a fixed budget that the cheapest clean build has just outgrown must not delete the page (and break its hreflang
      // pair). Gaming budget pages ("do 30 000 Kč") keep their number and answer honestly; the others are re-run at the next full 1 000 Kč.
      if (!result.ok && result.cheapestTotal && preset.req.purpose !== 'gaming') {
        const budget = Math.ceil(result.cheapestTotal / 100_000) * 100_000;
        const retry = recommend({ ...(preset.req as Request), budget }, catalogPool());
        if (retry.ok) {
          console.warn(`[presets] ${preset.slug}: budget raised ${Math.round(preset.req.budget / 100)} -> ${Math.round(budget / 100)} Kč (cheapest clean build ${Math.round(result.cheapestTotal / 100)} Kč)`);
          preset = { ...preset, req: { ...preset.req, budget } };
          result = retry;
        }
      }
      return { preset, result };
    });
    // a preset page exists only when the engine finds a clean build: say why one is missing (hreflang map pairs point at them)
    for (const x of presetCache) if (!x.result.ok) console.warn(`[presets] ${x.preset.slug} not generated: ${x.result.reason ?? 'no build'}${x.result.cheapestTotal ? ` (cheapest ${Math.round(x.result.cheapestTotal / 100)} Kč)` : ''}`);
  }
  return presetCache;
};
