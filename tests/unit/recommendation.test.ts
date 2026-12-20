import { describe, it, expect } from 'vitest';
import data from '../fixtures/raw-products.json';
import { recommend, type Request, type Cand } from '@/lib/recommendation';
import { defaultResolution, PRESETS } from '@/lib/recommendation/presets';
import { boardPowerRow } from '@/lib/catalog/gpuChip';
import { measurement } from '@/lib/recommendation/targets';
import { watchTotal } from '@/islands/build/watches';
import { type CategoryKey } from '@/lib/catalog/categories';
import { type Specs } from '@/types/catalog';

const pool: Cand[] = data.raw.smarty.map((p, i) => {
  const sp = { ...p.specs } as Specs;
  if (sp.gpuChip) sp.boardPowerW = boardPowerRow(sp.gpuChip, sp.vramGb)?.boardPowerW ?? undefined;
  return { id: 'sample' + i, cat: p.cat as CategoryKey, sp, n: p.title, b: null, p: p.price };
});
const request: Request = { purpose: 'gaming', resolution: 'fhd', budget: 3000000 };
const part = (cat: CategoryKey) => pool.find((c) => c.cat === cat)!;

describe('complete build selection', () => {
  it('uses the same resolutions on fixed pages and at the budget slider', () => {
    for (const preset of PRESETS.filter((x) => x.slug.startsWith('herni-pc-do-')))
      expect(defaultResolution(preset.req.budget / 100)).toBe(preset.req.resolution);
  });
  it('fits exactly, excludes incomplete results and reports a reachable minimum', () => {
    const failed = recommend({ ...request, budget: 1000000 }, pool);
    expect(failed.ok).toBe(false);
    expect(failed.cheapestTotal).toBeGreaterThan(1000000);
    const exact = recommend({ ...request, budget: failed.cheapestTotal! }, pool);
    expect(exact.ok).toBe(true);
    expect(exact.total).toBe(failed.cheapestTotal);
    expect(recommend({ ...request, budget: exact.total - 1 }, pool).ok).toBe(false);
    expect(
      recommend(
        request,
        pool.filter((c) => c.cat !== 'ssd'),
      ).cheapestTotal,
    ).toBeUndefined();
  });
  it('skips the cheapest unusable board, enclosure and GPU variant regardless of catalog order', () => {
    const unusable = [
      { ...part('motherboard'), sp: { ...part('motherboard').sp, m2Slots: 0 } },
      { ...part('case'), sp: { ...part('case').sp, caseMaxPsuMm: 30 } },
      { ...part('gpu'), sp: { ...part('gpu').sp, gpuLengthMm: 900 } },
    ].map((c, i) => ({ ...c, id: 'broken' + i, p: 10 }));
    const full = [...pool, ...unusable];
    const expected = recommend(request, pool);
    expect(expected.ok).toBe(true);
    expect(recommend(request, full.reverse())).toEqual(expected);
  });
  it('cannot count an unavailable cooler as quiet or drop the requested data disk', () => {
    expect(
      recommend(
        { ...request, quiet: true },
        pool.filter((c) => c.cat !== 'cooler'),
      ).ok,
    ).toBe(false);
    expect(
      recommend(
        { ...request, purpose: 'server' },
        pool.filter((c) => c.cat !== 'hdd'),
      ).ok,
    ).toBe(false);
  });
  it('uses a matching measured game, memory and resolution and never fills in a missing result', () => {
    const goal = { ...request, game: 'cyberpunk-2077', minFps: 100 };
    const result = recommend(goal, pool);
    expect(result.ok).toBe(true);
    expect(measurement(part('gpu').sp, goal)?.value).toBe(108.3);
    expect(measurement({ ...part('gpu').sp, vramGb: 24 }, goal)).toBeNull();
    expect(measurement(part('gpu').sp, { ...goal, resolution: '4k' })).toBeNull();
    expect(recommend({ ...goal, minFps: 120 }, pool).ok).toBe(false);
    expect(recommend({ ...goal, game: 'missing' }, pool).ok).toBe(false);
    expect(recommend({ ...goal, game: '', minFps: 60 }, pool).ok).toBe(true);
  });
  it('counts quantities and never treats an unavailable part as a drop', () => {
    const items = [
      { slot: 'ssd', id: 'disk000', qty: 2 },
      { slot: 'gpu', id: 'gpu000', qty: 1 },
    ] as const;
    expect(watchTotal([...items], { disk000: 12000, gpu000: 50000 })).toBe(74000);
    expect(watchTotal([...items], { disk000: 12000 })).toBeNull();
  });
});
