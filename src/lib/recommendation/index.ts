// Rule-based build recommender ("Navrhni mi počítač" + the recommended builds). No AI and no performance numbers:
// we have no legally usable benchmark data, so a part's class within its budget share is chosen by a transparent price rule
// (the highest model whose cheapest offer fits the share), and every choice comes with a Czech explanation.
import type { CategoryKey, SlotKey } from '@/lib/catalog/categories';
import { SLOT } from '@/lib/catalog/categories';
import { candidateStatus, checkBuild, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import type { Specs } from '@/types/catalog';
import { FPS, type FpsData } from '@/lib/games/fps';
import { ranking } from '@/lib/games/value';
import { chipName } from '@/lib/catalog/gpuChip';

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

/** Key of a CPU×GPU pair for Request.avoid. */
export const pairKey = (cpu: string | undefined, gpu: string | undefined) => `${cpu ?? '-'}|${gpu ?? '-'}`;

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
  /** CPU×GPU pairs to skip ("cpuId|gpuId", gpu "-" when none): "Poskládat znovu" asks for a different proposal. */
  avoid?: string[];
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
  /** When nothing fits: price of the cheapest complete compatible build found (haléře). */
  cheapestTotal?: number;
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
      return { gpu: true, share: gaming, ramGb: r.budget >= 5_000_000 ? 32 : 16, ssdGb: r.budget >= 5_500_000 ? 2000 : 1000, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
  }
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const okWith = (build: Build, slot: SlotKey, c: Cand) => {
  const s = candidateStatus(build, slot, toPart(c), SLOT[slot].multi);
  return s.status === 'COMPATIBLE' || s.status === 'WARNING' ? s : null;
};

const cheapest = <T extends Cand>(list: T[]) => [...list].sort((a, b) => a.p - b.p)[0];

const cpuModel = (c: Cand) =>
  c.n
    .toLowerCase()
    .replace(/\b(box|tray|oem|mpk|wof|bez chladiče|s chladičem)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

interface Ctx {
  req: Request;
  prof: Profile;
  owned: Set<SlotKey>;
  by: (cat: CategoryKey) => Cand[];
  ffAllowed: string[];
}

/** Completes a build around a fixed CPU (+ GPU): cheapest parts that pass compatibility without reservations. */
function complete(ctx: Ctx, cpu: Cand | null, gpu: Cand | null): { picks: Pick[]; build: Build } | { reason: string } {
  const { req, prof, owned, by, ffAllowed } = ctx;
  const picks: Pick[] = [];
  const build: Build = {};
  const put = (slot: SlotKey, c: Cand, why: string) => {
    picks.push({ slot, cand: c, why });
    (build[slot] ??= []).push(toPart(c));
  };
  if (cpu) put('cpu', cpu, '');
  if (gpu) put('gpu', gpu, '');

  // Board and memory are chosen together: a cheap DDR5 board is no bargain when DDR5 kits cost several times more than DDR4.
  const ramFor = (b: Build) =>
    by('ram')
      .filter((c) => c.sp.ramFormat === 'DIMM' && c.sp.ramModules === 2 && (c.sp.ramTotalGb ?? 0) >= prof.ramGb)
      .filter((c) => okWith(b, 'ram', c)?.status === 'COMPATIBLE');
  const pickRam = (list: Cand[]) => {
    const minCap = Math.min(...list.map((c) => c.sp.ramTotalGb ?? Infinity));
    return cheapest(list.filter((c) => c.sp.ramTotalGb === minCap));
  };
  if (!owned.has('motherboard')) {
    const mbs = by('motherboard')
      .filter((c) => c.sp.formFactor && ffAllowed.includes(c.sp.formFactor) && (!req.wifi || c.sp.wifi === true))
      .filter((c) => !req.upgrade || (c.sp.memorySlots ?? 0) >= 4 || req.size === 'itx')
      .filter((c) => okWith(build, 'motherboard', c)?.status === 'COMPATIBLE');
    let bestPair: { mb: Cand; ram: Cand | null; cost: number } | null = null;
    for (const type of new Set(mbs.map((m) => m.sp.memoryType))) {
      const mb = cheapest(mbs.filter((m) => m.sp.memoryType === type));
      if (!mb) continue;
      const ram = owned.has('ram') ? null : (pickRam(ramFor({ ...build, motherboard: [toPart(mb)] })) ?? null);
      if (!owned.has('ram') && !ram) continue;
      const cost = mb.p + (ram?.p ?? 0);
      if (!bestPair || cost < bestPair.cost) bestPair = { mb, ram, cost };
    }
    if (!bestPair) return { reason: 'Nenašli jsme základní desku a paměti, u kterých by kontrola s procesorem prošla bez výhrad.' };
    put('motherboard', bestPair.mb, `Nejlevnější deska, u které kontrola s procesorem prošla bez výhrad (patice ${bestPair.mb.sp.socket}, ${bestPair.mb.sp.memoryType}); typ paměti jsme volili podle toho, co vyjde levněji i s pamětí${req.wifi ? ', s Wi-Fi' : ''}${req.upgrade ? ', se 4 paměťovými sloty pro pozdější rozšíření' : ''}.`);
    if (bestPair.ram) put('ram', bestPair.ram, `Nejlevnější sada 2 × ${bestPair.ram.sp.ramModuleGb} GB ${bestPair.ram.sp.memoryType}, kterou deska i procesor podporují. Dva moduly využijí dvoukanálový režim.`);
  } else if (!owned.has('ram')) {
    const ram = pickRam(ramFor(build));
    if (!ram) return { reason: `Nenašli jsme kompatibilní sadu pamětí ${prof.ramGb} GB (2 moduly).` };
    put('ram', ram, `Nejlevnější sada 2 × ${ram.sp.ramModuleGb} GB ${ram.sp.memoryType}, kterou deska i procesor podporují. Dva moduly využijí dvoukanálový režim.`);
  }
  if (!owned.has('ssd')) {
    const ssds = by('ssd').filter((c) => /^M\.2/.test(c.sp.storageFormat ?? '') && /NVMe/.test(c.sp.storageInterface ?? '') && (c.sp.capacityGb ?? 0) >= prof.ssdGb * 0.95);
    const minCap = Math.min(...ssds.map((c) => c.sp.capacityGb ?? Infinity));
    const ssd = cheapest(ssds.filter((c) => c.sp.capacityGb === minCap));
    if (!ssd) return { reason: 'Nenašli jsme vhodný SSD disk M.2 NVMe.' };
    put('ssd', ssd, `Nejlevnější disk M.2 NVMe s kapacitou alespoň ${prof.ssdGb >= 1000 ? `${prof.ssdGb / 1000} TB` : `${prof.ssdGb} GB`}.`);
  }
  if (prof.hdd && !owned.has('hdd')) {
    const hdd = cheapest(by('hdd').filter((c) => /3\.5/.test(c.sp.storageFormat ?? '') && (c.sp.capacityGb ?? 0) >= 4000));
    if (hdd) put('hdd', hdd, 'Nejlevnější 3,5" disk s kapacitou alespoň 4 TB pro data.');
  }
  const cpuPart = build.cpu?.[0];
  if (cpuPart && !owned.has('cooler') && (cpuPart.specs.coolerIncluded !== true || req.quiet)) {
    const need = (cpuPart.specs.tdpW ?? 65) * (req.quiet ? 1.5 : 1);
    const coolers = by('cooler').filter((c) => (c.sp.coolerTdpW ?? 0) >= need && okWith(build, 'cooler', c)?.status === 'COMPATIBLE' && (req.size !== 'itx' || (c.sp.coolerHeightMm ?? 999) <= 70));
    const cooler = cheapest(coolers);
    if (cooler) put('cooler', cooler, `Nejlevnější vzduchový chladič s podporou patice ${cpuPart.specs.socket} a chladicím výkonem alespoň ${Math.round(need)} W${req.quiet ? ' (s rezervou 50 % pro tichý provoz)' : ''}.`);
    else if (cpuPart.specs.coolerIncluded !== true) return { reason: 'Nenašli jsme chladič, který by se k procesoru a skříni hodil.' };
  }
  if (!owned.has('case')) {
    const cases = by('case').filter((c) => okWith(build, 'case', c)?.status === 'COMPATIBLE' && (req.size === 'any' || !req.size || (c.sp.caseFormFactors ?? []).every((f) => f !== 'ATX' && f !== 'E-ATX')));
    const pc = cheapest(cases);
    if (!pc) return { reason: 'Nenašli jsme skříň, do které by se podle parametrů vešla deska, grafika a chladič.' };
    put('case', pc, `Nejlevnější skříň, do které se podle parametrů výrobce vejde deska${build.gpu?.[0] ? `, grafická karta (${build.gpu[0].specs.gpuLengthMm} mm)` : ''}${build.cooler?.[0]?.specs.coolerHeightMm ? ` a chladič (${build.cooler[0].specs.coolerHeightMm} mm)` : ''}.`);
  }
  if (!owned.has('psu')) {
    const est = estimatePower(build);
    const needW = est.recommendedPsuW ?? build.gpu?.[0]?.specs.gpuRecommendedPsuW ?? 450;
    const psus = by('psu').filter((c) => (c.sp.psuW ?? 0) >= needW && okWith(build, 'psu', c)?.status === 'COMPATIBLE' && (req.size === 'itx' || !/^SFX/.test(c.sp.psuFormat ?? '')));
    const gold = psus.filter((c) => /gold|platinum|titanium/i.test(c.sp.psuEfficiency ?? ''));
    const psu = cheapest(gold.length && req.budget >= 2_500_000 ? gold : psus);
    if (!psu) return { reason: `Nenašli jsme kompatibilní zdroj s výkonem alespoň ${needW} W.` };
    put('psu', psu, `Nejlevnější ${/gold|platinum|titanium/i.test(psu.sp.psuEfficiency ?? '') ? 'zdroj s certifikací Gold nebo lepší' : 'zdroj'} s výkonem alespoň ${needW} W (odhad spotřeby + 35 % rezerva${build.gpu?.[0]?.specs.gpuRecommendedPsuW ? `, doporučení výrobce karty ${build.gpu[0].specs.gpuRecommendedPsuW} W` : ''}) a s potřebnými konektory.`);
  }
  return { picks, build };
}

const RES_IDX: Record<Resolution, number> = { fhd: 0, qhd: 1, '4k': 2 };

/**
 * Graphics cards that are not worth considering: another card from the SAME published test is cheaper AND has at least the same
 * measured average FPS at the target resolution. Only measured values are compared (never estimated); a card without
 * a measurement is never dropped. Key = "chip|vramGb" of the model as in `models()`.
 */
export function dominatedGpus(list: Cand[], res: Resolution, d: FpsData = FPS): Set<string> {
  const out = new Set<string>();
  const idx = RES_IDX[res];
  const price = new Map<string, number>();
  for (const c of list) {
    const k = `${c.sp.gpuChip}|${c.sp.vramGb}`;
    price.set(k, Math.min(price.get(k) ?? Infinity, c.p));
  }
  for (const t of d.tests) {
    const r = ranking(t.id, idx, () => null, d);
    if (!r) continue;
    const meas = r.rows.flatMap((row) => {
      const key = [...price.keys()].find((k) => chipName(k.split('|')[0]) === row.gpu.chip && Number(k.split('|')[1]) === row.gpu.vramGb);
      return key ? [{ key, avg: row.avg, p: price.get(key)! }] : [];
    });
    for (const x of meas) if (meas.some((y) => y.key !== x.key && y.p <= x.p && y.avg >= x.avg && (y.p < x.p || y.avg > x.avg))) out.add(x.key);
  }
  return out;
}

/** Cheapest product per model, most expensive models first. */
function models<T extends Cand>(list: T[], key: (c: T) => string): T[] {
  const m = new Map<string, T>();
  for (const c of list) {
    const k = key(c);
    const cur = m.get(k);
    if (!cur || c.p < cur.p) m.set(k, c);
  }
  return [...m.values()].sort((a, b) => b.p - a.p);
}

export function recommend(req: Request, pool: Cand[]): Result {
  const prof = profileFor(req);
  const owned = new Set(req.owned ?? []);
  const byCache = new Map<CategoryKey, Cand[]>();
  const by = (cat: CategoryKey) => byCache.get(cat) ?? byCache.set(cat, pool.filter((c) => c.cat === cat && c.p > 0)).get(cat)!;
  const notes: string[] = [];
  const ffAllowed = req.size === 'itx' ? ['ITX'] : req.size === 'compact' ? ['ITX', 'mATX'] : ['ITX', 'mATX', 'ATX'];
  const ctx: Ctx = { req, prof, owned, by, ffAllowed };
  if (owned.size) notes.push(`Díly, které už máš (${[...owned].map((s) => SLOT[s].name.toLowerCase()).join(', ')}), do sestavy ani ceny nepočítáme a jejich kompatibilitu neověřujeme.`);

  // Candidate processors and graphics cards (one product per model, cheapest offer).
  let cpus: Array<Cand | null> = [null];
  if (!owned.has('cpu')) {
    let list = by('cpu').filter((c) => c.sp.socket && (!req.cpuBrand || (c.b ?? c.n).toLowerCase().includes(req.cpuBrand)));
    if (!prof.gpu) list = list.filter((c) => c.sp.igpu === true);
    if (prof.minCores) list = list.filter((c) => (c.sp.cores ?? 0) >= prof.minCores!);
    if (prof.maxTdp) list = list.filter((c) => (c.sp.tdpW ?? 999) <= prof.maxTdp!);
    const all = models(list, cpuModel).filter((c) => c.p <= req.budget * 0.5);
    cpus = [...all.slice(0, 10), ...all.slice(-4)].filter((c, i, a) => a.indexOf(c) === i);
    if (!cpus.length) return { ok: false, picks: [], total: 0, reason: 'V katalogu není procesor, který by splnil požadavky.', notes };
  }
  let gpus: Array<Cand | null> = [null];
  if (prof.gpu && !owned.has('gpu')) {
    let list = by('gpu').filter((c) => c.sp.gpuChip && c.sp.vramGb && !/\b(pro|quadro|ada|a\d{3,4})\b/i.test(c.sp.gpuChip ?? ''));
    if (req.gpuVendor) list = list.filter((c) => (c.sp.gpuVendor ?? '').toLowerCase().includes(req.gpuVendor!));
    if (prof.minVram) list = list.filter((c) => (c.sp.vramGb ?? 0) >= prof.minVram!);
    // measured value: drop a card when a cheaper one of the same test is at least as fast at the target resolution
    const dom = dominatedGpus(list, req.resolution ?? 'fhd');
    if (dom.size) notes.push(`Grafické karty, které jsou při stejném nebo nižším naměřeném výkonu (${FPS.tests[0]?.source ?? 'test'}, ${(req.resolution ?? 'fhd') === 'fhd' ? '1080p' : (req.resolution ?? 'fhd') === 'qhd' ? '1440p' : '4K'}) dražší než jiná karta, jsme nenavrhli. Pro karty bez měření výkon odhadujeme jen podle ceny.`);
    const all = models(list, (c) => `${c.sp.gpuChip} ${c.sp.vramGb}`).filter((c) => c.p <= req.budget * 0.65 && !dom.has(`${c.sp.gpuChip}|${c.sp.vramGb}`));
    gpus = [...all.slice(0, 10), ...all.slice(-3)].filter((c, i, a) => a.indexOf(c) === i);
    if (!gpus.length) return { ok: false, picks: [], total: 0, reason: `Za tento rozpočet v katalogu není grafická karta s alespoň ${prof.minVram ?? 8} GB paměti.`, notes };
  }

  // Search CPU × GPU pairs; keep the valid build within budget that spends the most on the parts that matter for the purpose.
  const wGpu = prof.gpu ? 1 : 0;
  // Gaming: the graphics card matters most, the processor is a secondary criterion. Creative work: both count.
  const wCpu = prof.gpu ? (req.purpose === 'video' || req.purpose === '3d' || req.purpose === 'streaming' ? 0.9 : 0.15) : 1;
  const minCpuShare = req.purpose === 'video' || req.purpose === '3d' ? 0.45 : req.purpose === 'streaming' ? 0.4 : 0.3;
  let best: { picks: Pick[]; build: Build; total: number; score: number } | null = null;
  let cheapestTotal = Infinity;
  let lastReason = '';
  for (const cpu of cpus) {
    for (const gpu of gpus) {
      const head = (cpu?.p ?? 0) + (gpu?.p ?? 0);
      if (head >= req.budget) continue;
      if (req.avoid?.includes(pairKey(cpu?.id, gpu?.id))) continue;
      // Balance rule (price-based, no benchmarks): the processor must cost at least a set share of the graphics card,
      // so a high-end card is never paired with the cheapest processor.
      if (cpu && gpu && (cpu.p < gpu.p * minCpuShare || (req.purpose === 'gaming' && cpu.p > gpu.p))) continue;
      const r = complete(ctx, cpu, gpu);
      if ('reason' in r) {
        lastReason = r.reason;
        continue;
      }
      const total = r.picks.reduce((a, x) => a + x.cand.p, 0);
      cheapestTotal = Math.min(cheapestTotal, total);
      if (total > req.budget) continue;
      const report = checkBuild(r.build);
      if (!owned.size && (report.counts.INCOMPATIBLE || report.counts.UNKNOWN)) continue;
      // Office, study and home server: the cheapest build that meets the requirements — spending more buys nothing measurable.
      const frugal = req.purpose === 'office' || req.purpose === 'study' || req.purpose === 'server';
      const score = frugal ? -total : (gpu?.p ?? 0) * wGpu + (cpu?.p ?? 0) * wCpu;
      if (!best || score > best.score || (score === best.score && total < best.total)) best = { ...r, total, score };
    }
  }
  if (!best) {
    const reason = Number.isFinite(cheapestTotal) && cheapestTotal > req.budget ? `Nejlevnější funkční kombinace stojí ${czk(cheapestTotal)}, což je víc než rozpočet ${czk(req.budget)}.` : lastReason || 'Sestavu se nepodařilo složit.';
    return { ok: false, picks: [], total: 0, reason, notes, ...(Number.isFinite(cheapestTotal) ? { cheapestTotal } : {}) };
  }
  for (const p of best.picks) {
    if (p.slot === 'cpu' && (req.purpose === 'office' || req.purpose === 'study' || req.purpose === 'server'))
      p.why = `Nejlevnější procesor${!prof.gpu ? ' s integrovanou grafikou' : ''}, se kterým celá sestava prošla kontrolou kompatibility. Pro ${PURPOSES[req.purpose].toLowerCase()} vyšší výkon nepotřebuješ — ušetřené peníze zůstanou ti.`;
    else if (p.slot === 'cpu')
      p.why = `Z procesorů${prof.minCores ? ` s alespoň ${prof.minCores} jádry` : ''}${!prof.gpu ? ' s integrovanou grafikou' : ''} jsme vybrali ten, se kterým se celá kompatibilní sestava vešla do rozpočtu a zbylo co nejvíc na ${prof.gpu ? 'grafiku a procesor' : 'procesor'}. Výkon odhadujeme jen podle ceny modelu, ne podle testů; procesor má stát alespoň ${Math.round(minCpuShare * 100)} % ceny grafické karty, aby sestava byla vyvážená.`;
    if (p.slot === 'gpu')
      p.why = `Nejdražší model čipu (${p.cand.sp.gpuChip}, ${p.cand.sp.vramGb} GB), se kterým se celá kompatibilní sestava vešla do rozpočtu; z karet s tímto čipem bereme nejlevnější.${prof.minVram ? ` Pro zvolené použití chceme alespoň ${prof.minVram} GB grafické paměti.` : ''}`;
  }
  const report = checkBuild(best.build);
  if (report.counts.WARNING) notes.push(...report.results.filter((x) => x.status === 'WARNING').map((x) => `${x.title}: ${x.message}`));
  return { ok: true, picks: best.picks, total: best.total, notes };
}
