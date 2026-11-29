import { describe, expect, it } from 'vitest';
import { ranking, versus } from '@/lib/games/value';
import type { FpsData } from '@/lib/games/fps';

const d: FpsData = {
  tests: [
    { id: 't1', source: 'S', title: 'T1', url: 'https://x', date: '2026-01-01', cpu: 'c', settings: 's' },
    { id: 't2', source: 'S', title: 'T2', url: 'https://y', date: '2026-01-01', cpu: 'c', settings: 's' },
  ],
  games: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map((slug) => ({ slug, name: slug.toUpperCase(), urls: {} })),
  gpus: [
    { chip: 'A', vramGb: 8, label: 'A', test: 't1', fps: { g1: [100, 50, null], g2: [100, 50, null], g3: [100, 50, null], g4: [100, 50, null], g5: [100, 50, null], g6: [1, 1, null] }, notes: { g6: 'broken' } },
    { chip: 'B', vramGb: 16, label: 'B', test: 't1', fps: { g1: [200, 80, null], g2: [200, 80, null], g3: [200, 80, null], g4: [200, 80, null], g5: [200, 80, null], g6: [200, 80, null] } },
    { chip: 'C', vramGb: 8, label: 'C', test: 't2', fps: { g1: [300, null, null] } },
  ],
};
const price = (chip: string) => (chip === 'A' ? { low: 1_000_000, cards: 2 } : chip === 'B' ? { low: 4_000_000, cards: 1 } : null);

describe('FPS value (ranking / versus)', () => {
  it('averages only clean games common to all cards of one test', () => {
    const r = ranking('t1', 0, price, d)!;
    expect(r.games.map((g) => g.slug)).toEqual(['g1', 'g2', 'g3', 'g4', 'g5']); // g6 has a note
    expect(r.rows.map((x) => [x.gpu.chip, x.avg])).toEqual([['B', 200], ['A', 100]]);
    expect(r.rows.find((x) => x.gpu.chip === 'A')!.perFps).toBe(10_000); // 10 000 Kč / 100 FPS = 100 Kč = 10 000 haléřů
  });
  it('never compares cards from different tests', () => {
    expect(versus('A', 8, 'C', 8, d)).toBeNull();
    const v = versus('A', 8, 'B', 16, d)!;
    expect(v.avg[0]).toEqual({ res: 0, n: 5, a: 100, b: 200 });
    expect(v.avg[2]).toBeNull();
  });
});

describe('ranking drops a card measured with different settings instead of the games', () => {
  it('keeps the games and lists the card as excluded', () => {
    const d2: FpsData = { ...d, gpus: [...d.gpus, { chip: 'N', vramGb: 8, label: 'N', test: 't1', fps: Object.fromEntries(['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map((g) => [g, [50, 20, null]])) as FpsData['gpus'][number]['fps'], notes: { g1: 'x', g2: 'x', g3: 'x', g4: 'x', g5: 'x' } }] };
    const r = ranking('t1', 0, () => null, d2)!;
    expect(r.excluded.map((g) => g.chip)).toEqual(['N']);
    expect(r.games).toHaveLength(5);
  });
});
