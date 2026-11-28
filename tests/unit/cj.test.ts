import { describe, expect, it, vi } from 'vitest';
import { CjClient } from '@/lib/affiliate/cj/client';
import { normalizeCj } from '@/lib/affiliate/cj/normalizer';
import { isCjClickUrl } from '@/lib/affiliate/cj/validation';
import { CjAuthError, CjRateLimitError, type CjProduct } from '@/lib/affiliate/cj/types';
import { ehubLink } from '@/lib/affiliate/ehub/links';

const product = (over: Partial<CjProduct> = {}): CjProduct => ({
  id: '1',
  title: 'Amd Ryzen 7 9700X',
  gtin: '00730143315593',
  mpn: null,
  brand: 'AMD',
  productType: ['Elektronika > Počítače > Počítačové komponenty > CPU'],
  condition: 'New',
  availability: 'in stock',
  price: { amount: '6890.00', currency: 'CZK' },
  salePrice: null,
  link: 'https://allegro.cz/nabidka/1',
  imageLink: null,
  linkCode: { clickUrl: 'https://www.tkqlhce.com/click-101944984-1' },
  ...over,
});

describe('CJ normaliser', () => {
  it('converts price to haléře and classifies', () => expect(normalizeCj(product())).toMatchObject({ price: 689000, cat: 'cpu', ean: '0730143315593', isNew: true }));
  it('drops offers without an official tracking URL', () => expect(normalizeCj(product({ linkCode: { clickUrl: 'https://evil.example/r' } }))).toBeNull());
  it('drops invalid or foreign-currency prices', () => {
    expect(normalizeCj(product({ price: { amount: '0', currency: 'CZK' } }))).toBeNull();
    expect(normalizeCj(product({ price: { amount: '100', currency: 'EUR' } }))).toBeNull();
  });
  it('validates click hosts', () => {
    expect(isCjClickUrl('https://www.anrdoezrs.net/click-1')).toBe(true);
    expect(isCjClickUrl('http://www.anrdoezrs.net/click-1')).toBe(false);
    expect(isCjClickUrl('https://anrdoezrs.net.evil.com/x')).toBe(false);
  });
  it('eHub link only accepts a valid a_bid and encodes the target', () => {
    expect(ehubLink('1651aa06', 'https://www.smarty.cz/a?b=1')).toContain('desturl=https%3A%2F%2Fwww.smarty.cz%2Fa%3Fb%3D1');
    expect(() => ehubLink('x', 'https://a')).toThrow();
  });
});

describe('CJ client safety', () => {
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
  it('stops on 401', async () => {
    const c = new CjClient({ token: 't', spend: () => {}, fetchImpl: vi.fn(async () => new Response('', { status: 401 })), minIntervalMs: 0 });
    await expect(c.query('{}')).rejects.toBeInstanceOf(CjAuthError);
  });
  it('stops on 429 without retrying', async () => {
    const f = vi.fn(async () => new Response('', { status: 429 }));
    const c = new CjClient({ token: 't', spend: () => {}, fetchImpl: f, minIntervalMs: 0 });
    await expect(c.query('{}')).rejects.toBeInstanceOf(CjRateLimitError);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('checks the budget before every request', async () => {
    const spend = vi.fn(() => {
      throw new Error('budget');
    });
    const f = vi.fn();
    const c = new CjClient({ token: 't', spend, fetchImpl: f as unknown as typeof fetch, minIntervalMs: 0 });
    await expect(c.query('{}')).rejects.toThrow('budget');
    expect(f).not.toHaveBeenCalled();
  });
  it('rejects malformed responses', async () => {
    const c = new CjClient({ token: 't', spend: () => {}, fetchImpl: vi.fn(async () => ok({ data: { foo: 1 } })), minIntervalMs: 0 });
    await expect(c.query('{}')).rejects.toThrow();
  });
  it('returns validated results', async () => {
    const c = new CjClient({ token: 't', spend: () => {}, fetchImpl: vi.fn(async () => ok({ data: { shoppingProducts: { totalCount: 1, resultList: [product()] } } })), minIntervalMs: 0 });
    await expect(c.query('{}')).resolves.toMatchObject({ totalCount: 1 });
  });
});
