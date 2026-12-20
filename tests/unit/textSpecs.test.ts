import { describe, expect, it } from 'vitest';
import { textSpecs } from '@/lib/catalog/textSpecs';
import { mergeSpecs } from '@/lib/catalog/candidates';

describe('textSpecs: literal values from a wholesaler description', () => {
  it('motherboard: M.2 and SATA counts', () => {
    expect(textSpecs('motherboard', 'AMD B550, socket AMD AM4, 4× DDR4 4600MHz (OC), 4× SATA III, 2× M.2, USB 3.2 Gen 2, formát mATX (Micro ATX) (90MB14I0-M0EAY0)')).toEqual({ m2Slots: 2, sataPorts: 4 });
    expect(textSpecs('motherboard', 'AMD B550, socket AMD AM4, 1x M.22 vstup')).toEqual({});
  });
  it('psu: depth is the length of the unit, inside a sane range', () => {
    expect(textSpecs('psu', '350W, ATX, 1 ks PCIe (6-pin), hloubka 144 mm (EP350PP12B)')).toEqual({ psuLengthMm: 144 });
    expect(textSpecs('psu', 'hloubka 14 mm').psuLengthMm).toBeUndefined();
  });
  it('case: cooler, GPU and PSU limits', () => {
    expect(textSpecs('case', 'MITX, 1x140mm a 2x92mm, max. výška chladiče 165 mm, max. délka grafické karty 310 mm, délka zdroje160 mm, bez zdroje')).toEqual({ caseMaxCoolerMm: 165, caseMaxGpuMm: 310, caseMaxPsuMm: 160 });
    expect(textSpecs('case', 'max. výška chladiče 163,9 mm').caseMaxCoolerMm).toBeCloseTo(163.9);
  });
  it('ssd: sequential read only from a "čtení" statement', () => {
    expect(textSpecs('ssd', 'M.2 2280, čtení 3 500 MB/s, zápis 3 000 MB/s').readMbs).toBe(3500);
    expect(textSpecs('ssd', 'zápis 3 000 MB/s').readMbs).toBeUndefined();
  });
});

describe('mergeSpecs: non-defining values need agreement across shops', () => {
  const rows = (a: number, b: number) => [
    { title: 'ASUS PRIME B550M-A', specs: { socket: 'AM4', m2Slots: a } },
    { title: 'ASUS PRIME B550M-A', specs: { socket: 'AM4', m2Slots: b } },
  ];
  it('keeps an agreed value and drops a disputed one', () => {
    expect(mergeSpecs('motherboard', rows(2, 2)).m2Slots).toBe(2);
    expect(mergeSpecs('motherboard', rows(2, 3)).m2Slots).toBeUndefined();
    expect(mergeSpecs('motherboard', rows(2, 3)).socket).toBe('AM4');
  });
});
