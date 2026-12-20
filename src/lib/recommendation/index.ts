// Shared deterministic search over eligible complete builds. Prices are in haléře.
import type { CategoryKey, SlotKey } from '@/lib/catalog/categories';
import { SLOT } from '@/lib/catalog/categories';
import { candidateStatus, checkBuild, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import type { Specs } from '@/types/catalog';
import { FPS, type FpsData } from '@/lib/games/fps';
import { ranking } from '@/lib/games/value';
import { measurement } from './targets';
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
  game?: string;
  minFps?: number;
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
  switch (r.purpose) {
    case 'office':
    case 'study':
      return { gpu: false, ramGb: 16, ssdGb: 500 };
    case 'server':
      return { gpu: false, ramGb: 16, ssdGb: 500, hdd: true, maxTdp: 65 };
    case 'dev':
      return { gpu: false, ramGb: 32, ssdGb: 1000, minCores: 8 };
    case 'video':
    case '3d':
      return { gpu: true, ramGb: 32, ssdGb: 2000, minCores: 8, minVram: 12 };
    case 'streaming':
      return { gpu: true, ramGb: 32, ssdGb: 1000, minCores: 8, minVram: VRAM_BY_RES[r.resolution ?? 'fhd'] };
    case 'ai':
      return { gpu: true, ramGb: 32, ssdGb: 1000, minVram: 16 };
    case 'gaming':
    default:
      return {
        gpu: true,
        ramGb: r.budget >= 5_000_000 || ['kingdom-come-deliverance-2','indiana-jones-great-circle','doom-the-dark-ages'].includes(r.game ?? '') ? 32 : 16,
        minCores: r.game === 'doom-the-dark-ages' ? 8 : undefined,
        ssdGb: r.budget >= 5_500_000 ? 2000 : 1000,
        minVram: VRAM_BY_RES[r.resolution ?? 'fhd'],
      };
  }
}

const toPart = (c: Cand): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 });
const RES_IDX: Record<Resolution, number> = { fhd: 0, qhd: 1, '4k': 2 };

/**
 * Graphics cards that are not worth considering: another card from the SAME published test is cheaper AND has at least the same
 * measured average FPS at the target resolution. Only measured values are compared (never estimated); a card without
 * a measurement is never dropped. Key = "chip|vramGb" of the model.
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
    for (const x of meas)
      if (meas.some((y) => y.key !== x.key && y.p <= x.p && y.avg >= x.avg && (y.p < x.p || y.avg > x.avg))) out.add(x.key);
  }
  return out;
}

type Component = Cand | null;
const price = (c: Component) => c?.p ?? 0;
const byPrice = (a: Cand, b: Cand) => a.p - b.p || a.id.localeCompare(b.id);
const asBuild = (...parts: Component[]): Build => {
  const build: Build = {};
  for (const c of parts) if (c) build[c.cat as SlotKey] = [toPart(c)];
  return build;
};
const fits = (b: Build, c: Cand) => candidateStatus(b, c.cat as SlotKey, toPart(c)).status === 'COMPATIBLE';
type Platform = { mb: Component; ram: Component; cost: number };
type Choice = { parts: Component[]; total: number; score: number[] };
function better(a: number[], b: number[]) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i]! > b[i]!;
  return false;
}

export function recommend(req: Request, pool: Cand[]): Result {
  const prof = profileFor(req);
  const owned = new Set(req.owned);
  const notes: string[] = [];
  if (owned.size) notes.push(`Vlastní díly (${[...owned].map((s) => SLOT[s].name).join(', ')}) nejsou v ceně ani v kontrole.`);
  const fail = (reason: string): Result => ({ ok: false, picks: [], total: 0, reason, notes });
  if (!Number.isFinite(req.budget) || req.budget <= 0) return fail('Zadej kladný rozpočet.');
  const by = (cat: CategoryKey) => pool.filter((c) => c.cat === cat && Number.isSafeInteger(c.p) && c.p > 0).sort(byPrice);
  const gaming = req.purpose === 'gaming' || req.purpose === 'streaming';
  const targeted = !!(req.minFps || req.game);
  if (targeted && (!gaming || owned.has('gpu'))) return fail('Pro výběr podle FPS potřebujeme herní sestavu s grafikou.');
  const cheap = ['office', 'study', 'server'].includes(req.purpose);
  const cpus: Component[] = owned.has('cpu')
    ? [null]
    : by('cpu').filter(
        (c) =>
          c.sp.socket &&
          c.sp.tdpW &&
          (prof.gpu || c.sp.igpu === true) &&
          (!req.cpuBrand || (c.b ?? c.n).toLowerCase().includes(req.cpuBrand)) &&
          (c.sp.cores ?? 0) >= (prof.minCores ?? (gaming ? 4 : 0)) &&
          (!prof.maxTdp || c.sp.tdpW <= prof.maxTdp),
      );
  if (!cpus.length) return fail('Nenašli jsme procesor s potřebnými parametry. Zkus změnit značku nebo účel.');
  const metrics = new Map<string, ReturnType<typeof measurement>>();
  // A board partner's more expensive version can still be shorter and fit a different case.
  // Skip it only when the cheaper card is electrically identical and no longer.
  const shortest = new Map<string, number>();
  const gpus: Component[] =
    !prof.gpu || owned.has('gpu')
      ? [null]
      : by('gpu').filter((c) => {
          const s = c.sp;
          if (
            !s.gpuChip ||
            !s.vramGb ||
            /\b(pro|quadro|ada|a\d{3,4})\b/i.test(s.gpuChip) ||
            (req.gpuVendor && !s.gpuVendor?.toLowerCase().includes(req.gpuVendor)) ||
            s.vramGb < (prof.minVram ?? 0) ||
            !s.boardPowerW
          )
            return false;
          if (!owned.has('psu') && (!s.gpuPower || !s.gpuRecommendedPsuW)) return false;
          if (!owned.has('case') && !s.gpuLengthMm) return false;
          if (!req.avoid?.length) {
            const key = [s.gpuChip, s.vramGb, s.gpuPower, s.gpuRecommendedPsuW, s.boardPowerW].join('|');
            const length = s.gpuLengthMm ?? Infinity;
            if (shortest.has(key) && shortest.get(key)! <= length) return false;
            shortest.set(key, length);
          }
          const metric = gaming ? measurement(s, req) : null;
          metrics.set(c.id, metric);
          return !targeted || (!!metric && metric.value >= (req.minFps ?? 0));
        });
  if (!gpus.length)
    return fail(
      targeted
        ? 'Pro tuto kombinaci hry, rozlišení a cíle nemáme vyhovující měření u dostupných grafik. Zkus snížit FPS nebo změnit rozlišení.'
        : 'Chybí vhodná grafika s potřebnou pamětí a známým příkonem. Zkus změnit značku nebo rozlišení.',
    );

  const ssd = owned.has('ssd')
    ? null
    : (by('ssd').find(
        (c) => /^M\.2/.test(c.sp.storageFormat ?? '') && /NVMe/i.test(c.sp.storageInterface ?? '') && (c.sp.capacityGb ?? 0) >= prof.ssdGb,
      ) ?? null);
  if (!ssd && !owned.has('ssd')) return fail(`Chybí M.2 NVMe SSD s kapacitou alespoň ${prof.ssdGb} GB.`);
  const hdd =
    prof.hdd && !owned.has('hdd')
      ? (by('hdd').find(
          (c) => /3\.5/.test(c.sp.storageFormat ?? '') && /SATA/i.test(c.sp.storageInterface ?? '') && (c.sp.capacityGb ?? 0) >= 4000,
        ) ?? null)
      : null;
  if (prof.hdd && !owned.has('hdd') && !hdd) return fail('Chybí datový SATA disk alespoň 4 TB.');
  const formats = req.size === 'itx' ? ['ITX'] : req.size === 'compact' ? ['ITX', 'mATX'] : ['ITX', 'mATX', 'ATX'];
  const boards: Component[] = owned.has('motherboard')
    ? [null]
    : by('motherboard').filter(
        (c) =>
          formats.includes(c.sp.formFactor ?? '') &&
          (!req.wifi || c.sp.wifi === true) &&
          (!req.upgrade || req.size === 'itx' || (c.sp.memorySlots ?? 0) >= 4),
      );
  const kits = by('ram').filter((c) => c.sp.ramFormat === 'DIMM' && c.sp.ramModules === 2 && (c.sp.ramTotalGb ?? 0) >= prof.ramGb);
  const platforms = new Map<string, Platform[]>();
  // After verifying CPU, storage and memory, only the board size and kit capacity affect later choices.
  function platformsFor(cpu: Component) {
    const key = JSON.stringify([cpu?.sp.socket, cpu?.sp.cpuGeneration, cpu?.sp.memoryTypes]);
    const cached = platforms.get(key);
    if (cached) return cached;
    const best = new Map<string, Platform>();
    const base = asBuild(cpu, ssd, hdd);
    for (const mb of boards) {
      if (mb && ((cpu && mb.sp.socket !== cpu.sp.socket) || !fits(base, mb))) continue;
      const b = asBuild(cpu, mb);
      for (const capacity of gaming && prof.ramGb < 32 && !owned.has('ram') ? [prof.ramGb, 32] : [prof.ramGb]) {
        const ram = owned.has('ram')
          ? null
          : (kits.find(
              (c) =>
                (!mb || c.sp.memoryType === mb.sp.memoryType) &&
                c.sp.ramTotalGb! >= capacity &&
                (!mb || c.sp.ramTotalGb! <= (mb.sp.maxMemoryGb ?? 0)) &&
                fits(b, c),
            ) ?? null);
        if (!ram && !owned.has('ram')) continue;
        const id = mb?.sp.formFactor + ':' + Math.min(ram?.sp.ramTotalGb ?? 0, 32);
        const cost = price(mb) + price(ram);
        if (cost < (best.get(id)?.cost ?? Infinity)) best.set(id, { mb, ram, cost });
      }
    }
    const result = [...best.values()].sort((a, b) => a.cost - b.cost);
    platforms.set(key, result);
    return result;
  }

  const cases: Component[] = owned.has('case')
    ? [null]
    : by('case').filter(
        (c) => !req.size || req.size === 'any' || (c.sp.caseFormFactors?.length && c.sp.caseFormFactors.every((f) => formats.includes(f))),
      );
  const coolers = by('cooler').filter((c) => c.sp.coolerType === 'air' && c.sp.coolerHeightMm);
  // Check a socket/TDP profile just once, even when dozens of CPUs share it.
  const coolerCache = new Map<string, Cand[]>();
  function coolersFor(cpu: Cand) {
    const key = [cpu.sp.socket, cpu.sp.tdpW].join('|');
    const cached = coolerCache.get(key);
    if (cached) return cached;
    const matches = coolers.filter((c) => (c.sp.coolerTdpW ?? 0) >= cpu.sp.tdpW! * (req.quiet ? 1.5 : 1) && fits(asBuild(cpu), c));
    coolerCache.set(key, matches);
    return matches;
  }
  const supplies = by('psu').filter((c) => req.size === 'itx' || !/^SFX/.test(c.sp.psuFormat ?? ''));
  const psuCache = new Map<string, Component>();
  function supply(cpu: Component, gpu: Component, pc: Component, ram: Component) {
    if (owned.has('psu')) return null;
    const key = [
      cpu?.sp.tdpW,
      gpu?.sp.boardPowerW,
      gpu?.sp.gpuRecommendedPsuW,
      gpu?.sp.gpuPower,
      pc?.sp.caseFansIncluded,
      pc?.sp.caseMaxPsuMm,
      pc?.sp.caseFormFactors?.includes('ATX'),
      ram?.sp.ramModules,
    ].join('|');
    if (psuCache.has(key)) return psuCache.get(key)!;
    const b = asBuild(cpu, gpu, pc, ram, ssd, hdd);
    const need = estimatePower(b).recommendedPsuW ?? 450;
    const chosen = supplies.find((c) => (c.sp.psuW ?? 0) >= need && fits(b, c)) ?? null;
    psuCache.set(key, chosen);
    return chosen;
  }

  const minSupply = owned.has('psu') ? 0 : (supplies[0]?.p ?? 0);
  let best: Choice | undefined;
  let cheapestTotal = Infinity;
  let hasPlatform = false;
  const avoided = new Set(req.avoid);
  for (const cpu of cpus) {
    const options = platformsFor(cpu);
    if (!options.length) continue;
    hasPlatform = true;
    const needsCooler = cpu && !owned.has('cooler') && (!cpu.sp.coolerIncluded || req.quiet);
    const compatibleCoolers = needsCooler ? coolersFor(cpu!) : [];
    if (needsCooler && !compatibleCoolers.length) continue;
    for (const gpu of gpus) {
      if (avoided.has(pairKey(cpu?.id, gpu?.id))) continue;
      const fixed = price(cpu) + price(gpu) + price(ssd) + price(hdd);
      const metric = gpu && metrics.get(gpu.id);
      // Restrict FPS comparisons to a single review. Across reviews prefer the more recent test.
      const source = metric ? FPS.tests.length - FPS.tests.indexOf(metric.test) : 0;
      const cores = Math.min(cpu?.sp.cores ?? 0, req.purpose === 'gaming' ? 8 : 16);
      const vram = gpu?.sp.vramGb ?? 0;
      for (const { mb, ram, cost } of options) {
        const basePrice = fixed + cost;
        const limit = Math.max(cheapestTotal, req.budget);
        if (basePrice > limit) break;
        const floor = basePrice + minSupply + (compatibleCoolers[0]?.p ?? 0);
        let lowest = Infinity;
        for (const pc of cases) {
          if (floor + price(pc) >= lowest || floor + price(pc) > limit) break;
          if (pc && mb && !pc.sp.caseFormFactors?.includes(mb.sp.formFactor!)) continue;
          if (pc && gpu && (!gpu.sp.gpuLengthMm || (pc.sp.caseMaxGpuMm ?? 0) < gpu.sp.gpuLengthMm + 10)) continue;
          const cooler = needsCooler
            ? (compatibleCoolers.find((c) => !pc || (pc.sp.caseMaxCoolerMm ?? 0) >= c.sp.coolerHeightMm! + 5) ?? null)
            : null;
          if (needsCooler && !cooler) continue;
          const psu = supply(cpu, gpu, pc, ram);
          if (!psu && !owned.has('psu')) continue;
          const total = basePrice + price(pc) + price(cooler) + price(psu);
          if (total >= lowest) continue;
          const memory = Math.min(32, ram?.sp.ramTotalGb ?? 0);
          const score = cheap
            ? [-total]
            : req.minFps
              ? [Number(cores >= 6), -total]
              : gaming
                ? [Number(cores >= 6), source, metric?.value ?? 0, metric ? 0 : vram, memory, cores, -total]
                : req.purpose === 'ai'
                  ? [vram, cores, -total]
                  : [cores, Math.min(vram, 24), -total];
          if (total >= cheapestTotal && (total > req.budget || (best && !better(score, best.score)))) {
            lowest = total;
            continue;
          }
          const parts = [cpu, mb, ram, gpu, ssd, hdd, cooler, pc, psu];
          const report = checkBuild(asBuild(...parts));
          if (
            report.results.some(
              (r) =>
                r.status !== 'COMPATIBLE' &&
                !(owned.has('gpu') && r.rule === 'display-output') &&
                !(owned.has('cooler') && r.rule === 'cpu-cooler-missing'),
            )
          )
            continue;
          lowest = total;
          cheapestTotal = Math.min(total, cheapestTotal);
          if (total <= req.budget && (!best || better(score, best.score))) best = { parts, total, score };
        }
      }
    }
  }
  if (!best) {
    if (Number.isFinite(cheapestTotal))
      return {
        ...fail(`Nejlevnější nalezená sestava stojí ${czk(cheapestTotal)}. Rozpočet překračuje o ${czk(cheapestTotal - req.budget)}.`),
        cheapestTotal,
      };
    return fail(
      !hasPlatform
        ? 'Chybí ověřená kombinace procesoru, desky, paměti a disků. Zkus změnit velikost nebo požadavek na Wi-Fi.'
        : 'Nenašli jsme kompletní sestavu s ověřeným chlazením, skříní a zdrojem. Zkus uvolnit některý požadavek.',
    );
  }
  const power = estimatePower(asBuild(...best.parts));
  const picks = best.parts.flatMap((cand): Pick[] => {
    if (!cand) return [];
    const slot = cand.cat as SlotKey;
    const s = cand.sp;
    const m = metrics.get(cand.id);
    const reasons: Partial<Record<SlotKey, string>> = {
      cpu: `Patice ${s.socket}, TDP ${s.tdpW} W${s.cores ? ', počet jader ' + s.cores : ''}.${!prof.gpu ? ' Obraz zajistí integrovaná grafika.' : ''}`,
      motherboard: `Deska ${s.formFactor} s paticí ${s.socket} a pamětí ${s.memoryType}${req.wifi ? ', s Wi-Fi' : ''}.`,
      ram: `Dva moduly ${s.memoryType}, celkem ${s.ramTotalGb} GB.`,
      gpu: m
        ? `${m.label}, ${m.resolution} při testu této grafiky na ${m.test.source} (${m.value.toLocaleString('cs-CZ')} FPS). Výsledek závisí i na procesoru a nastavení hry.`
        : `${s.gpuChip} s ${s.vramGb} GB paměti. ${gaming ? 'Pro zvolené rozlišení chybí srovnatelné měření.' : ''}`,
      ssd: `M.2 NVMe s kapacitou ${s.capacityGb} GB.`,
      hdd: `Datový disk SATA s kapacitou ${s.capacityGb} GB.`,
      cooler: `Vzduchový chladič s výkonem ${s.coolerTdpW} W${req.quiet ? ' a rezervou alespoň 50 % vůči TDP' : ''}.`,
      case: 'Kontrolujeme formát desky a rozměry samostatné grafiky a chladiče, pokud jsou v sestavě.',
      psu: `Výkon ${s.psuW} W${power.recommendedPsuW ? ', doporučené minimum ' + power.recommendedPsuW + ' W' : ''}.`,
    };
    return [{ slot, cand, why: reasons[slot] ?? '' }];
  });
  return { ok: true, total: best.total, picks, notes };
}
