// hreflang for the cs-CZ (slozpc.cz) <-> sk-SK (pcnamieru.sk) pair. Design (identical on both sites, see docs/SEO.md):
//   - x-default = the cs-CZ URL; pages with a real counterpart emit self + counterpart + x-default, all others nothing;
//   - exact page pairs and category/facet prefix renames live in src/data/hreflang-map.json (same file on both sites,
//     generated and verified by scripts/generation/hreflang-map.ts);
//   - products (id = sha1("ean:<EAN>")[:10]) and facet landing pages are paired at build time through the other site's
//     published /data/hreflang-index.json (fetched by scripts/generation/hreflang-remote.ts, failure = no product hreflang).

export type Site = 'cs' | 'sk';
export interface Alternates {
  cs?: string;
  sk?: string;
  xDefault?: string;
}
export interface HreflangMap {
  pages: Array<[string, string]>;
  prefixes: Array<[string, string]>;
}
/** key -> local path. Keys: product id, or `u:<cs-normalised path>` for facet landing pages. */
export type HreflangIndex = Record<string, string>;

export const ORIGIN: Record<Site, string> = { cs: 'https://slozpc.cz', sk: 'https://pcnamieru.sk' };
export const HREFLANG: Record<Site, string> = { cs: 'cs-CZ', sk: 'sk-SK' };
export const LOCALE: Record<Site, string> = { cs: 'cs_CZ', sk: 'sk_SK' };
const OTHER: Record<Site, Site> = { cs: 'sk', sk: 'cs' };

const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

export interface Deps {
  map: HreflangMap;
  self: Site;
  /** product id -> local path and the keys of the local facet pages (only indexable ones). */
  local: HreflangIndex;
  /** the other site's index, or null when it could not be fetched. */
  remote: HreflangIndex | null;
}

/** Facet key of a local path: the Czech-normalised path (identity on the Czech site). */
export function normalise(path: string, d: Pick<Deps, 'map' | 'self'>): string {
  if (d.self === 'cs') return path;
  const exact = d.map.pages.find(([, s]) => s === path);
  if (exact) return exact[0];
  for (const [c, s] of d.map.prefixes) if (path.startsWith(s)) return c + path.slice(s.length);
  return path;
}

export function createAlternates(d: Deps): (pathname: string) => Alternates {
  const here = d.self;
  const there = OTHER[here];
  const idx = d.self === 'sk' ? 1 : 0;
  const pairOf = new Map(d.map.pages.map((p) => [p[idx]!, p[1 - idx]!]));
  const keyOf = new Map<string, string>();
  for (const [k, v] of Object.entries(d.local)) keyOf.set(v, k);
  return (pathname) => {
    const path = slash(pathname);
    let other = pairOf.get(path);
    if (!other && d.remote) {
      const key = keyOf.get(path);
      other = key ? d.remote[key] : undefined;
    }
    if (!other) return {};
    const mine = ORIGIN[here] + path;
    const theirs = ORIGIN[there] + other;
    const out: Alternates = { [here]: mine, [there]: theirs };
    out.xDefault = out.cs;
    return out;
  };
}

/** <link rel="alternate"> entries for one page; empty when the page has no counterpart. */
export function hreflangLinks(a: Alternates): Array<{ hreflang: string; href: string }> {
  if (!a.cs || !a.sk) return [];
  return [
    { hreflang: HREFLANG.cs, href: a.cs },
    { hreflang: HREFLANG.sk, href: a.sk },
    { hreflang: 'x-default', href: a.xDefault ?? a.cs },
  ];
}

