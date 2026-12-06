import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/data', () => ({
  products: () => [{ cat: 'cpu', slug: 'amd-ryzen-5-7600' }],
  allFacets: () => [{ cat: 'cpu', slug: 'socket-am5' }],
}));
const { safeHref } = await import('@/lib/links');

describe('safeHref', () => {
  it('keeps links to existing products and facets', () => {
    expect(safeHref('/komponenty/procesory/amd-ryzen-5-7600/')).toBe('/komponenty/procesory/amd-ryzen-5-7600/');
    expect(safeHref('/komponenty/procesory/socket-am5/')).toBe('/komponenty/procesory/socket-am5/');
  });
  it('falls back to the category when the product page is not generated', () => {
    expect(safeHref('/komponenty/procesory/amd-ryzen-5-5500/')).toBe('/komponenty/procesory/');
    expect(safeHref('/komponenty/procesory/amd-ryzen-5-5500/#nabidky')).toBe('/komponenty/procesory/');
  });
  it('leaves everything else alone', () => {
    expect(safeHref('/komponenty/procesory/')).toBe('/komponenty/procesory/');
    expect(safeHref('/poradna/jak-vybrat-procesor/')).toBe('/poradna/jak-vybrat-procesor/');
    expect(safeHref('https://example.com/komponenty/x/y/')).toBe('https://example.com/komponenty/x/y/');
    expect(safeHref(undefined)).toBeUndefined();
    expect(safeHref('/komponenty/neexistuje/y/')).toBe('/komponenty/neexistuje/y/');
  });
});
