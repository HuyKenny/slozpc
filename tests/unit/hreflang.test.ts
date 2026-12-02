import { describe, expect, it } from 'vitest';
import realMap from '../../src/data/hreflang-map.json';
import { createAlternates, hreflangLinks, normalise, type HreflangMap } from '../../src/lib/hreflangCore';

const map: HreflangMap = {
  pages: [
    ['/', '/'],
    ['/herni-pc/', '/herne-pc/'],
    ['/komponenty/zakladni-desky/', '/komponenty/zakladne-dosky/'],
    ['/komponenty/monitory/prohnute/', '/komponenty/monitory/zakrivene/'],
  ],
  prefixes: [['/komponenty/zakladni-desky/', '/komponenty/zakladne-dosky/']],
};
const sk = createAlternates({
  map,
  self: 'sk',
  local: { aaa111: '/komponenty/procesory/a-cpu/', 'u:/komponenty/zakladni-desky/am5/': '/komponenty/zakladne-dosky/am5/' },
  remote: { aaa111: '/komponenty/procesory/cs-cpu/', 'u:/komponenty/zakladni-desky/am5/': '/komponenty/zakladni-desky/am5/' },
});
const cs = createAlternates({
  map,
  self: 'cs',
  local: { aaa111: '/komponenty/procesory/cs-cpu/', 'u:/komponenty/zakladni-desky/am5/': '/komponenty/zakladni-desky/am5/' },
  remote: { aaa111: '/komponenty/procesory/a-cpu/', 'u:/komponenty/zakladni-desky/am5/': '/komponenty/zakladne-dosky/am5/' },
});

describe('hreflang', () => {
  it('pairs pages by the map with self, counterpart and x-default = cs', () => {
    expect(sk('/herne-pc/')).toEqual({ sk: 'https://pcnamieru.sk/herne-pc/', cs: 'https://slozpc.cz/herni-pc/', xDefault: 'https://slozpc.cz/herni-pc/' });
    expect(sk('/')).toMatchObject({ cs: 'https://slozpc.cz/', sk: 'https://pcnamieru.sk/' });
    expect(sk('/herne-pc')).toEqual(sk('/herne-pc/'));
  });
  it('emits nothing for pages without a counterpart', () => {
    expect(sk('/o-nas-neexistuje/')).toEqual({});
    expect(hreflangLinks({})).toEqual([]);
  });
  it('is reciprocal: following the cs link and asking the cs site returns the sk page', () => {
    for (const [c, s] of [...map.pages.map((p) => [p[0], p[1]] as const), ['/komponenty/procesory/cs-cpu/', '/komponenty/procesory/a-cpu/'] as const, ['/komponenty/zakladni-desky/am5/', '/komponenty/zakladne-dosky/am5/'] as const]) {
      const a = sk(s);
      expect(a.cs).toBe(`https://slozpc.cz${c}`);
      const b = cs(new URL(a.cs!).pathname);
      expect(b.sk).toBe(`https://pcnamieru.sk${s}`);
      expect(b.cs).toBe(a.cs);
      expect(b.xDefault).toBe(a.xDefault);
    }
  });
  it('pairs products by id only when both sites have them, and facets through normalised prefixes', () => {
    expect(sk('/komponenty/procesory/a-cpu/').cs).toBe('https://slozpc.cz/komponenty/procesory/cs-cpu/');
    expect(sk('/komponenty/procesory/only-sk/')).toEqual({});
    const noRemote = createAlternates({ map, self: 'sk', local: { aaa111: '/x/' }, remote: null });
    expect(noRemote('/x/')).toEqual({});
    expect(sk('/komponenty/zakladne-dosky/am5/').cs).toBe('https://slozpc.cz/komponenty/zakladni-desky/am5/');
  });
  it('normalises sk paths to the cs key', () => {
    expect(normalise('/komponenty/zakladne-dosky/am5/', { map, self: 'sk' })).toBe('/komponenty/zakladni-desky/am5/');
    expect(normalise('/komponenty/monitory/zakrivene/', { map, self: 'sk' })).toBe('/komponenty/monitory/prohnute/');
    expect(normalise('/komponenty/zakladni-desky/am5/', { map, self: 'cs' })).toBe('/komponenty/zakladni-desky/am5/');
  });
  it('renders three links (cs-CZ, sk-SK, x-default)', () => {
    expect(hreflangLinks(sk('/herne-pc/')).map((l) => l.hreflang)).toEqual(['cs-CZ', 'sk-SK', 'x-default']);
  });
});

describe('hreflang-map.json', () => {
  const m = realMap as HreflangMap;
  it('has unique, slash-terminated, well-formed pairs', () => {
    expect(new Set(m.pages.map((p) => p[0])).size).toBe(m.pages.length);
    expect(new Set(m.pages.map((p) => p[1])).size).toBe(m.pages.length);
    for (const [c, s] of [...m.pages, ...m.prefixes]) for (const p of [c, s]) expect(p).toMatch(/^\/([a-z0-9.-]+\/)*$/);
  });
  it('is reciprocal on the real map', () => {
    const real = (self: 'sk' | 'cs') => createAlternates({ map: m, self, local: {}, remote: null });
    const skA = real('sk');
    const csA = real('cs');
    for (const [c, s] of m.pages) {
      expect(skA(s).cs).toBe(`https://slozpc.cz${c}`);
      expect(csA(c).sk).toBe(`https://pcnamieru.sk${s}`);
    }
  });
});
