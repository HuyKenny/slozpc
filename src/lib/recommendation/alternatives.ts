// "Ušetři X Kč" / "Za +X Kč" alternatives for one part of a build. Deterministic: the nearest cheaper and the nearest
// pricier compatible model, with the differences described from the parameters only — never a performance claim.
import { CAT, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { candidateStatus, type Build, type Part } from '@/lib/compatibility';
import type { Specs } from '@/types/catalog';
import type { Cand } from './index';

export interface Alt {
  cand: Cand;
  /** Equivalents only: what could not be verified against the build (UNKNOWN checks); empty/undefined = fully verified. */
  unverified?: string[];
  /** Price difference against the current part, haléře (negative = cheaper). */
  delta: number;
  /** Czech, human-readable differences, e.g. "16 GB místo 8 GB paměti". */
  diffs: string[];
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const gb = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${n / 1000} TB` : `${n} GB`);
const plural = (n: number, one: string, few: string, many: string) => (Math.abs(n) === 1 ? one : Math.abs(n) <= 4 ? few : many);

/** Model key: products of the same model (e.g. different GPU brands with the same chip) count as one choice. */
export function modelKey(c: Cand): string {
  if (c.cat === 'gpu') return `${c.sp.gpuChip ?? c.n} ${c.sp.vramGb ?? ''}`;
  if (c.cat === 'cpu')
    return c.n
      .toLowerCase()
      .replace(/\b(box|tray|oem|mpk|wof)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return c.id;
}

const EFF = ['80 plus', 'bronze', 'silver', 'gold', 'platinum', 'titanium'];
const modRank = (v?: string) => (/plně|full/i.test(v ?? '') ? 2 : /částečně|semi/i.test(v ?? '') ? 1 : v ? 0 : -1);
const n = (v: number) => String(v).replace('.', ',');
const effRank = (v?: string) => EFF.findIndex((x) => (v ?? '').toLowerCase().endsWith(x));

/** Differences of `b` against `a`, from the parameters that matter for the category. */
export function specDiff(cat: CategoryKey, a: Specs, b: Specs): string[] {
  const out: string[] = [];
  const num = (k: keyof Specs, fmt: (x: number, y: number) => string | null) => {
    const x = a[k] as number | undefined;
    const y = b[k] as number | undefined;
    if (x != null && y != null && x !== y) {
      const s = fmt(x, y);
      if (s) out.push(s);
    }
  };
  switch (cat) {
    case 'cpu':
      num('cores', (x, y) => `${y > x ? '+' : '−'}${Math.abs(y - x)} ${plural(y - x, 'jádro', 'jádra', 'jader')} (${y} místo ${x})`);
      num('threads', (x, y) => `${y} vláken místo ${x}`);
      if (a.igpu !== b.igpu && b.igpu != null) out.push(b.igpu ? 'má integrovanou grafiku' : 'nemá integrovanou grafiku');
      num('tdpW', (x, y) => `TDP ${y} W místo ${x} W`);
      if (a.coolerIncluded !== b.coolerIncluded && b.coolerIncluded != null) out.push(b.coolerIncluded ? 'chladič v balení' : 'bez chladiče v balení');
      break;
    case 'gpu':
      if (a.gpuChip !== b.gpuChip && b.gpuChip) out.push(`čip ${b.gpuChip} místo ${a.gpuChip ?? '?'}`);
      num('vramGb', (x, y) => `${y} GB místo ${x} GB grafické paměti`);
      num('boardPowerW', (x, y) => `příkon ${y} W místo ${x} W`);
      num('gpuLengthMm', (x, y) => (Math.abs(y - x) >= 15 ? `délka ${n(y)} mm místo ${n(x)} mm` : null));
      break;
    case 'motherboard':
      if (a.chipset !== b.chipset && b.chipset) out.push(`čipová sada ${b.chipset} místo ${a.chipset ?? '?'}`);
      num('m2Slots', (x, y) => `${y} ${plural(y, 'slot', 'sloty', 'slotů')} M.2 místo ${x}`);
      num('memorySlots', (x, y) => `${y} paměťové sloty místo ${x}`);
      if (a.wifi !== b.wifi && b.wifi != null) out.push(b.wifi ? 's Wi-Fi' : 'bez Wi-Fi');
      if (a.formFactor !== b.formFactor && b.formFactor) out.push(`formát ${b.formFactor}`);
      break;
    case 'ram':
      num('ramTotalGb', (x, y) => `${gb(y)} místo ${gb(x)}`);
      num('ramSpeedMts', (x, y) => `${y} MT/s místo ${x} MT/s`);
      num('ramCl', (x, y) => `časování CL${y} místo CL${x}`);
      break;
    case 'ssd':
    case 'hdd':
      num('capacityGb', (x, y) => `${gb(y)} místo ${gb(x)}`);
      num('readMbs', (x, y) => (Math.abs(y - x) >= 300 ? `čtení ${y} MB/s místo ${x} MB/s` : null));
      if (a.storageInterface !== b.storageInterface && b.storageInterface) out.push(b.storageInterface);
      break;
    case 'psu':
      num('psuW', (x, y) => `${y} W místo ${x} W`);
      if (effRank(a.psuEfficiency) !== effRank(b.psuEfficiency) && b.psuEfficiency) out.push(b.psuEfficiency.replace(/^80 PLUS /i, '80 PLUS '));
      if (a.psuModular !== b.psuModular && b.psuModular) out.push(`kabeláž: ${b.psuModular.toLowerCase()}`);
      num('psu16pin', (x, y) => (y > x ? 'nativní 16pin pro grafiku' : 'bez 16pin konektoru'));
      break;
    case 'case':
      num('caseMaxGpuMm', (x, y) => `grafika až ${y} mm místo ${x} mm`);
      num('caseFansIncluded', (x, y) => `${y} ${plural(y, 'ventilátor', 'ventilátory', 'ventilátorů')} v balení místo ${x}`);
      if (a.caseSize !== b.caseSize && b.caseSize) out.push(b.caseSize);
      break;
    case 'cooler':
    case 'aio':
      num('coolerTdpW', (x, y) => `chladicí výkon ${y} W místo ${x} W`);
      num('coolerHeightMm', (x, y) => `výška ${y} mm místo ${x} mm`);
      num('radiatorMm', (x, y) => `radiátor ${y} mm místo ${x} mm`);
      break;
    default:
      break;
  }
  return out.slice(0, 4);
}

/**
 * "Same thing, cheaper": b matches a in every defining parameter of the category (never worse in the others that matter).
 * Brand/shop variants of one GPU chip, the same memory kit from another maker, an SSD with the same capacity and interface …
 */
export function equivalent(a: Cand, b: Cand): boolean {
  if (a.cat !== b.cat || a.id === b.id || !sameKind(a, b) || !notWorse(a, b)) return false;
  const x = a.sp;
  const y = b.sp;
  switch (a.cat) {
    case 'cpu':
      return modelKey(a) === modelKey(b) && x.socket === y.socket;
    case 'gpu':
      return !!x.gpuChip && x.gpuChip === y.gpuChip && x.vramGb === y.vramGb;
    case 'motherboard':
      return !!x.chipset && x.chipset === y.chipset && x.socket === y.socket && x.formFactor === y.formFactor && x.memoryType === y.memoryType;
    case 'ram':
      return x.memoryType === y.memoryType && x.ramTotalGb === y.ramTotalGb && x.ramModules === y.ramModules && x.ramSpeedMts != null && y.ramSpeedMts != null && (x.ramCl == null || y.ramCl == null || y.ramCl <= x.ramCl);
    case 'ssd':
    case 'hdd':
      return x.capacityGb === y.capacityGb && x.storageInterface?.replace(/ PCIe .*/, '') === y.storageInterface?.replace(/ PCIe .*/, '') && (x.storageFormat ?? '') === (y.storageFormat ?? '');
    case 'psu':
      return x.psuW === y.psuW && (x.psuFormat ?? 'ATX') === (y.psuFormat ?? 'ATX');
    case 'cooler':
    case 'aio':
      return x.coolerType === y.coolerType && (x.radiatorMm ?? 0) === (y.radiatorMm ?? 0);
    case 'case':
      return (x.caseFormFactors ?? []).every((f) => y.caseFormFactors?.includes(f));
    default:
      return false;
  }
}

const WORKSTATION_GPU = /\b(pro|quadro|ada|a\d{3,4})\b/i;
const nvme = (c: Cand) => /NVMe/i.test(c.sp.storageInterface ?? '');

/** The alternative must be the same kind of part (no NVMe → SATA, no gaming card → workstation card, same RAM module count). */
export function sameKind(a: Cand, b: Cand): boolean {
  if (a.cat !== b.cat) return false;
  if (a.cat === 'ram') return a.sp.ramModules === b.sp.ramModules;
  if (a.cat === 'ssd') return nvme(a) === nvme(b) && /^M\.2/.test(a.sp.storageFormat ?? '') === /^M\.2/.test(b.sp.storageFormat ?? '');
  if (a.cat === 'gpu') return WORKSTATION_GPU.test(a.sp.gpuChip ?? '') === WORKSTATION_GPU.test(b.sp.gpuChip ?? '');
  if (a.cat === 'hdd') return (a.sp.storageFormat ?? '') === (b.sp.storageFormat ?? '');
  return true;
}

const ge = (x: number | undefined, y: number | undefined) => x == null || (y != null && y >= x);
/** A "better" alternative must not be worse in the parameters that define the category. */
export function notWorse(a: Cand, b: Cand): boolean {
  const x = a.sp;
  const y = b.sp;
  switch (a.cat) {
    case 'cpu':
      return ge(x.cores, y.cores) && ge(x.threads, y.threads);
    case 'gpu':
      return ge(x.vramGb, y.vramGb);
    case 'motherboard':
      return ge(x.m2Slots, y.m2Slots) && ge(x.memorySlots, y.memorySlots) && (!x.wifi || y.wifi === true);
    case 'ram':
      return ge(x.ramTotalGb, y.ramTotalGb) && ge(x.ramSpeedMts, y.ramSpeedMts);
    case 'ssd':
    case 'hdd':
      return ge(x.capacityGb, y.capacityGb) && ge(x.readMbs, y.readMbs);
    case 'psu':
      return ge(x.psuW, y.psuW) && effRank(y.psuEfficiency) >= effRank(x.psuEfficiency) && modRank(y.psuModular) >= modRank(x.psuModular);
    case 'case':
      return ge(x.caseMaxGpuMm, y.caseMaxGpuMm) && ge(x.caseFansIncluded, y.caseFansIncluded);
    case 'cooler':
    case 'aio':
      return ge(x.coolerTdpW, y.coolerTdpW);
    default:
      return true;
  }
}

/**
 * Nearest cheaper and nearest pricier compatible alternative for the part in `slot`.
 * "Compatible" = passes every check against the rest of the build without warnings or unknown values.
 */
export function alternativesFor(build: Build, slot: SlotKey, current: Cand, pool: Cand[], maxStepUp = 0.6): { cheaper: Alt | null; better: Alt | null; equivalent: Alt | null; equivalentUnverified: Alt | null } {
  const rest: Build = { ...build, [slot]: [] };
  const cats = SLOT[slot].cats;
  const curKey = modelKey(current);
  const perModel = new Map<string, Cand>();
  for (const c of pool) {
    if (!cats.includes(c.cat) || c.p <= 0) continue;
    const k = modelKey(c);
    if (k === curKey) continue;
    const ex = perModel.get(k);
    if (!ex || c.p < ex.p) perModel.set(k, c);
  }
  const ok = [...perModel.values()].filter((c) => {
    const r = candidateStatus(rest, slot, toPart(c));
    return r.status === 'COMPATIBLE' && r.checked > 0;
  });
  const minGap = Math.max(10000, current.p * 0.03); // at least 100 Kč or 3 %
  const cheaper = ok
    .filter((c) => c.p <= current.p - minGap && sameKind(current, c))
    .sort((a, b) => b.p - a.p)
    .find((c) => specDiff(current.cat, current.sp, c.sp).length > 0);
  const better = ok
    .filter((c) => c.p >= current.p + minGap && c.p <= current.p * (1 + maxStepUp) && sameKind(current, c) && notWorse(current, c))
    .sort((a, b) => a.p - b.p)
    .find((c) => specDiff(current.cat, current.sp, c.sp).length > 0);
  const alt = (c: Cand | undefined, unverified?: string[]): Alt | null => (c ? { cand: c, delta: c.p - current.p, diffs: specDiff(CAT[c.cat].key, current.sp, c.sp), ...(unverified?.length ? { unverified } : {}) } : null);

  // Equivalents: every product of the slot that matches in the defining parameters (several brands of one chip are NOT collapsed here).
  const eq = pool
    .filter((c) => cats.includes(c.cat) && c.p > 0 && c.p <= current.p - minGap && equivalent(current, c))
    .sort((a, b) => a.p - b.p);
  let equivalentVerified: Cand | undefined;
  let equivalentUnknown: { cand: Cand; why: string[] } | undefined;
  for (const c of eq) {
    const r = candidateStatus(rest, slot, toPart(c));
    if (r.checked === 0) continue;
    if (r.status === 'COMPATIBLE') {
      equivalentVerified = c;
      break;
    }
    // cheaper but not fully verifiable (missing data, no conflict): offered, clearly marked, only when nothing verified is cheaper
    if (r.status === 'UNKNOWN' && !equivalentUnknown) equivalentUnknown = { cand: c, why: r.reasons.filter((x) => x.status === 'UNKNOWN').map((x) => x.message.replace(/^Chybí údaj: /, '').replace(/\. Kompatibilitu proto nelze ověřit\.$/, '')) };
  }
  const unk = equivalentUnknown && (!equivalentVerified || equivalentUnknown.cand.p <= equivalentVerified.p - minGap) ? equivalentUnknown : undefined;
  return { cheaper: alt(cheaper), better: alt(better), equivalent: alt(equivalentVerified), equivalentUnverified: unk ? alt(unk.cand, unk.why.length ? unk.why : ['některý údaj']) : null };
}
