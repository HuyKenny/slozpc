// Products that only OFFERS shops list (no row from a "specs" shop): parameters come from the product name, only where the name
// literally carries them. Nothing is guessed. A candidate becomes a catalog product only when at least two shops sell the same EAN,
// the defining parameters are present and agree across the shops' names, the prices are not wildly apart, and the product is not
// already in the catalog under another EAN (same model signature).
import type { CategoryKey } from './categories';
import { chipName } from './gpuChip';
import { extractSpecs } from './params';
import type { Specs } from '@/types/catalog';
import { MERCHANT } from '@/lib/merchants';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/­/g, '');
const only = <T>(a: T[]): T | undefined => (a.length === 1 ? a[0] : undefined);
const capGb = (n: string, unit: string) => Math.round(Number(n.replace(',', '.')) * (unit.toLowerCase() === 'tb' ? 1000 : 1));

/** Specs readable from the product name. Missing = undefined (compatibility reports UNKNOWN). */
export function candidateSpecs(cat: CategoryKey, rawTitle: string): Specs {
  const title = rawTitle.replace(/­/g, '');
  const s: Specs = { ...extractSpecs(cat, {}, title) };
  const set = <K extends keyof Specs>(k: K, v: Specs[K] | undefined) => {
    if (v !== undefined) s[k] = v;
  };
  switch (cat) {
    case 'gpu': {
      const chip = chipName(title);
      set('gpuChip', chip ?? undefined);
      if (chip) set('gpuVendor', /^GeForce|^RTX|^Quadro/.test(chip) ? 'NVIDIA' : /^Radeon/.test(chip) ? 'AMD' : /Arc/.test(chip) ? 'Intel' : undefined);
      // VRAM: "8GB" or the board makers' "8G" (GIGABYTE …16G, ASUS …2G); a single value only, several different ones = unclear
      const gb = [...title.matchAll(/(?<![\w.,])(\d{1,2})\s?GB?(?![a-z\d])/gi)].map((m) => Number(m[1]));
      set('vramGb', only([...new Set(gb.filter((n) => n >= 1 && n <= 96))]));
      break;
    }
    case 'ssd':
    case 'hdd': {
      set('storageType', cat === 'ssd' ? 'SSD' : 'HDD');
      const caps = [...new Set([...title.matchAll(/(?<![\d.,])(\d{1,4}(?:[.,]\d)?)\s?(TB|GB)(?![a-z])/gi)].map((m) => capGb(m[1]!, m[2]!)))];
      set('capacityGb', only(caps.filter((n) => n >= 16 && n <= 64000)));
      const pcie = title.match(/pcie\s*(?:gen)?\s*([345])(?:\.0)?|\bgen\s?([345])(?:x\d)?\b/i);
      const gen = pcie ? (pcie[1] ?? pcie[2]) : undefined;
      if (/\bnvme\b/i.test(title)) set('storageInterface', gen ? `NVMe PCIe ${gen}.0` : 'NVMe');
      else if (/\bm\.?2\b.*\bsata\b|\bsata\b.*\bm\.?2\b/i.test(title)) set('storageInterface', 'M.2 SATA');
      else if (/\bsata\s?(iii|3|ⅲ)?\b|\bmsata\b/i.test(title)) set('storageInterface', 'SATA');
      if (/\bmsata\b/i.test(title)) set('storageFormat', 'mSATA');
      else if (/2[.,]5\s?("|''|palc|inch|sata)/i.test(title)) set('storageFormat', '2.5"');
      else if (/3[.,]5\s?("|''|palc|inch)/i.test(title)) set('storageFormat', '3.5"');
      else if (/\b2280\b/.test(title)) set('storageFormat', 'M.2 2280');
      else if (/\b2230\b/.test(title)) set('storageFormat', 'M.2 2230');
      else if (cat === 'ssd' && /\bm\.2\b/i.test(title)) set('storageFormat', 'M.2');
      break;
    }
    case 'psu': {
      const w = [...new Set([...title.matchAll(/(?<![\d.,])(\d{3,4})\s?W(?![a-z])/g)].map((m) => Number(m[1])))].filter((n) => n >= 200 && n <= 2400);
      set('psuW', only(w));
      if (/\bsfx-?l\b/i.test(title)) set('psuFormat', 'SFX-L');
      else if (/\bsfx\b/i.test(title)) set('psuFormat', 'SFX');
      else if (/\btfx\b/i.test(title)) set('psuFormat', 'TFX');
      else if (/\batx\b/i.test(title) && !/\b(m|e|mini|micro)-?atx\b/i.test(title)) set('psuFormat', 'ATX');
      break;
    }
    case 'ram': {
      // desktop DIMM only: the importer admits notebook memory nowhere (classifyFeed + the "desktop" flag of the group)
      set('ramFormat', 'DIMM');
      if (s.ramTotalGb === undefined) {
        // total: the only "NN GB" value of the name (kits state the total first: "16GB/…/2x8GB" is handled by the NxM pattern)
        const gb = [...new Set([...title.matchAll(/(?<![\d.,x])(\d{1,3})\s?GB(?![a-z])/gi)].map((m) => Number(m[1])))];
        set('ramTotalGb', only(gb));
      }
      const sp = [...new Set([...title.matchAll(/(?<![\d])(\d{4,5})\s?(?:MT\/s|MHz|MT)\b|DDR[345]-(\d{4,5})/gi)].map((m) => Number(m[1] ?? m[2])))];
      set('ramSpeedMts', only(sp));
      const cl = [...new Set([...title.matchAll(/\bCL\s?(\d{2})\b/gi)].map((m) => Number(m[1])))];
      set('ramCl', only(cl));
      break;
    }
    default:
      break;
  }
  return s;
}

export interface CandRow {
  shop: string;
  title: string;
  /** parameters the importer read from the shop's feed (Alza path/description) */
  specs?: Specs;
  price: number;
  desktop?: boolean;
}

const NUM_KEYS: Array<keyof Specs> = ['tdpW', 'cores', 'vramGb', 'capacityGb', 'psuW', 'ramTotalGb', 'ramModules', 'ramSpeedMts', 'ramCl', 'radiatorMm'];
const STR_KEYS: Array<keyof Specs> = ['socket', 'formFactor', 'memoryType', 'gpuChip', 'memoryType', 'storageInterface', 'storageFormat', 'psuFormat'];
/** Specs every category must state for a candidate to be a useful page (parameters the configurator and the filters work with). */
const REQUIRED: Partial<Record<CategoryKey, Array<keyof Specs>>> = {
  gpu: ['gpuChip', 'vramGb'],
  ssd: ['capacityGb', 'storageInterface'],
  hdd: ['capacityGb'],
  psu: ['psuW'],
  ram: ['memoryType', 'ramTotalGb'],
  aio: ['radiatorMm'],
  cpu: ['socket'],
  motherboard: ['socket'],
  case: ['caseFormFactors'],
  cooler: [],
  fan: ['fanMm'],
};

/** Merged specs of a group: the first shop that states a value wins (agreement was checked in rejectGroup). */
export function mergeSpecs(cat: CategoryKey, rows: Array<{ title: string; specs?: Specs }>): Specs {
  const out: Record<string, unknown> = {};
  // values read from the shop's own parameters/description (alzaSpecs) come with the row; name-derived ones fill the gaps
  const defining = new Set<string>([...NUM_KEYS, ...STR_KEYS]);
  const seen: Record<string, unknown[]> = {};
  for (const r of rows) for (const [k, v] of Object.entries({ ...candidateSpecs(cat, r.title), ...r.specs })) (seen[k] ??= []).push(v);
  for (const [k, vals] of Object.entries(seen)) {
    // defining parameters were checked for agreement in rejectGroup (first wins); any other value is kept only when every shop that states it agrees
    if (defining.has(k) || vals.every((v) => JSON.stringify(v) === JSON.stringify(vals[0]))) out[k] = vals[0];
  }
  return out as Specs;
}

/** Why a candidate group must NOT become a product, or null when it may. */
export function rejectGroup(cat: CategoryKey, rows: CandRow[]): string | null {
  // one shop is enough only for a shop flagged `solo` (Alza); every defining parameter is still required below
  if (new Set(rows.map((r) => r.shop)).size < 2 && !rows.some((r) => MERCHANT[r.shop]?.solo)) return 'jen jeden obchod';
  const prices = rows.map((r) => r.price);
  if (Math.max(...prices) / Math.min(...prices) > (Math.min(...prices) < 200_000 ? 2 : 2.5)) return 'ceny se příliš liší';
  if (cat === 'ram' && !rows.some((r) => r.desktop)) return 'není jisté, že jde o paměť do PC';
  const per = rows.map((r) => ({ ...candidateSpecs(cat, r.title), ...r.specs }) as Specs);
  for (const k of NUM_KEYS) {
    const v = per.map((p) => p[k] as number | undefined).filter((x): x is number => x !== undefined);
    if (v.length > 1 && Math.max(...v) / Math.min(...v) > 1.06) return `názvy si odporují (${k})`;
  }
  for (const k of STR_KEYS) {
    const v = per.map((p) => p[k] as string | undefined).filter((x): x is string => x !== undefined);
    // "NVMe" (no PCIe generation named) agrees with "NVMe PCIe 4.0"
    const norm = (x: string) => (k === 'storageInterface' ? x.replace(/ PCIe .*/, '') : k === 'storageFormat' ? x.replace(/^(M\.2) \d+$/, '$1') : x);
    if (new Set(v.map(norm)).size > 1) return `názvy si odporují (${k})`;
  }
  const merged = mergeSpecs(cat, rows);
  for (const k of REQUIRED[cat] ?? []) if (merged[k] === undefined) return `chybí ${String(k)}`;
  // an air cooler needs its sockets or its stated cooling capacity
  if (cat === 'cooler' && !merged.coolerSockets?.length && !merged.coolerTdpW) return 'chybí patice nebo chladicí výkon';
  return null;
}

/** Display title: the shops' names differ in quality (BScom is often lower-case, Comfor slash-separated). */
export function cleanTitle(t: string): string {
  let s = t.replace(/­/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^(?:akce|sleva|novinka|výprodej|vyprodej|top)\s*!*\s*[-–:]*\s*/i, '');
  if ((s.match(/\//g) ?? []).length >= 3) {
    s = s
      .split('/')
      .map((x) => x.trim())
      .filter((x) => x && !/^\d\s?R$/i.test(x) && !/^(retail|bulk|0)$/i.test(x))
      .join(' ');
  }
  // long marketing tails ("ARCTIC Liquid Freezer III Pro 280 - All-in-One CPU Water Cooler with 280mm radiator …"): keep the model
  if (s.length > 60) {
    const cut = s.search(/\s[-–]\s/);
    if (cut >= 18) s = s.slice(0, cut);
  }
  return s.replace(/\s+/g, ' ').replace(/[\s,;:-]+$/, '').trim();
}

export function bestTitle<T extends { title: string }>(rows: T[]): T {
  const score = (t: string) => (t.match(/[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/g)?.length ?? 0) / Math.max(1, t.length);
  return [...rows].sort((a, b) => score(cleanTitle(b.title)) - score(cleanTitle(a.title)) || cleanTitle(b.title).length - cleanTitle(a.title).length)[0]!;
}

// ---- same product under another EAN ------------------------------------------------------------------------------------------
const COLOURS: Record<string, string> = { black: 'black', cerna: 'black', cerny: 'black', cerne: 'black', blk: 'black', white: 'white', bila: 'white', bily: 'white', bile: 'white', wht: 'white', grey: 'grey', gray: 'grey', seda: 'grey', sedy: 'grey', silver: 'silver', stribrna: 'silver', stribrny: 'silver' };
/** Brand names are dropped before comparing: one shop writes "ASUS ROG STRIX LC III", another "ROG STRIX LC III". */
const BRANDS = new Set(['asus', 'gigabyte', 'msi', 'kingston', 'patriot', 'adata', 'lexar', 'seagate', 'wd', 'western', 'digital', 'corsair', 'arctic', 'fractal', 'design', 'evolveo', 'fsp', 'gembird', 'sapphire', 'pny', 'samsung', 'verbatim', 'endorfy', 'deepcool', 'genesis', 'zotac', 'palit', 'powercolor', 'xfx', 'asrock', 'inno3d', 'toshiba', 'crucial', 'sandisk', 'hp', 'dell']);
/** Words that carry no model information (units, packaging, generic nouns, vendor prefixes of chip makers). */
const NOISE = new Set(['ssd', 'hdd', 'disk', 'int', 'bulk', 'retail', 'graficka', 'karta', 'nvidia', 'amd', 'geforce', 'radeon', 'intel', 'gddr5', 'gddr6', 'gddr7', 'gddr6x', 'dimm', 'pc', 'rpm', 'si', 'sata', 'sata3', 'ram', 'pamet', 'operacni', 'vodni', 'chlazeni', 'zdroj', 'cl', 'mhz', 'mt', 's', 'internal', 'the', 'edition']);

/** Normalised token set of a product name: spec values canonicalised (capacity in GB, watts, speeds), noise removed. */
export function modelTokens(title: string): Set<string> {
  let t = fold(title).replace(/\b([23])[.,]5\s?(?:"|''|inch|palc)?(?![\d.,]*\d)/g, (_m, n: string) => ` f${n}5 `).replace(/[/,;()"]/g, ' ');
  t = t.replace(/(\d+(?:[.,]\d+)?)\s?(tb|gb)\b/g, (_m, n: string, u: string) => ` cap${capGb(n, u)} `);
  t = t.replace(/(\d{3,4})\s?w\b/g, ' w$1 ').replace(/(\d{4,5})\s?(?:mhz|mt\/s|mt)\b/g, ' mhz$1 ').replace(/\bcl\s?(\d{2})\b/g, ' cl$1 ');
  t = t.replace(/(\d+)\s?x\s?(\d+)\s?(?=cap)/g, ' ').replace(/\bm\.?2\b/g, ' m2 ').replace(/\bsata\s?(iii|3)\b/g, ' sata ').replace(/\b\d{4,5}\s?rpm\b/g, ' ').replace(/\bddr[345]-(\d{4,5})\b/g, (_m, n: string) => ` mhz${n} `);
  const out = new Set<string>();
  for (const w of t.split(/[^a-z0-9+]+/).filter(Boolean)) {
    if (NOISE.has(w) || BRANDS.has(w) || /^\d[ry]$/.test(w) || /^\dyrw$/.test(w) || /^\dr$/.test(w) || /^\d$/.test(w)) continue;
    out.add(COLOURS[w] ?? w);
  }
  return out;
}

/** true when the two names describe the same product: equal token sets after normalisation. */
export function sameModel(a: Set<string>, b: Set<string>): boolean {
  if (a.size < 3 || a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}
