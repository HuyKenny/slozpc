// Rule-based build recommender ("Navrhni mi počítač" + the recommended builds). No AI and no performance numbers:
// we have no legally usable benchmark data, so a part's class within its budget share is chosen by a transparent price rule
// (the highest model whose cheapest offer fits the share), and every choice comes with a Czech explanation.
import type { CategoryKey, SlotKey } from '@/lib/catalog/categories';
import { SLOT } from '@/lib/catalog/categories';
import { candidateStatus, checkBuild, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import type { Specs } from '@/types/catalog';

export interface Cand {
  id: string;
  cat: CategoryKey;
  n: string;
  b: string | null;
  p: number; // lowest price, haléře
  sp: Specs;
  slug?: string;
}

export const PURPOSES = {
  office: 'Kancelář',
  study: 'Studium',
  gaming: 'Hraní',
  streaming: 'Streamování',
  video: 'Střih videa',
  '3d': '3D modelování',
  dev: 'Programování',
  server: 'Domácí server',
  ai: 'Lokální AI',
} as const;
export type Purpose = keyof typeof PURPOSES;
export type Resolution = 'fhd' | 'qhd' | '4k';

export interface Request {
  budget: number; // haléře
  purpose: Purpose;
  resolution?: Resolution;
  cpuBrand?: 'amd' | 'intel' | '';
  gpuVendor?: 'nvidia' | 'amd' | 'intel' | '';
  wifi?: boolean;
  size?: 'any' | 'compact' | 'itx';
  quiet?: boolean;
  upgrade?: boolean;
  owned?: SlotKey[];
}

export interface Pick {
  slot: SlotKey;
  cand: Cand;
  why: string;
}
export interface Result {
  ok: boolean;
  picks: Pick[];
  total: number;
  reason?: string;
  notes: string[];
}

interface Profile {
  gpu: boolean;
  share: Partial<Record<SlotKey, number>>;
  ramGb: number;
  ssdGb: number;
  minCores?: number;
  minVram?: number;
  hdd?: boolean;
  maxTdp?: number;
}

const czk = (h: number) => `${Math.round(h / 100).toLocaleString('cs-CZ')} Kč`;
const VRAM_BY_RES: Record<Resolution, number> = { fhd: 8, qhd: 12, '4k': 16 };

export function profileFor(r: Request): Profile {
  const gaming = { cpu: 0.2, motherboard: 0.12, ram: 0.09, gpu: 0.38, ssd: 0.07, psu: 0.07, case: 0.05, cooler: 0.02 };
  switch (r.purpose) {
    case 'office':
    case 'study':
      return { gpu: false, share: { cpu: 0.3, motherboard: 0.2, ram: 0.15, ssd: 0.13, psu: 0.11, case: 0.11 }, ramGb: 16, ssdGb: 500 };
    case 'server':
      return { gpu: false, share: { cpu: 0.25, motherboard: 0.2, ram: 0.15, ssd: 0.1, psu: 0.1, case: 0.1, hdd: 0.1 }, ramGb: 16, ssdGb: 500, hdd: true, maxTdp: 65 };
    case 'dev':
      return { gpu: false, share: { cpu: 0.33, motherboard: 0.18, ram: 0.2, ssd: 0.13, psu: 0.08, case: 0.08 }, ramGb: 32, ssdGb: 1000, minCores: 8 };
    case 'video':
    case '3d':
      return { gpu: true, share: { cpu: 0.25, motherboard: 0.12, ram: 0.13, gpu: 0.27, ssd: 0.09, psu: 0.07, case: 0.05, cooler: 0.02 }, ramGb: 32, ssdGb: 2000, minCores: 8, minVram: 12 };
    case 'streaming':
      return { gpu: true, share: { ...gaming, cpu: 0.22, gpu: 0.36 }, ramGb: 32, ssdGb: 1000, minCores: 8, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
    case 'ai':
      return { gpu: true, share: { ...gaming, gpu: 0.45, cpu: 0.15, ram: 0.1 }, ramGb: 32, ssdGb: 1000, minVram: 16 };
    case 'gaming':
    default:
      return { gpu: true, share: gaming, ramGb: r.budget >= 2_500_000 ? 32 : 16, ssdGb: r.budget >= 3_000_000 ? 2000 : 1000, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
  }
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const okWith = (build: Build, slot: SlotKey, c: Cand) => {
  const s = candidateStatus(build, slot, toPart(c), SLOT[slot].multi);
  return s.status === 'COMPATIBLE' || s.status === 'WARNING' ? s : null;
};

/** Highest-priced "model class" whose cheapest offer fits `cap`; inside it the cheapest product. Group key = model (chip / CPU name). */
function bestUnder<T extends Cand>(list: T[], cap: number, key: (c: T) => string): T | undefined {
  const cheapestPerModel = new Map<string, T>();
  for (const c of list) {
    const k = key(c);
    const cur = cheapestPerModel.get(k);
    if (!cur || c.p < cur.p) cheapestPerModel.set(k, c);
  }
  return [...cheapestPerModel.values()].filter((c) => c.p <= cap).sort((a, b) => b.p - a.p)[0];
}
const cheapest = <T extends Cand>(list: T[]) => [...list].sort((a, b) => a.p - b.p)[0];

const cpuModel = (c: Cand) =>
  c.n
    .toLowerCase()
    .replace(/\b(box|tray|oem|mpk|wof|bez chladiče|s chladičem)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function recommend(req: Request, pool: Cand[]): Result {
  const prof = profileFor(req);
  const owned = new Set(req.owned ?? []);
  const by = (cat: CategoryKey) => pool.filter((c) => c.cat === cat && c.p > 0);
  const notes: string[] = [];
  const result = (picks: Pick[], ok: boolean, reason?: string): Result => ({ ok, picks, total: picks.reduce((a, x) => a + x.cand.p, 0), reason, notes });
  const ffAllowed = req.size === 'itx' ? ['ITX'] : req.size === 'compact' ? ['ITX', 'mATX'] : ['ITX', 'mATX', 'ATX'];
  const ownedCount = [...owned].length;
  if (ownedCount) notes.push(`Díly, které už máte (${[...owned].map((s) => SLOT[s].name.toLowerCase()).join(', ')}), do sestavy ani ceny nepočítáme a jejich kompatibilitu neověřujeme.`);

  // The GPU share is lowered step by step until the whole build fits the budget.
  for (let squeeze = 0; squeeze < 8; squeeze++) {
    const factor = 1 - squeeze * 0.1;
    const share = (slot: SlotKey) => (prof.share[slot] ?? 0) * req.budget * (slot === 'gpu' ? factor : 1 + (squeeze * 0.02));
    const picks: Pick[] = [];
    const build: Build = {};
    const put = (slot: SlotKey, c: Cand, why: string) => {
      picks.push({ slot, cand: c, why });
      (build[slot] ??= []).push(toPart(c));
    };

    // CPU
    if (!owned.has('cpu')) {
      let cpus = by('cpu').filter((c) => c.sp.socket && (!req.cpuBrand || (c.b ?? c.n).toLowerCase().includes(req.cpuBrand)));
      if (!prof.gpu) cpus = cpus.filter((c) => c.sp.igpu === true);
      if (prof.minCores) cpus = cpus.filter((c) => (c.sp.cores ?? 0) >= prof.minCores!);
      if (prof.maxTdp) cpus = cpus.filter((c) => (c.sp.tdpW ?? 999) <= prof.maxTdp!);
      const cpu = bestUnder(cpus, share('cpu'), cpuModel) ?? cheapest(cpus);
      if (!cpu) return result(picks, false, 'V katalogu není procesor, který by splnil požadavky.');
      put('cpu', cpu, `Nejvyšší model procesoru, jehož cena se vejde do části rozpočtu pro procesor (${czk(share('cpu'))})${prof.minCores ? `, s alespoň ${prof.minCores} jádry` : ''}${!prof.gpu ? ' a s integrovanou grafikou, takže nepotřebujete grafickou kartu' : ''}.`);
    }

    // GPU
    if (prof.gpu && !owned.has('gpu')) {
      let gpus = by('gpu').filter((c) => c.sp.gpuChip && c.sp.vramGb && !/\b(pro|quadro|ada|a\d{3,4})\b/i.test(c.sp.gpuChip ?? ''));
      if (req.gpuVendor) gpus = gpus.filter((c) => (c.sp.gpuVendor ?? '').toLowerCase().includes(req.gpuVendor!));
      if (prof.minVram) gpus = gpus.filter((c) => (c.sp.vramGb ?? 0) >= prof.minVram!);
      const gpu = bestUnder(gpus, share('gpu'), (c) => `${c.sp.gpuChip} ${c.sp.vramGb}`);
      if (!gpu) {
        if (squeeze === 7) return result(picks, false, `Za tento rozpočet v katalogu není grafická karta s alespoň ${prof.minVram ?? 8} GB paměti.`);
        continue;
      }
      put('gpu', gpu, `Nejvyšší model čipu (${gpu.sp.gpuChip}, ${gpu.sp.vramGb} GB), jehož nejlevnější karta se vejde do části rozpočtu pro grafiku (${czk(share('gpu'))}). Z karet s tímto čipem bereme nejlevnější.${prof.minVram ? ` Pro zvolené použití chceme alespoň ${prof.minVram} GB grafické paměti.` : ''}`);
    }

    // Motherboard
    if (!owned.has('motherboard')) {
      const mbs = by('motherboard')
        .filter((c) => c.sp.formFactor && ffAllowed.includes(c.sp.formFactor) && (!req.wifi || c.sp.wifi === true))
        .filter((c) => okWith(build, 'motherboard', c)?.status === 'COMPATIBLE')
        .filter((c) => !req.upgrade || (c.sp.memorySlots ?? 0) >= 4 || req.size === 'itx');
      const mb = cheapest(mbs);
      if (!mb) return result(picks, false, 'Nenašli jsme základní desku, u které by kontrola s vybraným procesorem prošla bez výhrad.');
      put('motherboard', mb, `Nejlevnější deska, u které kontrola s procesorem prošla bez výhrad (patice ${mb.sp.socket}, ${mb.sp.memoryType})${req.wifi ? ', s Wi-Fi' : ''}${req.upgrade ? ', se 4 paměťovými sloty pro pozdější rozšíření' : ''}.`);
    }

    // RAM: a 2-module kit with the target capacity (or the nearest larger).
    if (!owned.has('ram')) {
      const rams = by('ram')
        .filter((c) => c.sp.ramFormat === 'DIMM' && c.sp.ramModules === 2 && (c.sp.ramTotalGb ?? 0) >= prof.ramGb)
        .filter((c) => okWith(build, 'ram', c)?.status === 'COMPATIBLE');
      const minCap = Math.min(...rams.map((c) => c.sp.ramTotalGb ?? Infinity));
      const ram = cheapest(rams.filter((c) => c.sp.ramTotalGb === minCap));
      if (!ram) return result(picks, false, `Nenašli jsme kompatibilní sadu pamětí ${prof.ramGb} GB (2 moduly).`);
      put('ram', ram, `Nejlevnější sada 2 × ${ram.sp.ramModuleGb} GB ${ram.sp.memoryType}, kterou deska i procesor podporují. Dva moduly využijí dvoukanálový režim.`);
    }

    // SSD
    if (!owned.has('ssd')) {
      const ssds = by('ssd').filter((c) => /^M\.2/.test(c.sp.storageFormat ?? '') && /NVMe/.test(c.sp.storageInterface ?? '') && (c.sp.capacityGb ?? 0) >= prof.ssdGb * 0.95);
      const minCap = Math.min(...ssds.map((c) => c.sp.capacityGb ?? Infinity));
      const ssd = cheapest(ssds.filter((c) => c.sp.capacityGb === minCap));
      if (!ssd) return result(picks, false, 'Nenašli jsme vhodný SSD disk M.2 NVMe.');
      put('ssd', ssd, `Nejlevnější disk M.2 NVMe s kapacitou alespoň ${prof.ssdGb >= 1000 ? `${prof.ssdGb / 1000} TB` : `${prof.ssdGb} GB`}.`);
    }
    if (prof.hdd && !owned.has('hdd')) {
      const hdd = cheapest(by('hdd').filter((c) => /3\.5/.test(c.sp.storageFormat ?? '') && (c.sp.capacityGb ?? 0) >= 4000));
      if (hdd) put('hdd', hdd, 'Nejlevnější 3,5" disk s kapacitou alespoň 4 TB pro data.');
    }

    // Cooler: only when the CPU has none in the box, or when a quiet build is requested.
    const cpuPart = build.cpu?.[0];
    if (cpuPart && !owned.has('cooler') && (cpuPart.specs.coolerIncluded !== true || req.quiet)) {
      const need = (cpuPart.specs.tdpW ?? 65) * (req.quiet ? 1.5 : 1);
      const coolers = by('cooler').filter((c) => (c.sp.coolerTdpW ?? 0) >= need && okWith(build, 'cooler', c)?.status === 'COMPATIBLE' && (req.size !== 'itx' || (c.sp.coolerHeightMm ?? 999) <= 70));
      const cooler = cheapest(coolers);
      if (cooler) put('cooler', cooler, `Nejlevnější vzduchový chladič s podporou patice ${cpuPart.specs.socket} a chladicím výkonem alespoň ${Math.round(need)} W${req.quiet ? ' (s rezervou 50 % pro tichý provoz)' : ''}.`);
      else if (cpuPart.specs.coolerIncluded !== true) notes.push('Nenašli jsme vhodný chladič; procesor se dodává bez něj.');
    }

    // Case
    if (!owned.has('case')) {
      const cases = by('case').filter((c) => okWith(build, 'case', c)?.status === 'COMPATIBLE' && (req.size === 'any' || !req.size || /mini|desktop/i.test(c.sp.caseSize ?? '') || (c.sp.caseFormFactors ?? []).every((f) => f !== 'ATX')));
      const pc = cheapest(cases);
      if (!pc) return result(picks, false, 'Nenašli jsme skříň, do které by se podle parametrů vešla deska, grafika a chladič.');
      put('case', pc, `Nejlevnější skříň, do které se podle parametrů výrobce vejde deska ${build.motherboard?.[0]?.specs.formFactor ?? ''}${build.gpu?.[0] ? `, grafická karta (${build.gpu[0].specs.gpuLengthMm} mm)` : ''}${build.cooler?.[0]?.specs.coolerHeightMm ? ` a chladič (${build.cooler[0].specs.coolerHeightMm} mm)` : ''}.`);
    }

    // PSU
    if (!owned.has('psu')) {
      const est = estimatePower(build);
      const needW = est.recommendedPsuW ?? (build.gpu?.[0]?.specs.gpuRecommendedPsuW ?? 450);
      const psus = by('psu').filter((c) => (c.sp.psuW ?? 0) >= needW && okWith(build, 'psu', c)?.status === 'COMPATIBLE' && (req.size === 'itx' ? true : !/^SFX/.test(c.sp.psuFormat ?? '')));
      const gold = psus.filter((c) => /gold|platinum|titanium/i.test(c.sp.psuEfficiency ?? ''));
      const psu = cheapest(gold.length && req.budget >= 2_000_000 ? gold : psus);
      if (!psu) return result(picks, false, `Nenašli jsme kompatibilní zdroj s výkonem alespoň ${needW} W.`);
      put('psu', psu, `Nejlevnější ${/gold|platinum|titanium/i.test(psu.sp.psuEfficiency ?? '') ? 'zdroj s certifikací Gold nebo lepší' : 'zdroj'} s výkonem alespoň ${needW} W (odhad spotřeby + 35 % rezerva${build.gpu?.[0]?.specs.gpuRecommendedPsuW ? `, doporučení výrobce karty ${build.gpu[0].specs.gpuRecommendedPsuW} W` : ''}) a s potřebnými konektory.`);
    }

    const total = picks.reduce((a, x) => a + x.cand.p, 0);
    if (total > req.budget && prof.gpu && squeeze < 7) continue;
    if (total > req.budget) return result(picks, false, `Nejlevnější funkční kombinace stojí ${czk(total)}, což je víc než rozpočet ${czk(req.budget)}.`);
    const report = checkBuild(build);
    if (!ownedCount && (report.counts.INCOMPATIBLE || report.counts.UNKNOWN)) return result(picks, false, 'Kontrola celé sestavy našla konflikt nebo chybějící údaj.');
    if (report.counts.WARNING) notes.push(...report.results.filter((x) => x.status === 'WARNING').map((x) => `${x.title}: ${x.message}`));
    return result(picks, true);
  }
  return { ok: false, picks: [], total: 0, reason: 'Sestavu se nepodařilo složit.', notes };
}
