import { describe, expect, it } from 'vitest';
import { verifiedPsu } from '@/lib/catalog/verifiedPsu';
import { compatibleWith } from '@/lib/catalog/related';
import { candidateStatus } from '@/lib/compatibility';
import type { Product } from '@/types/catalog';

const ean = '4710273779942';
const params: Product['params'] = [['výkon zdroje', '650 W'], ['formát zdroje', 'ATX']];
const make = (id: string, cat: Product['cat'], specs: Product['specs']): Product => ({
  id, slug: id, cat, name: id, specs, specSrc: {}, params: [], brand: null, eans: [],
  img: null, source: 'fixture', firstSeen: '2026-12-21', offers: [{
    shop: 'smarty', price: 100000, url: 'https://ehub.cz/', shipping: null, dispatchDays: null, title: id, seen: '2026-12-21',
  }],
});

describe('XPG Probe 600 W exact-EAN correction', () => {
  it('uses the verified total rather than the supplier value and drops only the superseded display param', () => {
    expect(verifiedPsu('psu', ean, params)).toMatchObject({
      watts: 600, params: [['formát zdroje', 'ATX']], source: expect.stringContaining('xpg.com/'),
    });
    expect(params[0]).toEqual(['výkon zdroje', '650 W']);
    expect(verifiedPsu('psu', '4710273779943', params)).toBeUndefined();
    expect(verifiedPsu('gpu', ean, params)).toBeUndefined();
    expect(verifiedPsu('psu', null, params)).toBeUndefined();
  });

  it('removes this PSU from 650 W recommendations without removing genuine compatible options', () => {
    const probe = make('probe600', 'psu', { psuW: verifiedPsu('psu', ean, params)!.watts, psu8pin: 2 });
    const good = make('rated650', 'psu', { psuW: 650, psu8pin: 2 });
    const gpu = make('sapphire-rx9070', 'gpu', { gpuRecommendedPsuW: 650, gpuPower: '2x 8pin' });
    expect(compatibleWith(gpu, [probe, good])).toEqual([{ cat: 'psu', items: [good] }]);
    expect(candidateStatus({ gpu: [{ ...gpu, qty: 1 }] }, 'psu', { ...probe, qty: 1 }).status).toBe('WARNING');
    expect(compatibleWith({ ...gpu, specs: { ...gpu.specs, gpuRecommendedPsuW: 550 } }, [probe])).toEqual([{ cat: 'psu', items: [probe] }]);
  });
});
