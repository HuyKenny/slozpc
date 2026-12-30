import { describe, expect, it } from 'vitest';
import { stepHeadroom } from '@/lib/recommendation/headroom';
import type { Cand } from '@/lib/recommendation';

const c = (id: string, cat: Cand['cat'], p: number): Cand => ({ id, cat, n: id, b: null, p, sp: {} });
const pool = [c('cpu1', 'cpu', 5000), c('cpu2', 'cpu', 9000), c('mb1', 'motherboard', 3000), c('mb2', 'motherboard', 4000), c('psu1', 'psu', 2000)];

describe('stepHeadroom', () => {
  it('reserves the cheapest part of every other empty required slot', () => {
    const h = stepHeadroom({ budget: 20000, items: [], pool, slot: 'cpu', requiredSlots: ['cpu', 'motherboard', 'psu'] });
    expect(h.reserve).toBe(5000);
    expect(h.maxForSlot).toBe(15000);
    expect(h.over).toBe(false);
  });
  it('does not count the current slot as spent and counts chosen parts', () => {
    const h = stepHeadroom({ budget: 20000, items: [{ slot: 'cpu', id: 'cpu2', qty: 1 }, { slot: 'motherboard', id: 'mb2', qty: 1 }], pool, slot: 'cpu', requiredSlots: ['cpu', 'motherboard', 'psu'] });
    expect(h.spent).toBe(4000);
    expect(h.reserve).toBe(2000);
    expect(h.maxForSlot).toBe(14000);
  });
  it('is over when the rest cannot fit, maxForSlot never negative', () => {
    const h = stepHeadroom({ budget: 4000, items: [], pool, slot: 'cpu', requiredSlots: ['cpu', 'motherboard', 'psu'] });
    expect(h.over).toBe(true);
    expect(h.maxForSlot).toBe(0);
  });
  it('lists required slots without any priced part instead of guessing', () => {
    const h = stepHeadroom({ budget: 20000, items: [], pool, slot: 'cpu', requiredSlots: ['cpu', 'gpu'] });
    expect(h.unpriced).toEqual(['gpu']);
    expect(h.reserve).toBe(0);
  });
});
