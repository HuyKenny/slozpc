// Product filters shared by the category pages and the configurator's part lists: multi-select facets (OR inside a
// facet, AND between facets), numeric ranges, yes/no switches, price, brand, shop and availability. Counts per option
// are computed with every other filter applied (Heureka style). Pure functions over the static /data/c/<cat>.json rows.
// State lives in the URL hash only (never indexable URLs) and is validated on read: the hash is user input.
import type { CategoryKey } from './categories';
import type { CatalogRow, Specs } from '@/types/catalog';
import { hzClass, panelTech, resClass, ssdKind } from './classes';

export type FacetType = 'multi' | 'range' | 'bool';
export interface FacetDef {
  key: string;
  label: string;
  type: FacetType;
  /** Values of a row for this facet (default: the spec value, arrays flattened). */
  get?: (r: CatalogRow) => Array<string | number | boolean>;
  fmt?: (v: string) => string;
  unit?: string;
  step?: number;
  /** Shown in the collapsed "Další parametry" part. */
  more?: boolean;
  /** Long lists get a search box. */
  search?: boolean;
}

export const FF: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX' };
export const gbf = (v: string) => (Number(v) >= 1000 && Number(v) % 1000 === 0 ? `${Number(v) / 1000} TB` : `${v} GB`);
const yes = (v: string) => (v === 'true' ? 'ano' : 'ne');

const spec = (key: keyof Specs, label: string, type: FacetType, o: Partial<FacetDef> = {}): FacetDef => ({ key, label, type, ...o });

export const FACETS: Record<CategoryKey, FacetDef[]> = {
  cpu: [
    spec('socket', 'Patice', 'multi'),
    spec('cpuSeries', 'Řada', 'multi'),
    spec('cores', 'Počet jader', 'range'),
    spec('cpuGeneration', 'Generace', 'multi'),
    spec('igpu', 'Integrovaná grafika', 'bool'),
    spec('coolerIncluded', 'Chladič v balení', 'bool'),
    spec('threads', 'Počet vláken', 'range', { more: true }),
    spec('tdpW', 'TDP', 'range', { unit: 'W', more: true }),
    spec('memoryTypes', 'Podporované paměti', 'multi', { more: true }),
  ],
  motherboard: [
    spec('socket', 'Patice', 'multi'),
    spec('chipset', 'Čipová sada', 'multi', { search: true }),
    spec('formFactor', 'Formát', 'multi', { fmt: (v) => FF[v] ?? v }),
    spec('memoryType', 'Typ paměti', 'multi'),
    spec('wifi', 'Wi-Fi', 'bool'),
    spec('memorySlots', 'Sloty pro paměti', 'multi', { more: true }),
    spec('m2Slots', 'Sloty M.2', 'range', { more: true }),
    spec('sataPorts', 'Porty SATA', 'range', { more: true }),
    spec('maxMemoryGb', 'Max. paměť', 'range', { unit: 'GB', more: true }),
  ],
  ram: [
    spec('memoryType', 'Typ', 'multi'),
    spec('ramTotalGb', 'Kapacita sady', 'multi', { fmt: gbf }),
    spec('ramModules', 'Počet modulů', 'multi', { fmt: (v) => `${v} ×` }),
    spec('ramSpeedMts', 'Rychlost', 'range', { unit: 'MT/s', step: 100 }),
    spec('ramCl', 'Latence CL', 'range', { more: true }),
    spec('ramProfiles', 'Profil', 'multi', { more: true }),
  ],
  gpu: [
    spec('gpuVendor', 'Výrobce čipu', 'multi'),
    spec('gpuChip', 'Grafický čip', 'multi', { search: true }),
    spec('vramGb', 'Grafická paměť', 'multi', { fmt: (v) => `${v} GB` }),
    spec('gpuLengthMm', 'Délka karty', 'range', { unit: 'mm', step: 5 }),
    spec('boardPowerW', 'Příkon čipu', 'range', { unit: 'W', step: 5, more: true }),
    spec('gpuRecommendedPsuW', 'Doporučený zdroj', 'range', { unit: 'W', step: 50, more: true }),
    spec('gpuPower', 'Napájení', 'multi', { fmt: (v) => (v === 'none' ? 'bez přídavného napájení' : v), more: true }),
    spec('gpuSlots', 'Šířka (sloty)', 'range', { step: 0.1, more: true }),
  ],
  ssd: [
    spec('capacityGb', 'Kapacita', 'multi', { fmt: gbf }),
    { key: 'ssdKind', label: 'Typ', type: 'multi', get: (r) => ssdKind(r.sp) },
    spec('storageInterface', 'Rozhraní', 'multi'),
    spec('storageFormat', 'Formát', 'multi'),
    spec('readMbs', 'Rychlost čtení', 'range', { unit: 'MB/s', step: 100 }),
  ],
  hdd: [spec('capacityGb', 'Kapacita', 'multi', { fmt: gbf }), spec('storageFormat', 'Formát', 'multi')],
  psu: [
    spec('psuW', 'Výkon', 'range', { unit: 'W', step: 50 }),
    spec('psuEfficiency', 'Účinnost', 'multi'),
    spec('psuModular', 'Modularita', 'multi'),
    { key: 'psu16', label: 'Konektor 16pin (12V-2x6)', type: 'bool', get: (r) => (r.sp.psu16pin == null ? [] : [r.sp.psu16pin > 0]) },
    spec('psuFormat', 'Formát', 'multi', { more: true }),
    spec('psuLengthMm', 'Délka', 'range', { unit: 'mm', step: 5, more: true }),
  ],
  case: [
    spec('caseFormFactors', 'Formát desky', 'multi', { fmt: (v) => FF[v] ?? v }),
    spec('caseSize', 'Velikost', 'multi'),
    spec('caseMaxGpuMm', 'Max. délka grafiky', 'range', { unit: 'mm', step: 5 }),
    spec('caseMaxCoolerMm', 'Max. výška chladiče', 'range', { unit: 'mm', step: 1 }),
    spec('caseRadiatorsMm', 'Radiátor', 'multi', { fmt: (v) => `${v} mm`, more: true }),
    spec('caseFansIncluded', 'Ventilátory v balení', 'range', { more: true }),
    spec('caseMaxPsuMm', 'Max. délka zdroje', 'range', { unit: 'mm', step: 5, more: true }),
  ],
  cooler: [
    spec('coolerSockets', 'Patice', 'multi'),
    spec('coolerHeightMm', 'Výška', 'range', { unit: 'mm' }),
    spec('coolerTdpW', 'Chladicí výkon', 'range', { unit: 'W', step: 5 }),
  ],
  aio: [spec('radiatorMm', 'Radiátor', 'multi', { fmt: (v) => `${v} mm` }), spec('coolerSockets', 'Patice', 'multi'), spec('coolerTdpW', 'Chladicí výkon', 'range', { unit: 'W', step: 5 })],
  fan: [spec('fanMm', 'Velikost', 'multi', { fmt: (v) => `${v} mm` }), spec('fanCount', 'Počet v balení', 'multi')],
  os: [],
  monitor: [
    spec('screenInch', 'Úhlopříčka', 'range', { unit: '"', step: 0.5 }),
    { key: 'resClass', label: 'Rozlišení', type: 'multi', get: (r) => resClass(r.sp) },
    { key: 'hzClass', label: 'Obnovovací frekvence', type: 'multi', get: (r) => hzClass(r.sp) },
    { key: 'panelTech', label: 'Panel', type: 'multi', get: (r) => panelTech(r.sp) },
    spec('curved', 'Prohnutý', 'bool', { fmt: yes }),
    spec('refreshHz', 'Frekvence přesně', 'range', { unit: 'Hz', step: 5, more: true }),
    spec('resolution', 'Rozlišení přesně', 'multi', { search: true, more: true }),
    spec('panel', 'Typ panelu', 'multi', { more: true }),
  ],
  keyboard: [spec('gaming', 'Herní (podle obchodu)', 'bool', { fmt: yes }), spec('wireless', 'Bezdrátová', 'bool', { fmt: yes }), spec('kbType', 'Typ klávesnice', 'multi'), spec('kbSize', 'Velikost', 'multi')],
  mouse: [spec('gaming', 'Herní (podle obchodu)', 'bool', { fmt: yes }), spec('wireless', 'Bezdrátová', 'bool', { fmt: yes })],
  headset: [spec('gaming', 'Herní (podle obchodu)', 'bool', { fmt: yes }), spec('wireless', 'Bezdrátový', 'bool', { fmt: yes }), spec('platforms', 'Pro', 'multi')],
};

/** Facets every category has. */
export const BASE_FACETS: FacetDef[] = [
  { key: 'price', label: 'Cena', type: 'range', unit: 'Kč', step: 100, get: (r) => (r.p == null ? [] : [Math.round(r.p / 100)]) },
  { key: 'brand', label: 'Výrobce', type: 'multi', search: true, get: (r) => (r.b ? [r.b] : []) },
  { key: 'shop', label: 'Obchod', type: 'multi', get: (r) => [...new Set(r.o.map((o) => o[0]))] },
];

export const facetsFor = (cat: CategoryKey): FacetDef[] => [...BASE_FACETS, ...FACETS[cat]];

export interface FilterState {
  q: string;
  multi: Record<string, string[]>;
  range: Record<string, [number | null, number | null]>;
  bool: Record<string, boolean>;
  /** '' = any, 'now' = skladem, '3' = do 3 dnů */
  stock: '' | 'now' | '3';
  /** only products offered by 2+ shops */
  multiShop: boolean;
  /** Compatibility with the visitor's build (applied by the island, not here): 0 off, 1 hide incompatible, 2 also hide unverifiable. */
  compat: 0 | 1 | 2;
  sort: string;
  page: number;
}
export const emptyFilter = (): FilterState => ({ q: '', multi: {}, range: {}, bool: {}, stock: '', multiShop: false, compat: 0, sort: 'price', page: 1 });

export const valuesOf = (def: FacetDef, r: CatalogRow): string[] => {
  if (def.get) return def.get(r).map(String);
  const v = r.sp[def.key as keyof Specs] as unknown;
  return v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)];
};
const numOf = (def: FacetDef, r: CatalogRow): number | null => {
  const v = valuesOf(def, r)[0];
  const n = v == null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Does the row pass every active filter, except the facet `skip` (used for per-option counts)? */
export function passes(r: CatalogRow, st: FilterState, defs: FacetDef[], skip?: string): boolean {
  if (st.q) {
    const hay = fold(`${r.n} ${r.b ?? ''}`);
    if (!fold(st.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (st.stock === 'now' && r.d !== 0) return false;
  if (st.stock === '3' && (r.d == null || r.d > 3)) return false;
  if (st.multiShop && r.s < 2) return false;
  for (const def of defs) {
    if (def.key === skip) continue;
    if (def.type === 'multi') {
      const want = st.multi[def.key];
      if (want?.length && !valuesOf(def, r).some((v) => want.includes(v))) return false;
    } else if (def.type === 'range') {
      const rg = st.range[def.key];
      if (!rg || (rg[0] == null && rg[1] == null)) continue;
      const n = numOf(def, r);
      // A product without the value can't be shown as matching a range.
      if (n == null || (rg[0] != null && n < rg[0]) || (rg[1] != null && n > rg[1])) return false;
    } else {
      const want = st.bool[def.key];
      if (want === undefined) continue;
      if (!valuesOf(def, r).includes(String(want))) return false;
    }
  }
  return true;
}

export const applyFilters = (rows: CatalogRow[], st: FilterState, defs: FacetDef[]) => rows.filter((r) => passes(r, st, defs));

export interface FacetInfo {
  /** multi/bool: [value, count] sorted (numbers numerically); counts with every other filter applied */
  options: Array<[string, number]>;
  /** range: bounds over all rows (not narrowed, so the slider doesn't jump) */
  min: number | null;
  max: number | null;
  /** rows without this value */
  missing: number;
}

const byValue = (a: [string, number], b: [string, number]) => {
  const x = Number(a[0]);
  const y = Number(b[0]);
  return Number.isFinite(x) && Number.isFinite(y) ? x - y : a[0].localeCompare(b[0], 'cs');
};

export function facetInfo(rows: CatalogRow[], st: FilterState, defs: FacetDef[]): Record<string, FacetInfo> {
  const out: Record<string, FacetInfo> = {};
  for (const def of defs) {
    const info: FacetInfo = { options: [], min: null, max: null, missing: 0 };
    if (def.type === 'range') {
      for (const r of rows) {
        const n = numOf(def, r);
        if (n == null) info.missing++;
        else {
          info.min = info.min == null ? n : Math.min(info.min, n);
          info.max = info.max == null ? n : Math.max(info.max, n);
        }
      }
    } else {
      const all = new Map<string, number>();
      for (const r of rows) for (const v of valuesOf(def, r)) all.set(v, 0);
      for (const r of rows) {
        const vs = valuesOf(def, r);
        if (!vs.length) {
          info.missing++;
          continue;
        }
        if (!passes(r, st, defs, def.key)) continue;
        for (const v of new Set(vs)) all.set(v, (all.get(v) ?? 0) + 1);
      }
      info.options = [...all.entries()].sort(byValue);
    }
    out[def.key] = info;
  }
  return out;
}

// ---------------------------------------------------------------- sorting

export interface SortDef {
  key: string;
  label: string;
  cmp: (a: CatalogRow, b: CatalogRow) => number;
}
const price = (r: CatalogRow) => r.p ?? Infinity;
const sp = (k: keyof Specs, dir: 1 | -1): SortDef['cmp'] => (a, b) => {
  const x = a.sp[k] as number | undefined;
  const y = b.sp[k] as number | undefined;
  if (x == null && y == null) return price(a) - price(b);
  if (x == null) return 1;
  if (y == null) return -1;
  return (x - y) * dir || price(a) - price(b);
};
const perGb = (k: 'capacityGb' | 'ramTotalGb'): SortDef['cmp'] => (a, b) => {
  const x = a.p != null && a.sp[k] ? a.p / (a.sp[k] as number) : Infinity;
  const y = b.p != null && b.sp[k] ? b.p / (b.sp[k] as number) : Infinity;
  return x - y;
};
/** Price per GB in haléře, or null. */
export const pricePerGb = (r: CatalogRow, cat: CategoryKey): number | null => {
  const k = cat === 'ram' ? 'ramTotalGb' : cat === 'ssd' || cat === 'hdd' ? 'capacityGb' : null;
  const gb = k ? (r.sp[k] as number | undefined) : undefined;
  return k && gb && r.p != null ? r.p / gb : null;
};

const EXTRA_SORTS: Partial<Record<CategoryKey, SortDef[]>> = {
  cpu: [{ key: 'cores', label: 'Nejvíc jader', cmp: sp('cores', -1) }],
  gpu: [
    { key: 'vram', label: 'Nejvíc paměti', cmp: sp('vramGb', -1) },
    { key: 'short', label: 'Nejkratší', cmp: sp('gpuLengthMm', 1) },
  ],
  ram: [
    { key: 'gb', label: 'Cena za GB', cmp: perGb('ramTotalGb') },
    { key: 'cap', label: 'Největší kapacita', cmp: sp('ramTotalGb', -1) },
  ],
  ssd: [
    { key: 'gb', label: 'Cena za GB', cmp: perGb('capacityGb') },
    { key: 'read', label: 'Nejrychlejší čtení', cmp: sp('readMbs', -1) },
  ],
  hdd: [{ key: 'gb', label: 'Cena za GB', cmp: perGb('capacityGb') }],
  psu: [{ key: 'watt', label: 'Nejvyšší výkon', cmp: sp('psuW', -1) }],
  case: [{ key: 'gpu', label: 'Nejdelší grafika', cmp: sp('caseMaxGpuMm', -1) }],
  cooler: [{ key: 'tdp', label: 'Nejvyšší chladicí výkon', cmp: sp('coolerTdpW', -1) }],
  monitor: [{ key: 'hz', label: 'Nejvyšší frekvence', cmp: sp('refreshHz', -1) }],
};

export const sortsFor = (cat: CategoryKey): SortDef[] => [
  { key: 'price', label: 'Nejlevnější', cmp: (a, b) => price(a) - price(b) },
  { key: 'price-desc', label: 'Nejdražší', cmp: (a, b) => (b.p ?? -1) - (a.p ?? -1) },
  { key: 'name', label: 'Podle názvu', cmp: (a, b) => a.n.localeCompare(b.n, 'cs') },
  ...(EXTRA_SORTS[cat] ?? []),
];

// ---------------------------------------------------------------- active filters (chips)

export interface ActiveChip {
  id: string;
  label: string;
  remove: (st: FilterState) => FilterState;
}
const num = (n: number) => n.toLocaleString('cs-CZ');

export function activeChips(st: FilterState, defs: FacetDef[]): ActiveChip[] {
  const out: ActiveChip[] = [];
  if (st.q) out.push({ id: 'q', label: `„${st.q}“`, remove: (s) => ({ ...s, q: '' }) });
  if (st.stock) out.push({ id: 'stock', label: st.stock === 'now' ? 'Skladem' : 'Do 3 dnů', remove: (s) => ({ ...s, stock: '' }) });
  if (st.multiShop) out.push({ id: 'multiShop', label: 'Ve více obchodech', remove: (s) => ({ ...s, multiShop: false }) });
  if (st.compat) out.push({ id: 'compat', label: 'Kompatibilní se sestavou', remove: (s) => ({ ...s, compat: 0 }) });
  for (const def of defs) {
    if (def.type === 'multi')
      for (const v of st.multi[def.key] ?? [])
        out.push({ id: `${def.key}:${v}`, label: `${def.label}: ${def.fmt ? def.fmt(v) : v}`, remove: (s) => ({ ...s, multi: { ...s.multi, [def.key]: (s.multi[def.key] ?? []).filter((x) => x !== v) } }) });
    else if (def.type === 'range') {
      const rg = st.range[def.key];
      if (rg && (rg[0] != null || rg[1] != null)) {
        const u = def.unit ? ` ${def.unit}` : '';
        const t = rg[0] != null && rg[1] != null ? `${num(rg[0])}–${num(rg[1])}${u}` : rg[0] != null ? `od ${num(rg[0])}${u}` : `do ${num(rg[1]!)}${u}`;
        out.push({ id: def.key, label: `${def.label}: ${t}`, remove: (s) => ({ ...s, range: { ...s.range, [def.key]: [null, null] } }) });
      }
    } else if (st.bool[def.key] !== undefined) {
      const b = st.bool[def.key];
      out.push({
        id: def.key,
        label: `${def.label}: ${b ? 'ano' : 'ne'}`,
        remove: (s) => {
          const bool = { ...s.bool };
          delete bool[def.key];
          return { ...s, bool };
        },
      });
    }
  }
  return out;
}

export const hasActive = (st: FilterState) => activeChips(st, []).length > 0 || Object.values(st.multi).some((v) => v.length) || Object.values(st.range).some((r) => r[0] != null || r[1] != null) || Object.keys(st.bool).length > 0;

// ---------------------------------------------------------------- URL hash

const clip = (s: string, n: number) => s.slice(0, n);
const numOrNull = (s: string | undefined) => {
  if (s == null || s === '') return null;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && Math.abs(n) < 1e9 ? n : null;
};

/** Parse a hash ("#f.socket=AM5,AM4&r.cores=6-16&b.igpu=1&vyrobce=AMD&obchod=smarty&sklad=1&od=5000&do=9000"). */
export function parseHash(hash: string, defs: FacetDef[]): FilterState {
  const st = emptyFilter();
  let p: URLSearchParams;
  try {
    p = new URLSearchParams(hash.replace(/^#/, ''));
  } catch {
    return st;
  }
  const byKey = new Map(defs.map((d) => [d.key, d]));
  const list = (v: string) =>
    v
      .split(',')
      .map((x) => clip(x.trim(), 60))
      .filter(Boolean)
      .slice(0, 30);
  for (const [k, v] of p) {
    if (k === 'q') st.q = clip(v, 80);
    else if (k === 'razeni') st.sort = clip(v, 20);
    else if (k === 'strana') st.page = Math.max(1, Math.min(500, Number(v) || 1));
    else if (k === 'sklad') st.stock = v === '3' ? '3' : v === '1' ? 'now' : '';
    else if (k === 'vice') st.multiShop = v === '1';
    else if (k === 'kompat') st.compat = v === '2' ? 2 : v === '1' ? 1 : 0;
    else if (k === 'vyrobce' && byKey.has('brand')) st.multi.brand = list(v);
    else if (k === 'obchod' && byKey.has('shop')) st.multi.shop = list(v);
    else if (k === 'od' || k === 'do') {
      const cur = st.range.price ?? [null, null];
      const n = numOrNull(v.replace(/\D/g, ''));
      st.range.price = k === 'od' ? [n, cur[1]] : [cur[0], n];
    } else if (k.startsWith('f.') && byKey.get(k.slice(2))?.type === 'multi') st.multi[k.slice(2)] = list(v);
    else if (k.startsWith('r.') && byKey.get(k.slice(2))?.type === 'range') {
      const [a, b] = v.split('-');
      st.range[k.slice(2)] = [numOrNull(a), numOrNull(b)];
    } else if (k.startsWith('b.') && byKey.get(k.slice(2))?.type === 'bool') st.bool[k.slice(2)] = v === '1';
  }
  return st;
}

export function toHash(st: FilterState, defaultSort = 'price'): string {
  const p = new URLSearchParams();
  if (st.q) p.set('q', st.q);
  for (const [k, v] of Object.entries(st.multi)) {
    if (!v.length) continue;
    if (k === 'brand') p.set('vyrobce', v.join(','));
    else if (k === 'shop') p.set('obchod', v.join(','));
    else p.set(`f.${k}`, v.join(','));
  }
  for (const [k, [a, b]] of Object.entries(st.range)) {
    if (a == null && b == null) continue;
    if (k === 'price') {
      if (a != null) p.set('od', String(a));
      if (b != null) p.set('do', String(b));
    } else p.set(`r.${k}`, `${a ?? ''}-${b ?? ''}`);
  }
  for (const [k, v] of Object.entries(st.bool)) p.set(`b.${k}`, v ? '1' : '0');
  if (st.stock) p.set('sklad', st.stock === 'now' ? '1' : '3');
  if (st.multiShop) p.set('vice', '1');
  if (st.compat) p.set('kompat', String(st.compat));
  if (st.sort !== defaultSort) p.set('razeni', st.sort);
  if (st.page > 1) p.set('strana', String(st.page));
  return p.toString();
}
