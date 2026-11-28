// Build-time "kompatibilní komponenty" and "alternativy" for product pages, using the same compatibility engine.
import { CAT, type CategoryKey, type SlotKey } from './categories';
import { candidateStatus, type Build, type Part } from '@/lib/compatibility';
import type { Product } from '@/types/catalog';

const toPart = (p: Product): Part => ({ id: p.id, cat: p.cat, name: p.name, specs: p.specs, qty: 1 });

/** Which other categories make sense to show as compatible for a product of this category. */
const PAIRS: Partial<Record<CategoryKey, CategoryKey[]>> = {
  cpu: ['motherboard', 'cooler'],
  motherboard: ['cpu', 'ram'],
  ram: ['motherboard'],
  gpu: ['psu', 'case'],
  psu: ['gpu'],
  case: ['motherboard', 'gpu'],
  cooler: ['cpu'],
  aio: ['cpu', 'case'],
};

export function compatibleWith(p: Product, all: Product[], perCat = 6): Array<{ cat: CategoryKey; items: Product[] }> {
  const out: Array<{ cat: CategoryKey; items: Product[] }> = [];
  for (const cat of PAIRS[p.cat] ?? []) {
    const build: Build = { [CAT[p.cat].slot]: [toPart(p)] };
    const slot: SlotKey = CAT[cat].slot;
    const items = all
      .filter((x) => x.cat === cat && x.offers.length)
      .slice(0, 250)
      .filter((x) => {
        const r = candidateStatus(build, slot, toPart(x));
        // Only parts with at least one positive check and no conflict, warning or unknown value.
        return r.status === 'COMPATIBLE' && r.checked > 0;
      })
      .slice(0, perCat);
    if (items.length) out.push({ cat, items });
  }
  return out;
}

const KEY: Partial<Record<CategoryKey, Array<keyof Product['specs']>>> = {
  cpu: ['socket'],
  gpu: ['gpuChip'],
  motherboard: ['socket', 'formFactor'],
  ram: ['memoryType', 'ramTotalGb'],
  ssd: ['capacityGb', 'storageFormat'],
  hdd: ['capacityGb'],
  psu: ['psuFormat'],
  case: ['caseSize'],
  cooler: ['coolerType'],
  aio: ['radiatorMm'],
  monitor: ['screenInch', 'resolution'],
};

export function alternatives(p: Product, all: Product[], n = 4): Product[] {
  const keys = KEY[p.cat] ?? [];
  const price = p.offers[0]?.price ?? 0;
  return all
    .filter((x) => x.cat === p.cat && x.id !== p.id && x.offers.length && keys.every((k) => JSON.stringify(x.specs[k]) === JSON.stringify(p.specs[k]) && p.specs[k] !== undefined))
    .sort((a, b) => Math.abs((a.offers[0]?.price ?? 0) - price) - Math.abs((b.offers[0]?.price ?? 0) - price))
    .slice(0, n);
}
