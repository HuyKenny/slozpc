import { describe, expect, it } from 'vitest';
import { matchProduct, normEan, variantConflicts } from '@/lib/matching';

describe('EAN normalisation', () => {
  it('GTIN-14 with leading zeros equals EAN-13', () => expect(normEan('00730143315593')).toBe(normEan('0730143315593')));
  it('rejects a wrong check digit', () => expect(normEan('0730143315594')).toBeNull());
  it('UPC-12 is padded', () => expect(normEan('730143315593')).toBe('0730143315593'));
});

describe('variants are never merged by name similarity', () => {
  it.each([
    ['GIGABYTE GeForce RTX 5070 GAMING OC 12G', 'Gigabyte GeForce Rtx 5070 Ti Gaming Oc 16G'],
    ['Samsung 990 PRO 1TB', 'Samsung 990 PRO 2TB'],
    ['AMD Ryzen 7 9700X BOX', 'AMD Ryzen 7 9700X TRAY'],
    ['Kingston FURY Beast 32GB DDR4', 'Kingston FURY Beast 32GB DDR5'],
    ['AMD Ryzen 7 9800X3D', 'AMD Ryzen 7 9700X'],
    ['Radeon RX 9070 16GB', 'Radeon RX 9070 XT 16GB'],
    ['Seasonic FOCUS GX-750', 'Seasonic FOCUS GX-850 850W'],
  ])('%s ≠ %s', (a, b) => expect(variantConflicts(a, b).length).toBeGreaterThan(0));
  it('used vs new conflicts', () => expect(variantConflicts('Intel Core i5-14400F', 'Intel Core i5-14400F použitý')).toContain('nové ≠ použité'));
  it('same product, different wording does not conflict', () => expect(variantConflicts('AMD Ryzen 7 9700X', 'Procesor Amd Ryzen 7 9700X 8x3.8 GHz AM5')).toEqual([]));
});

describe('matchProduct', () => {
  const prod = { title: 'AMD Ryzen 7 9700X', eans: ['0730143315593'], price: 689000 };
  it('same EAN matches with high confidence', () => {
    const m = matchProduct(prod, { title: 'Procesor Amd Ryzen 7 9700X Box', eans: ['00730143315593'], price: 699000 });
    expect(m).toMatchObject({ match: true, via: 'ean', review: false });
    expect(m.confidence).toBeGreaterThan(0.9);
  });
  it('same EAN with conflicting variant goes to review', () => {
    const m = matchProduct(prod, { title: 'AMD Ryzen 7 9800X3D', eans: ['0730143315593'], price: 1200000 });
    expect(m).toMatchObject({ match: false, review: true });
  });
  it('implausible price goes to review', () => expect(matchProduct(prod, { title: 'AMD Ryzen 7 9700X', eans: ['0730143315593'], price: 100000 }).review).toBe(true));
  it('no shared identifier never matches', () => expect(matchProduct(prod, { title: 'AMD Ryzen 7 9700X', eans: [], price: 689000 }).match).toBe(false));
});
