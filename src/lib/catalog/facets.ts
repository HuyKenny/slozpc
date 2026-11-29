// Programmatic landing pages ("fasety"): only a hand-picked set of single-attribute pages, and only when enough real
// products exist. No filter combinations, no parameter URLs — prevents doorway pages and index bloat.
import type { CategoryKey } from './categories';
import type { Product, Specs } from '@/types/catalog';

export interface Facet {
  cat: CategoryKey;
  slug: string;
  h1: string;
  title: string;
  lead: string;
  key: keyof Specs | 'brand';
  value: string;
  /** Filters locked on the page (defaults to { [key]: value }); compound pages lock two. */
  preset?: Record<string, string>;
}

/** Generated only from MIN_PAGE products; indexable from MIN_INDEX (thinner pages are noindex, follow). */
export const MIN_PAGE = 6;
export const MIN_INDEX = 10;

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const FFN: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX' };
const tb = (gb: number) => (gb >= 1000 && gb % 1000 === 0 ? `${gb / 1000} TB` : `${gb} GB`);

type Gen = (v: string) => Omit<Facet, 'cat' | 'key' | 'value'> | null;
/** min = generate AND index from this many products (rich data pages: GPU chip hubs carry specs, FPS and FAQ of their own). */
const RULES: Array<{ cat: CategoryKey; key: Facet['key']; gen: Gen; min?: number }> = [
  { cat: 'cpu', key: 'socket', gen: (v) => ({ slug: `socket-${slugify(v)}`, h1: `Procesory pro patici ${v}`, title: `Procesory ${v} – srovnání cen`, lead: `Procesory s paticí ${v}. Do desky se vejde jen procesor se stejnou paticí.` }) },
  { cat: 'cpu', key: 'brand', gen: (v) => (/^(amd|intel)$/i.test(v) ? { slug: slugify(v), h1: `Procesory ${v}`, title: `Procesory ${v} – ceny a parametry`, lead: `Procesory ${v} pro stolní počítače.` } : null) },
  { cat: 'gpu', key: 'vramGb', gen: (v) => ({ slug: `${v}-gb`, h1: `Grafické karty s ${v} GB paměti`, title: `Grafické karty ${v} GB – srovnání cen`, lead: `Grafické karty s ${v} GB grafické paměti.` }) },
  { cat: 'gpu', key: 'gpuVendor', gen: (v) => ({ slug: slugify(v), h1: `Grafické karty ${v}`, title: `Grafické karty ${v} – ceny a parametry`, lead: `Grafické karty s čipem ${v}.` }) },
  { cat: 'gpu', key: 'gpuChip', min: 3, gen: (v) => ({ slug: slugify(v), h1: `${v}: ceny a srovnání karet`, title: `${v} – cena, srovnání karet a FPS`, lead: `Všechny grafické karty s čipem ${v}, které porovnáváme: ceny, délka karty, napájení a naměřené FPS ve hrách.` }) },
  { cat: 'motherboard', key: 'socket', gen: (v) => ({ slug: `socket-${slugify(v)}`, h1: `Základní desky pro patici ${v}`, title: `Základní desky ${v} – srovnání cen`, lead: `Základní desky s paticí ${v}.` }) },
  { cat: 'motherboard', key: 'chipset', gen: (v) => ({ slug: slugify(v), h1: `Základní desky s čipsetem ${v}`, title: `Základní desky ${v} – ceny a parametry`, lead: `Základní desky s čipovou sadou ${v}.` }) },
  { cat: 'motherboard', key: 'formFactor', gen: (v) => (FFN[v] ? { slug: slugify(FFN[v]!), h1: `Základní desky ${FFN[v]}`, title: `Základní desky ${FFN[v]} – srovnání cen`, lead: `Základní desky ve formátu ${FFN[v]}.` } : null) },
  { cat: 'motherboard', key: 'memoryType', gen: (v) => ({ slug: slugify(v), h1: `Základní desky s ${v}`, title: `Základní desky ${v} – ceny`, lead: `Základní desky pro paměti ${v}.` }) },
  { cat: 'ram', key: 'memoryType', gen: (v) => ({ slug: slugify(v), h1: `Operační paměti ${v}`, title: `Paměti ${v} – srovnání cen`, lead: `Paměti ${v} pro stolní počítače.` }) },
  { cat: 'ram', key: 'ramTotalGb', gen: (v) => ({ slug: `${v}-gb`, h1: `Operační paměti ${v} GB`, title: `RAM ${v} GB – srovnání cen`, lead: `Paměťové sady s celkovou kapacitou ${v} GB.` }) },
  { cat: 'ssd', key: 'capacityGb', gen: (v) => ({ slug: slugify(tb(Number(v))), h1: `SSD disky ${tb(Number(v))}`, title: `SSD ${tb(Number(v))} – srovnání cen`, lead: `Interní SSD disky s kapacitou ${tb(Number(v))}.` }) },
  { cat: 'psu', key: 'psuW', gen: (v) => ({ slug: `${v}-w`, h1: `Napájecí zdroje ${v} W`, title: `Zdroje ${v} W – srovnání cen`, lead: `Počítačové zdroje s výkonem ${v} W.` }) },
  { cat: 'case', key: 'caseFormFactors', gen: (v) => (v === 'ITX' || v === 'mATX' ? { slug: `pro-${slugify(FFN[v]!)}`, h1: `PC skříně pro ${FFN[v]}`, title: `Skříně ${FFN[v]} – srovnání cen`, lead: `Skříně, do kterých výrobce uvádí podporu desek ${FFN[v]}.` } : null) },
  { cat: 'monitor', key: 'refreshHz', gen: (v) => (Number(v) >= 100 ? { slug: `${v}-hz`, h1: `Monitory ${v} Hz`, title: `Monitory ${v} Hz – srovnání cen`, lead: `Monitory s obnovovací frekvencí ${v} Hz.` } : null) },
  { cat: 'monitor', key: 'screenInch', gen: (v) => ({ slug: `${slugify(v)}-palcu`, h1: `Monitory ${v.replace('.', ',')}"`, title: `Monitory ${v.replace('.', ',')} palců – ceny`, lead: `Monitory s úhlopříčkou ${v.replace('.', ',')} palce.` }) },
];

const valuesOf = (p: Product, key: Facet['key']): string[] => {
  if (key === 'brand') return p.brand ? [p.brand.trim()] : [];
  const v = p.specs[key];
  return v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)];
};

/** Two-attribute pages only where people search the combination (Ahrefs CZ 29. 11. 2026: „ddr5 32gb“ 1 700/měs.,
 * „ssd disk 1tb“ 1 500). Same thresholds as single facets. */
const COMBOS: Array<{ cat: CategoryKey; slug: string; h1: string; title: string; lead: string; preset: Record<string, string>; match: (s: Specs) => boolean }> = [
  ...([['DDR5', 32], ['DDR5', 16], ['DDR5', 64], ['DDR4', 16], ['DDR4', 32]] as const).map(([t, gb]) => ({
    cat: 'ram' as const,
    slug: `${t.toLowerCase()}-${gb}-gb`,
    h1: `Paměti ${t} ${gb} GB`,
    title: `${t} ${gb} GB: srovnání cen pamětí`,
    lead: `Sady pamětí ${t} s celkovou kapacitou ${gb} GB pro stolní PC.`,
    preset: { memoryType: t, ramTotalGb: String(gb) },
    match: (s: Specs) => s.memoryType === t && s.ramTotalGb === gb,
  })),
  ...([1000, 2000] as const).map((gb) => ({
    cat: 'ssd' as const,
    slug: `nvme-${tb(gb).replace(' ', '-').toLowerCase()}`,
    h1: `SSD disky ${tb(gb)} NVMe`,
    title: `SSD ${tb(gb)} NVMe: srovnání cen`,
    lead: `Rychlé SSD disky M.2 NVMe s kapacitou ${tb(gb)}.`,
    preset: { capacityGb: String(gb) },
    match: (s: Specs) => s.capacityGb === gb && /nvme/i.test(s.storageInterface ?? ''),
  })),
];

export function buildFacets(products: Product[], productSlugs: Set<string>): Array<Facet & { products: Product[]; index: boolean }> {
  const out: Array<Facet & { products: Product[]; index: boolean }> = [];
  const seen = new Set<string>();
  for (const r of RULES) {
    const groups = new Map<string, Product[]>();
    for (const p of products) if (p.cat === r.cat && p.offers.length) for (const v of valuesOf(p, r.key)) (groups.get(v) ?? groups.set(v, []).get(v)!).push(p);
    for (const [v, ps] of groups) {
      if (ps.length < (r.min ?? MIN_PAGE)) continue;
      const g = r.gen(v);
      if (!g || !g.slug) continue;
      const id = `${r.cat}/${g.slug}`;
      if (seen.has(id) || productSlugs.has(id)) continue; // never shadow a product URL
      seen.add(id);
      out.push({ ...g, cat: r.cat, key: r.key, value: v, products: ps, index: ps.length >= (r.min ?? MIN_INDEX) });
    }
  }
  for (const c of COMBOS) {
    const ps = products.filter((p) => p.cat === c.cat && p.offers.length && c.match(p.specs));
    const id = `${c.cat}/${c.slug}`;
    if (ps.length < MIN_PAGE || seen.has(id) || productSlugs.has(id)) continue;
    seen.add(id);
    const [key, value] = Object.entries(c.preset)[0]!;
    out.push({ cat: c.cat, slug: c.slug, h1: c.h1, title: c.title, lead: c.lead, key: key as Facet['key'], value, preset: c.preset, products: ps, index: ps.length >= MIN_INDEX });
  }
  return out;
}
