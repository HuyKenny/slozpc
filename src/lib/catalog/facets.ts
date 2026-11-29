// Programmatic landing pages ("fasety"): only a hand-picked set of single-attribute pages, and only when enough real
// products exist. No filter combinations, no parameter URLs — prevents doorway pages and index bloat.
import type { CategoryKey } from './categories';
import type { Product, Specs } from '@/types/catalog';
import { HZ_144, HZ_240, hzClass, panelTech, resClass, ssdKind } from './classes';

export interface Facet {
  cat: CategoryKey;
  slug: string;
  h1: string;
  title: string;
  lead: string;
  /** spec key, 'brand', or a derived class key from classes.ts (matches a filter key in filters.ts) */
  key: keyof Specs | 'brand' | 'ssdKind' | 'resClass' | 'hzClass' | 'panelTech';
  value: string;
  /** Filters locked on the page (defaults to { [key]: value }); compound pages lock two. */
  preset?: Record<string, string>;
}

/** Generated only from MIN_PAGE products; indexable from MIN_INDEX (thinner pages are noindex, follow). */
export const MIN_PAGE = 6;
export const MIN_INDEX = 10;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const FFN: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX' };
const tb = (gb: number) => (gb >= 1000 && gb % 1000 === 0 ? `${gb / 1000} TB` : `${gb} GB`);

/** Shop brand spelling "DELL"/"IIYAMA" -> "Dell"/"Iiyama"; short acronyms (AOC, MSI, LG, HP) stay. */
const brandLabel = (b: string) => (b.length >= 4 && b === b.toUpperCase() ? b.charAt(0) + b.slice(1).toLowerCase() : b);

type Gen = (v: string) => Omit<Facet, 'cat' | 'key' | 'value'> | null;
/** min = generate AND index from this many products (rich data pages: GPU chip hubs carry specs, FPS and FAQ of their own). */
const RULES: Array<{ cat: CategoryKey; key: Facet['key']; gen: Gen; min?: number }> = [
  { cat: 'cpu', key: 'socket', gen: (v) => ({ slug: `socket-${slugify(v)}`, h1: `Procesory pro patici ${v}`, title: `Procesory ${v} – srovnání cen`, lead: `Procesory s paticí ${v}. Do desky se vejde jen procesor se stejnou paticí.` }) },
  // series pages ("amd ryzen 5" 1 400/měs., "intel core i5" 800): the CPU category is small (~40 models), so from 5
  { cat: 'cpu', key: 'cpuSeries', min: 5, gen: (v) => ({ slug: slugify(v), h1: `Procesory ${v}`, title: `${v}: ceny procesorů a srovnání modelů`, lead: `Všechny procesory řady ${v}, které porovnáváme: patice, počet jader, TDP, chladič v balení a dnešní ceny v českých obchodech.` }) },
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
  { cat: 'monitor', key: 'brand', gen: (v) => ({ slug: slugify(v), h1: `Monitory ${brandLabel(v)}`, title: `Monitory ${brandLabel(v)}: srovnání cen`, lead: `Monitory značky ${brandLabel(v)}: úhlopříčka, rozlišení, panel a obnovovací frekvence u každého modelu.` }) },
  { cat: 'monitor', key: 'screenInch', gen: (v) => ({ slug: `${slugify(v)}-palcu`, h1: `Monitory ${v.replace('.', ',')}"`, title: `Monitory ${v.replace('.', ',')} palců – ceny`, lead: `Monitory s úhlopříčkou ${v.replace('.', ',')} palce.` }) },
];

const DERIVED: Record<string, (s: Specs) => string[]> = { ssdKind, resClass, hzClass, panelTech };
const valuesOf = (p: Product, key: Facet['key']): string[] => {
  if (key === 'brand') return p.brand ? [p.brand.trim()] : [];
  if (DERIVED[key]) return DERIVED[key](p.specs);
  const v = p.specs[key as keyof Specs];
  return v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)];
};

const cls = (cat: CategoryKey, k: Facet['key'], value: string, of: (s: Specs) => unknown[], slug: string, h1: string, title: string, lead: string) => ({
  cat,
  slug,
  h1,
  title,
  lead,
  k,
  of,
  preset: { [k]: value } as Record<string, string>,
  value,
});
const bool = (k: keyof Specs) => (s: Specs) => (s[k] == null ? [] : [String(s[k])]);
const has = (k: keyof Specs) => (s: Specs) => (Array.isArray(s[k]) ? (s[k] as unknown[]) : s[k] == null ? [] : [s[k]]);
const CLASS_PAGES = [
  // monitors: "herní monitor" 2 900, "oled monitor" 2 100, "4k monitor" 1 500, "144hz monitor" 1 000, "240hz" 450, "ultrawide" 350, "qhd" 200
  cls('monitor', 'hzClass', HZ_144, hzClass, 'herni-144-hz', 'Herní monitory (144 Hz a víc)', 'Herní monitory 144 Hz a víc: srovnání cen', 'Monitory s obnovovací frekvencí aspoň 144 Hz. Plynulý obraz ve hrách, pokud grafika dá tolik snímků.'),
  cls('monitor', 'hzClass', HZ_240, hzClass, '240-hz-a-vic', 'Monitory 240 Hz a víc', 'Monitory 240 Hz a víc: srovnání cen', 'Monitory s obnovovací frekvencí 240 Hz a víc pro rychlé střílečky a esport.'),
  cls('monitor', 'panelTech', 'OLED', panelTech, 'oled', 'OLED monitory', 'OLED monitory: srovnání cen', 'Monitory s panelem OLED, QD-OLED nebo WOLED: dokonalá černá, vysoký kontrast a rychlá odezva.'),
  cls('monitor', 'resClass', '4K', resClass, '4k', '4K monitory', '4K monitory (3840 × 2160): srovnání cen', 'Monitory s rozlišením 3840 × 2160 bodů. Ostrý obraz na práci i filmy; na hraní ve 4K potřebuješ silnou grafiku.'),
  cls('monitor', 'resClass', 'QHD', resClass, 'qhd-1440p', 'QHD monitory (1440p)', 'QHD monitory 2560 × 1440: srovnání cen', 'Monitory s rozlišením 2560 × 1440 bodů, zlatá střední cesta pro hraní i práci.'),
  cls('monitor', 'resClass', 'Full HD', resClass, 'full-hd', 'Full HD monitory', 'Full HD monitory: srovnání cen', 'Monitory s rozlišením 1920 × 1080 (a 1920 × 1200) bodů. Nejlevnější cesta k vysokým FPS.'),
  cls('monitor', 'resClass', 'Ultrawide', resClass, 'ultrawide', 'Ultrawide monitory', 'Ultrawide monitory (21:9 a 32:9): srovnání cen', 'Širokoúhlé monitory s poměrem stran 21:9 a 32:9, například 3440 × 1440 bodů.'),
  cls('monitor', 'curved', 'true', bool('curved'), 'prohnute', 'Prohnuté monitory', 'Prohnuté (zakřivené) monitory: srovnání cen', 'Monitory s prohnutým panelem, které výrobce uvádí jako zakřivené.'),
  // SSD: "nvme ssd" 700+600, "m2 ssd" 600+450+400, "sata ssd" 450
  cls('ssd', 'ssdKind', 'NVMe', ssdKind, 'nvme', 'SSD disky NVMe', 'NVMe SSD: srovnání cen rychlých disků', 'SSD disky s rozhraním NVMe (PCIe). Několikrát rychlejší než SATA, do slotu M.2 na desce.'),
  cls('ssd', 'ssdKind', 'M.2', ssdKind, 'm-2', 'SSD disky M.2', 'M.2 SSD: srovnání cen', 'SSD disky ve formátu M.2, které se zacvaknou přímo do desky. Většina je NVMe, některé M.2 SATA.'),
  cls('ssd', 'ssdKind', 'SATA', ssdKind, 'sata', 'SSD disky SATA', 'SATA SSD: srovnání cen', 'SSD disky s rozhraním SATA, typicky 2,5". Pro starší počítače bez slotu M.2 nebo jako levné úložiště.'),
  cls('ssd', 'ssdKind', 'PCIe 5.0', ssdKind, 'pcie-5-0', 'SSD disky PCIe 5.0', 'PCIe 5.0 SSD: srovnání cen', 'Nejrychlejší NVMe disky PCIe 5.0. Plnou rychlost dají jen v desce se slotem M.2 PCIe 5.0.'),
  cls('ssd', 'ssdKind', 'PCIe 4.0', ssdKind, 'pcie-4-0', 'SSD disky PCIe 4.0', 'PCIe 4.0 SSD: srovnání cen', 'NVMe disky PCIe 4.0, dnes nejběžnější volba do herního PC.'),
  // gaming peripherals ("herní myš" 3 800, "herní sluchátka" 3 400, "herní klávesnice" 3 300): only products the shop names „herní“
  cls('mouse', 'gaming', 'true', bool('gaming'), 'herni', 'Herní myši', 'Herní myši: srovnání cen', 'Myši, které obchod sám označuje jako herní: vyšší citlivost senzoru, rychlejší odezva a víc tlačítek.'),
  cls('keyboard', 'gaming', 'true', bool('gaming'), 'herni', 'Herní klávesnice', 'Herní klávesnice: srovnání cen', 'Klávesnice, které obchod označuje jako herní, mechanické i membránové, často s podsvícením.'),
  cls('headset', 'gaming', 'true', bool('gaming'), 'herni', 'Herní sluchátka', 'Herní sluchátka a headsety: srovnání cen', 'Sluchátka s mikrofonem, která obchod označuje jako herní, pro PC i konzole.'),
  // peripherals: "bezdrátová myš" 2 700, "mechanická klávesnice" 1 400, "bezdrátová klávesnice" 1 300
  cls('mouse', 'wireless', 'true', bool('wireless'), 'bezdratove', 'Bezdrátové myši', 'Bezdrátové myši k PC: srovnání cen', 'Myši s bezdrátovým připojením (2,4 GHz přijímač nebo Bluetooth), jak je uvádí obchod.'),
  cls('keyboard', 'wireless', 'true', bool('wireless'), 'bezdratove', 'Bezdrátové klávesnice', 'Bezdrátové klávesnice k PC: srovnání cen', 'Klávesnice s bezdrátovým připojením (2,4 GHz přijímač nebo Bluetooth).'),
  cls('keyboard', 'kbType', 'Mechanická', has('kbType'), 'mechanicke', 'Mechanické klávesnice', 'Mechanické klávesnice: srovnání cen', 'Klávesnice s mechanickými spínači: jasná odezva, dlouhá životnost a často vyměnitelné spínače.'),
  cls('keyboard', 'kbType', 'Magnetická', has('kbType'), 'magneticke', 'Magnetické klávesnice', 'Magnetické klávesnice (Hall effect): srovnání cen', 'Klávesnice s magnetickými spínači, u kterých jde nastavit bod sepnutí.'),
  cls('keyboard', 'kbSize', 'TKL (80%)', has('kbSize'), 'tkl', 'TKL klávesnice (bez numerické části)', 'TKL klávesnice: srovnání cen', 'Klávesnice ve formátu TKL (80 %) bez numerické části. Víc místa pro myš.'),
  cls('headset', 'wireless', 'true', bool('wireless'), 'bezdratove', 'Bezdrátová sluchátka k PC', 'Bezdrátová sluchátka a headsety k PC: srovnání cen', 'Headsety s bezdrátovým připojením (2,4 GHz nebo Bluetooth) a mikrofonem.'),
  cls('headset', 'platforms', 'PlayStation', has('platforms'), 'pro-playstation', 'Headsety pro PlayStation', 'Headsety pro PS5 a PlayStation: srovnání cen', 'Headsety, u kterých obchod uvádí podporu PlayStationu.'),
  cls('headset', 'platforms', 'Xbox', has('platforms'), 'pro-xbox', 'Headsety pro Xbox', 'Headsety pro Xbox: srovnání cen', 'Headsety, u kterých obchod uvádí podporu konzole Xbox.'),
];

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
  // Class pages (SEO round 2, Ahrefs CZ 29. 11. 2026): grouped parameter values, one locked derived filter each.
  ...CLASS_PAGES.map((c) => ({ cat: c.cat, slug: c.slug, h1: c.h1, title: c.title, lead: c.lead, preset: c.preset, match: (s: Specs) => c.of(s).map(String).includes(c.value) })),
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
