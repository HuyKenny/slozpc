import { describe, expect, it } from 'vitest';
import { activeChips, applyFilters, emptyFilter, facetInfo, facetsFor, parseHash, sortsFor, toHash, type FilterState } from '@/lib/catalog/filters';
import type { CatalogRow, Specs } from '@/types/catalog';

const row = (id: string, p: number | null, sp: Specs, o: Partial<CatalogRow> = {}): CatalogRow => ({ id, slug: id, n: `Produkt ${id}`, b: 'AMD', img: null, p, s: 1, d: 0, sp, o: [['smarty', p ?? 0, 0, 'https://x', '2026-11-28']], ...o });
const cpus = [
  row('a', 450000, { socket: 'AM5', cores: 6, igpu: true, memoryTypes: ['DDR5'] }),
  row('b', 990000, { socket: 'AM5', cores: 8, igpu: false, memoryTypes: ['DDR5'] }),
  row('c', 380000, { socket: 'LGA1700', cores: 10, igpu: true, memoryTypes: ['DDR4', 'DDR5'] }, { b: 'Intel', d: 5, s: 2 }),
  row('d', 300000, { socket: 'AM4' }, { d: null }),
];
const defs = facetsFor('cpu');
const st = (p: Partial<FilterState>): FilterState => ({ ...emptyFilter(), ...p });
const ids = (r: CatalogRow[]) => r.map((x) => x.id).sort();

describe('filters', () => {
  it('multi: OR inside a facet, AND between facets; arrays match any value', () => {
    expect(ids(applyFilters(cpus, st({ multi: { socket: ['AM5', 'AM4'] } }), defs))).toEqual(['a', 'b', 'd']);
    expect(ids(applyFilters(cpus, st({ multi: { socket: ['AM5'], brand: ['AMD'] } }), defs))).toEqual(['a', 'b']);
    expect(ids(applyFilters(cpus, st({ multi: { memoryTypes: ['DDR4'] } }), defs))).toEqual(['c']);
  });
  it('range: bounds inclusive, products without the value never match an active range', () => {
    expect(ids(applyFilters(cpus, st({ range: { cores: [8, null] } }), defs))).toEqual(['b', 'c']);
    expect(ids(applyFilters(cpus, st({ range: { cores: [null, 8] } }), defs))).toEqual(['a', 'b']);
    expect(ids(applyFilters(cpus, st({ range: { price: [3500, 5000] } }), defs))).toEqual(['a', 'c']);
  });
  it('bool, availability, several shops', () => {
    expect(ids(applyFilters(cpus, st({ bool: { igpu: false } }), defs))).toEqual(['b']);
    expect(ids(applyFilters(cpus, st({ stock: 'now' }), defs))).toEqual(['a', 'b']);
    expect(ids(applyFilters(cpus, st({ stock: '3' }), defs))).toEqual(['a', 'b']);
    expect(ids(applyFilters(cpus, st({ multiShop: true }), defs))).toEqual(['c']);
  });
  it('option counts ignore the facet itself but respect the others', () => {
    const info = facetInfo(cpus, st({ multi: { socket: ['AM5'] }, bool: { igpu: true } }), defs);
    expect(info.socket!.options).toEqual([
      ['AM4', 0],
      ['AM5', 1],
      ['LGA1700', 1],
    ]);
    expect(info.cores).toMatchObject({ min: 6, max: 10, missing: 1 });
  });
  it('hash round trip, legacy single value, junk ignored', () => {
    const s = st({ q: 'ryzen', multi: { socket: ['AM5', 'AM4'], brand: ['AMD'] }, range: { cores: [6, 16], price: [null, 9000] }, bool: { igpu: true }, stock: 'now', compat: 1, sort: 'cores', page: 2 });
    expect(parseHash(`#${toHash(s)}`, defs)).toEqual(s);
    expect(parseHash('#f.socket=AM5', defs).multi.socket).toEqual(['AM5']);
    const junk = parseHash('#f.nope=1&r.cores=abc-<x>&b.socket=1&strana=-5&' + 'q=' + 'x'.repeat(500), defs);
    expect(junk.multi).toEqual({});
    expect(junk.range.cores).toEqual([null, null]);
    expect(junk.bool).toEqual({});
    expect(junk.page).toBe(1);
    expect(junk.q.length).toBe(80);
  });
  it('chips describe and remove each active filter', () => {
    const s = st({ multi: { socket: ['AM5'] }, range: { cores: [8, null] } });
    const chips = activeChips(s, defs);
    expect(chips.map((c) => c.label)).toEqual(['Patice: AM5', 'Počet jader: od 8']);
    expect(chips[0]!.remove(s).multi.socket).toEqual([]);
  });
  it('price per GB sort (storage)', () => {
    const ssd = [row('x', 100000, { capacityGb: 500 }), row('y', 150000, { capacityGb: 1000 }), row('z', 90000, {})];
    const cmp = sortsFor('ssd').find((s) => s.key === 'gb')!.cmp;
    expect([...ssd].sort(cmp).map((r) => r.id)).toEqual(['y', 'x', 'z']);
  });
});
