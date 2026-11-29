// Prebuilt desktop PCs from shop feeds, reduced to the few facts we compare with a custom build: processor, graphics chip,
// RAM, storage, Windows included. Only values the shop publishes; anything unclear stays null. All-in-one PCs are flagged
// (they include a display, so the price is not comparable).
import { chipName } from './gpuChip';

export interface Prebuilt {
  shop: string;
  id: string;
  name: string;
  price: number; // haléře
  url: string; // affiliate link
  img: string | null;
  cpu: string | null; // "AMD Ryzen 7 9800X3D"
  gpu: string | null; // canonical chip from gpu-chips.json ("GeForce RTX 5070"); null = integrated or unknown
  gpuRaw: string | null; // as published
  ramGb: number | null;
  storageGb: number | null;
  windows: boolean | null;
  aio: boolean;
  dispatchDays: number | null;
  /** refurbished (repasovaný) PC: listed separately, never compared with a build of new parts */
  refurb?: boolean;
  /** the shop files it as a mini PC (its own category) */
  mini?: boolean;
}

const num = (s: string | undefined | null) => {
  const m = (s ?? '').replace(/\s/g, '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
};
const gb = (s: string | undefined | null) => {
  if (!s) return null;
  const n = num(s);
  if (n == null) return null;
  return /tb/i.test(s) ? Math.round(n * 1000) : Math.round(n);
};
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 120);

/** Heureka PARAMs (lower-cased names) of a "Stolní počítače" item (Smarty). */
export function fromHeurekaParams(p: Record<string, string>, title: string): Pick<Prebuilt, 'cpu' | 'gpu' | 'gpuRaw' | 'ramGb' | 'storageGb' | 'windows' | 'aio'> {
  const cpuBase = p['procesor'];
  const model = p['modelové označení procesoru'];
  const cpu = cpuBase ? tidy(model && !cpuBase.includes(model) ? `${cpuBase} ${model}` : cpuBase) : null;
  const dedicated = /dedikovan/i.test(p['typ grafické karty'] ?? '');
  const gpuRaw = p['grafická karta'] ? tidy(p['grafická karta']) : null;
  const os = p['operační systém'];
  return {
    cpu,
    gpu: dedicated ? chipName(gpuRaw) : null,
    gpuRaw,
    ramGb: gb(p['velikost ram']),
    storageGb: gb(p['velikost úložiště'] ?? p['kapacita ssd (gb)']),
    windows: os ? /windows/i.test(os) : null,
    aio: !!p['velikost displeje zařízení'] || /\b(aio|all[- ]in[- ]one)\b/i.test(title),
  };
}

/** HPmarket-style description: "…, Procesor: Intel Core i7-13700T, …, Paměť: 16 GB DDR4, Pevný disk: 512 GB M.2 SSD, …, Grafická karta: …". */
export function fromDescription(desc: string, title: string, productType = ''): Pick<Prebuilt, 'cpu' | 'gpu' | 'gpuRaw' | 'ramGb' | 'storageGb' | 'windows' | 'aio'> {
  const field = (name: string) => desc.match(new RegExp(`${name}:\\s*([^,•]+)`, 'i'))?.[1]?.trim() ?? null;
  const cpu = field('Procesor');
  const gpuRaw = field('Grafická karta');
  // "NVIDIA GeForce RTX 5060/8GB" -> dedicated; "Intel UHD 770", "Intel Graphics", "AMD Radeon Graphics" -> integrated.
  const dedicated = !!gpuRaw && /(nvidia|geforce|radeon rx|radeon pro|arc a\d|arc b\d|rtx)/i.test(gpuRaw);
  const ram = field('Paměť') ?? field('Operační paměť');
  const disk = field('Pevný disk') ?? field('Úložiště');
  const head = desc.slice(0, 200);
  return {
    cpu: cpu ? tidy(cpu) : null,
    gpu: dedicated ? chipName(gpuRaw) : null,
    gpuRaw: gpuRaw ? tidy(gpuRaw) : null,
    ramGb: gb(ram),
    storageGb: gb(disk),
    windows: /windows/i.test(head) ? true : /bez (os|operačního)|free ?dos|linux/i.test(head) ? false : null,
    aio: /vše v jednom|all[- ]in[- ]one|\baio\b|omnistudio|proone|eliteone|\bAiO\b/i.test(`${title} ${productType}`) || /(Displej|Obrazovka|Úhlopříčka):/i.test(desc),
  };
}

/**
 * Comma list without labels (Počítače24.cz, Shoptet): "Intel® Core™ i5-9400 Processor (9M Cache, up to 4.10 GHz), 16 GB DDR4,
 * 500 GB SSD M.2 NVMe , Intel® UHD Graphics 630, Windows 11 Pro". Each fact is read from its own segment; unclear -> null.
 */
export function fromSpecList(desc: string, title: string): Pick<Prebuilt, 'cpu' | 'gpu' | 'gpuRaw' | 'ramGb' | 'storageGb' | 'windows' | 'aio'> {
  const clean = desc.replace(/[®™]/g, '').replace(/\s+/g, ' ');
  // split on commas outside parentheses ("(9M Cache, up to 4.10 GHz)" stays with the processor)
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of clean) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  const cpuPart = parts.find((x) => /\b(intel|amd)\b.*\b(core|ryzen|pentium|celeron|xeon|athlon)\b/i.test(x));
  const cpu = cpuPart ? tidy(cpuPart.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\bProcessor\b/i, '')) : null;
  const ramPart = parts.find((x) => /^\d+\s*GB\s*(DDR\d|RAM)/i.test(x));
  const diskPart = parts.find((x) => /^\d+(?:[.,]\d+)?\s*(GB|TB)\s*(SSD|HDD|NVMe|M\.2|eMMC)/i.test(x));
  const gpuPart = parts.find((x) => /(graphics|grafik|geforce|quadro|radeon|nvidia|\brtx\b|\bgtx\b|\barc\b)/i.test(x) && x !== cpuPart);
  const dedicated = !!gpuPart && /(nvidia|geforce|quadro|radeon (rx|pro)|\brtx\b|\bgtx\b|arc [ab]\d)/i.test(gpuPart) && !/integrovan/i.test(gpuPart);
  return {
    cpu,
    gpu: dedicated ? chipName(gpuPart) : null,
    gpuRaw: gpuPart ? tidy(gpuPart.replace(/^integrovaná\s*/i, '')) : null,
    ramGb: ramPart ? gb(ramPart) : null,
    storageGb: diskPart ? gb(diskPart.match(/^\d+(?:[.,]\d+)?\s*(GB|TB)/i)![0]) : null,
    windows: /windows/i.test(clean) ? true : /bez (os|operačního)|free ?dos|linux/i.test(clean) ? false : null,
    aio: /all[- ]in[- ]one|\baio\b/i.test(title) || /(Displej|Obrazovka|Úhlopříčka)/i.test(clean),
  };
}

// ---------------------------------------------------------------- processor class (coarse, from the name only)

export interface CpuClass {
  brand: 'amd' | 'intel';
  /** 3 / 5 / 7 / 9 (Ryzen 3–9, Core i3–i9, Core Ultra 5–9, Core 3–7). */
  tier: number;
  /** Generation number from the model (Ryzen 9800X3D -> 9, i5-14400 -> 14, Ultra 7 265K -> 2 (series 2), Core 5 210H -> 1). */
  gen: number | null;
  /** Desktop "low power" T/U/H parts are slower than their tier suggests. */
  mobile: boolean;
}

/** Coarse class of a processor from its name. Not a performance score: used only to say "similar processor". */
export function cpuClass(name: string | null | undefined): CpuClass | null {
  if (!name) return null;
  const s = name.replace(/\s+/g, ' ');
  let m = s.match(/ryzen\s*(?:ai\s*)?(\d)\s*(?:pro\s*)?(\d{3,4})?([a-z0-9]*)/i);
  if (m) {
    const model = m[2] ?? '';
    return { brand: 'amd', tier: Number(m[1]), gen: model ? Number(model.length === 4 ? model[0] : model[0]) : null, mobile: /^[hu]/i.test(m[3] ?? '') };
  }
  m = s.match(/core\s*ultra\s*(\d)\s*(?:processor\s*)?(\d)?(\d{2})?([a-z]*)/i);
  if (m) return { brand: 'intel', tier: Number(m[1]), gen: m[2] ? Number(m[2]) : null, mobile: /^[hu]$/i.test(m[4] ?? '') || /^t$/i.test(m[4] ?? '') };
  m = s.match(/core\s*i(\d)[\s-]*(\d{4,5})?([a-z]*)/i);
  if (m) {
    const model = m[2] ?? '';
    return { brand: 'intel', tier: Number(m[1]), gen: model ? Number(model.length === 5 ? model.slice(0, 2) : model[0]) : null, mobile: /^[hut]/i.test(m[3] ?? '') };
  }
  m = s.match(/core\s*(\d)\s*(\d)?(\d{2})?([a-z]*)/i);
  if (m) return { brand: 'intel', tier: Number(m[1]), gen: m[2] ? Number(m[2]) : null, mobile: /^[hut]/i.test(m[4] ?? '') };
  return null;
}

/**
 * True when processor `b` is at least in a comparable class to `a`: same or higher tier, where tier 7 already counts as
 * comparable to a tier 9 (an older i9/Ryzen 9 is not a reason to drop every current i7/Ryzen 7 machine), and not a
 * low-power part when `a` is not. Coarse, by name only; the table shows both processors.
 */
export function similarCpu(a: CpuClass | null, b: CpuClass | null): boolean {
  if (!a || !b) return false;
  if (b.mobile && !a.mobile) return false;
  return b.tier >= Math.min(a.tier, 7);
}

/** Processor `b` is clearly weaker than `a` (lower tier, or a low-power part). */
export function weakerCpu(a: CpuClass | null, b: CpuClass | null): boolean {
  if (!a || !b) return false;
  return b.tier < a.tier || (b.mobile && !a.mobile);
}
