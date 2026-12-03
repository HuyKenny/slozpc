import { describe, expect, it } from 'vitest';
import { fitToBudget } from '@/lib/recommendation/fit';
import { checkBuild, type Build } from '@/lib/compatibility';
import type { Cand } from '@/lib/recommendation';

const gpu = (id: string, p: number, chip: string, vram: number): Cand => ({ id, cat: 'gpu', n: `GPU ${id}`, b: null, p, sp: { gpuChip: chip, vramGb: vram, gpuLengthMm: 250, gpuPower: '1x 8pin', gpuRecommendedPsuW: 550 } });
const psu = (id: string, p: number, w: number): Cand => ({ id, cat: 'psu', n: `PSU ${id}`, b: null, p, sp: { psuW: w, psu8pin: 3, psuFormat: 'ATX' } });
const pc: Cand = { id: 'case000001', cat: 'case', n: 'Case', b: null, p: 100000, sp: { caseFormFactors: ['ATX'], caseMaxGpuMm: 400 } };
const pool = [
  gpu('g1', 900000, 'RTX 5060', 8),
  gpu('g1cheap', 700000, 'RTX 5060', 8),
  gpu('g0', 550000, 'RTX 5050', 8),
  psu('p1', 200000, 650),
  psu('p1cheap', 150000, 650),
  psu('p0', 120000, 550),
  pc,
];
const items = [
  { slot: 'gpu' as const, id: 'g1', qty: 1 },
  { slot: 'psu' as const, id: 'p1', qty: 1 },
  { slot: 'case' as const, id: 'case000001', qty: 1 },
];

describe('fitToBudget', () => {
  it('uses equivalents first (same part, lower price)', () => {
    const r = fitToBudget(items, pool, 950_000);
    expect(r.steps.every((s) => s.kind === 'equivalent')).toBe(true);
    expect(r.items.find((x) => x.slot === 'gpu')?.id).toBe('g1cheap');
    expect(r.items.find((x) => x.slot === 'psu')?.id).toBe('p1cheap');
    expect(r.fits).toBe(true);
  });
  it('never touches a locked slot', () => {
    const r = fitToBudget(items, pool, 500_000, new Set(['gpu'] as const));
    expect(r.items.find((x) => x.slot === 'gpu')?.id).toBe('g1');
    expect(r.fits).toBe(false);
  });
  it('falls back to a cheaper model and stays compatible', () => {
    const r = fitToBudget(items, pool, 850_000);
    expect(r.fits).toBe(true);
    const build: Build = {};
    for (const it of r.items) {
      const c = pool.find((x) => x.id === it.id)!;
      (build[it.slot] ??= []).push({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: it.qty });
    }
    expect(checkBuild(build).counts.INCOMPATIBLE).toBe(0);
  });
  it('an impossible budget ends without looping and says it does not fit', () => {
    const r = fitToBudget(items, pool, 10_000);
    expect(r.fits).toBe(false);
    expect(r.steps.length).toBeLessThan(40);
  });
  it('nothing to do within budget', () => {
    expect(fitToBudget(items, pool, 5_000_000).steps).toEqual([]);
  });
});

import { dominatedGpus } from '@/lib/recommendation';
import type { FpsData } from '@/lib/games/fps';

describe('dominatedGpus (measured value only)', () => {
  const game = (n: string) => ({ slug: n, name: n, urls: {} });
  const d: FpsData = {
    tests: [{ id: 't', source: 'T', title: 't', url: 'https://x', date: '2026-01', cpu: 'c', settings: 's' }],
    games: ['a', 'b', 'c', 'd', 'e'].map(game),
    gpus: [
      { chip: 'GeForce RTX 5060', vramGb: 8, label: 'a', test: 't', fps: Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((g) => [g, [100, 80, 40]])) },
      { chip: 'GeForce RTX 5050', vramGb: 8, label: 'b', test: 't', fps: Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((g) => [g, [100, 80, 40]])) },
      { chip: 'GeForce RTX 5070', vramGb: 12, label: 'c', test: 't', fps: Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((g) => [g, [150, 120, 70]])) },
    ] as never,
  };
  const g = (id: string, p: number, chip: string, vram: number): Cand => ({ id, cat: 'gpu', n: id, b: null, p, sp: { gpuChip: chip, vramGb: vram } });
  it('drops the dearer card that is not faster; keeps faster ones and unmeasured ones', () => {
    const list = [g('1', 700000, 'GeForce RTX 5060', 8), g('2', 600000, 'GeForce RTX 5050', 8), g('3', 1100000, 'GeForce RTX 5070', 12), g('4', 900000, 'GeForce RTX 9999', 8)];
    const dom = dominatedGpus(list, 'fhd', d);
    expect([...dom]).toEqual(['GeForce RTX 5060|8']);
  });
});
