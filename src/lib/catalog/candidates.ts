// Products that only OFFERS shops list (no row from a "specs" shop): parameters come from the product name, only where the name
// literally carries them. Nothing is guessed. A candidate becomes a catalog product only when at least two shops sell the same EAN,
// the defining parameter is present and agrees across the shops' names, and the prices are not wildly apart.
import type { CategoryKey } from './categories';
import { chipName } from './gpuChip';
import { extractSpecs } from './params';
import type { Specs } from '@/types/catalog';

const gbValues = (title: string) => [...new Set([...title.matchAll(/(?<![\d.,])(\d{1,2}(?:[.,]\d)?)\s?GB(?![a-z])/gi)].map((m) => Number(m[1]!.replace(',', '.'))))];
const only = <T>(a: T[]): T | undefined => (a.length === 1 ? a[0] : undefined);

/** Specs readable from the product name. Missing = undefined (compatibility reports UNKNOWN). */
export function candidateSpecs(cat: CategoryKey, title: string): Specs {
  const s: Specs = { ...extractSpecs(cat, {}, title) };
  const set = <K extends keyof Specs>(k: K, v: Specs[K] | undefined) => {
    if (v !== undefined) s[k] = v;
  };
  switch (cat) {
    case 'gpu': {
      const chip = chipName(title);
      set('gpuChip', chip ?? undefined);
      if (chip) set('gpuVendor', /^GeForce|^RTX|^Quadro/.test(chip) ? 'NVIDIA' : /^Radeon/.test(chip) ? 'AMD' : /Arc/.test(chip) ? 'Intel' : undefined);
      // VRAM: a single "NN GB" value in the name (several different ones = unclear, left unknown)
      const v = only(gbValues(title).filter((n) => n >= 1 && n <= 96));
      set('vramGb', v);
      break;
    }
    case 'ssd':
    case 'hdd': {
      set('storageType', cat === 'ssd' ? 'SSD' : 'HDD');
      const caps = [...new Set([...title.matchAll(/(?<![\d.,])(\d{1,3}(?:[.,]\d)?)\s?(TB|GB)(?![a-z])/gi)].map((m) => Math.round(Number(m[1]!.replace(',', '.')) * (m[2]!.toUpperCase() === 'TB' ? 1000 : 1))))];
      set('capacityGb', only(caps.filter((n) => n >= 16 && n <= 64000)));
      if (/\bnvme\b/i.test(title)) set('storageInterface', 'NVMe');
      else if (/\bsata\b/i.test(title)) set('storageInterface', /\bm\.?2\b/i.test(title) ? 'M.2 SATA' : 'SATA');
      if (/2[.,]5\s?("|''|palc|inch|sata)/i.test(title)) set('storageFormat', '2.5"');
      else if (/3[.,]5\s?("|''|palc|inch)/i.test(title)) set('storageFormat', '3.5"');
      else if (/\b2280\b/.test(title)) set('storageFormat', 'M.2 2280');
      else if (/\b2230\b/.test(title)) set('storageFormat', 'M.2 2230');
      break;
    }
    case 'psu': {
      const w = [...new Set([...title.matchAll(/(?<![\d.,])(\d{3,4})\s?W(?![a-z])/g)].map((m) => Number(m[1])))].filter((n) => n >= 200 && n <= 2400);
      set('psuW', only(w));
      break;
    }
    case 'ram': {
      const sp = [...new Set([...title.matchAll(/(?<![\d])(\d{4,5})\s?(?:MT\/s|MHz|MT)\b/gi)].map((m) => Number(m[1])))];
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
  price: number;
}

/** Why a candidate group must NOT become a product, or null when it may. Needs ≥ 2 shops, agreeing defining spec, sane prices. */
export function rejectGroup(cat: CategoryKey, rows: CandRow[]): string | null {
  if (new Set(rows.map((r) => r.shop)).size < 2) return 'jen jeden obchod';
  const prices = rows.map((r) => r.price);
  if (Math.max(...prices) / Math.min(...prices) > 2.5) return 'ceny se příliš liší';
  const key: Record<string, keyof Specs> = { gpu: 'gpuChip', ssd: 'capacityGb', hdd: 'capacityGb', psu: 'psuW', ram: 'ramTotalGb', aio: 'radiatorMm' };
  const k = key[cat];
  if (k) {
    const vals = rows.map((r) => candidateSpecs(cat, r.title)[k]).filter((v) => v !== undefined);
    if (new Set(vals.map(String)).size > 1) return `názvy si odporují (${k})`;
  }
  return null;
}

/** Display title: the shops' names differ in quality (BScom is often lower-case); prefer the one that is capitalised like a product name. */
export function bestTitle<T extends { title: string }>(rows: T[]): T {
  const score = (t: string) => (t.match(/[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/g)?.length ?? 0) / Math.max(1, t.length);
  return [...rows].sort((a, b) => score(b.title) - score(a.title) || b.title.length - a.title.length)[0]!;
}
