import { FPS } from './fps';
import { chipHref } from './legacy';
import { gpuPrice } from './prices';
import { gamePages } from './guides';
import { catalogPool } from '@/lib/recommendation/fromCatalog';
import { recommend, type Resolution, type Result } from '@/lib/recommendation';
import { resolutions, measurement } from '@/lib/recommendation/targets';
import { encodeBuild } from '@/lib/validation/share';

export const modes: Resolution[] = ['fhd', 'qhd', '4k'];
const cache = new Map<string, Result>();
export function selected(game: string, resolution: Resolution) {
  const key = game + resolution;
  const goal = 60;
  if (!cache.has(key)) {
    const budget = resolution === '4k' ? 12000000 : resolution === 'qhd' ? 5499900 : 4999900;
    cache.set(key, recommend({ purpose: 'gaming', resolution, game, minFps: goal, budget }, catalogPool()));
  }
  const r = cache.get(key)!;
  const gpu = r.picks.find((p) => p.slot === 'gpu')?.cand;
  const metric = gpu && measurement(gpu.sp, { game, resolution });
  if (!r.ok || !metric) return null;
  const parts = encodeBuild(r.picks.map((p) => ({ slot: p.slot, id: p.cand.id, qty: 1 })));
  return { r, metric, resolution, title: resolutions[resolution], parts };
}
export function tables(slug: string) {
  const game = gamePages.find((g) => g.slug === slug)!;
  return modes.map((res, i) => {
    // Separate reviews by resolution. No mixing runs, averages or cards with special notes.
    const test = FPS.tests.find((t) => t.id === (i === 0 ? 'cb-low-end-2026' : 'cb-gpu-2026'))!;
    const rows = FPS.gpus
      .flatMap((g) => {
        const value = g.fps[slug]?.[i];
        if (g.test !== test.id || value == null || g.notes?.[slug]) return [];
        return [{ gpu: g, value, price: gpuPrice(g.chip, g.vramGb)?.low, href: chipHref(g.chip) }];
      })
      .sort((a, b) => b.value - a.value);
    return { test, source: game.urls[test.id] ?? test.url, rows, res, label: resolutions[res] };
  });
}
export function byGoal(goal: number) {
  return gamePages.flatMap((game) =>
    tables(game.slug).flatMap((t) => {
      const cards = t.rows.filter((x) => x.value >= goal);
      if (!cards.length) return [];
      const inStock = cards.filter((x) => x.price).sort((a, b) => a.price! - b.price!);
      const card = inStock[0] ?? cards.at(-1)!;
      return [{ game, card, res: t.res, count: cards.length, label: t.label }];
    }),
  );
}
export function guideLink(game: string, res: string, goal: number) {
  return '/konfigurator/?ucel=gaming&hra=' + game + '&rozliseni=' + res + '&fps=' + goal;
}
