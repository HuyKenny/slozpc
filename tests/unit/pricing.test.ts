import { describe, expect, it } from 'vitest';
import { buildPrice, formatCzk, optimize, type Line } from '@/lib/pricing';
import type { Offer } from '@/types/catalog';

const o = (shop: string, price: number, shipping: number | null = null): Offer => ({ shop, price, url: 'https://example.com/', dispatchDays: 0, shipping, seen: '2026-11-28', title: 'x' });

describe('build price', () => {
  it('sums the cheapest offer × quantity and reports unpriced lines', () => {
    const lines: Line[] = [
      { id: 'a', name: 'A', qty: 2, offers: [o('s1', 1000), o('s2', 900)] },
      { id: 'b', name: 'B', qty: 1, offers: [] },
    ];
    expect(buildPrice(lines)).toEqual({ total: 1800, priced: 1, unpriced: ['b'] });
  });
  it('formats CZK', () => expect(formatCzk(1234500)).toBe('12 345 Kč'));
});

describe('purchase optimisation', () => {
  const lines: Line[] = [
    { id: 'cpu', name: 'CPU', qty: 1, offers: [o('a', 500000), o('b', 480000)] },
    { id: 'gpu', name: 'GPU', qty: 1, offers: [o('a', 1000000), o('c', 950000)] },
    { id: 'ram', name: 'RAM', qty: 1, offers: [o('a', 200000)] },
  ];
  it('cheapest parts may use many shops', () => {
    const p = optimize(lines);
    expect(p.cheapestParts.items).toBe(480000 + 950000 + 200000);
    expect(p.cheapestParts.shops).toEqual(['a', 'b', 'c']);
  });
  it('fewest shipments finds the single shop covering everything', () => {
    const p = optimize(lines);
    expect(p.fewestShipments?.shops).toEqual(['a']);
    expect(p.fewestShipments?.items).toBe(1700000);
  });
  it('unknown shipping marks results as approximate', () => expect(optimize(lines).shippingKnown).toBe(false));
  it('known shipping is counted once per shop', () => {
    const l: Line[] = [
      { id: 'x', name: 'X', qty: 1, offers: [o('a', 1000, 100)] },
      { id: 'y', name: 'Y', qty: 1, offers: [o('a', 1000, 100)] },
    ];
    expect(optimize(l).cheapestWithShipping?.total).toBe(2100);
  });
});
