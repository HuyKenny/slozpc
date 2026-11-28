// Power estimate: a transparent, conservative approximation — never presented as a measurement.
// CPU = manufacturer TDP from the shop's parameters; GPU = official board power from data/specs/gpu-chips.json (with source);
// everything else = fixed allowances documented in docs/COMPATIBILITY-ENGINE.md.
import type { Build } from './types';

export const ALLOWANCE = {
  base: 50, // motherboard + chipset + USB devices
  ramPerModule: 5,
  ssd: 7,
  hdd: 9,
  fan: 3,
  aioPump: 5,
} as const;

/** PSU headroom over the estimated peak: +35 %, rounded up to 50 W. */
export const HEADROOM = 1.35;

export interface PowerEstimate {
  /** null when a major consumer (CPU or GPU) has no known figure — we do not guess. */
  watts: number | null;
  recommendedPsuW: number | null;
  lines: Array<{ label: string; w: number | null }>;
  missing: string[];
}

const up50 = (w: number) => Math.ceil(w / 50) * 50;

export function estimatePower(build: Build): PowerEstimate {
  const lines: PowerEstimate['lines'] = [];
  const missing: string[] = [];
  const cpu = build.cpu?.[0];
  const gpu = build.gpu?.[0];
  if (cpu) {
    lines.push({ label: `Procesor (TDP)`, w: cpu.specs.tdpW ?? null });
    if (!cpu.specs.tdpW) missing.push('TDP procesoru');
  }
  if (gpu) {
    lines.push({ label: 'Grafická karta (příkon dle výrobce čipu)', w: gpu.specs.boardPowerW ?? null });
    if (!gpu.specs.boardPowerW) missing.push('příkon grafické karty');
  }
  let rest = ALLOWANCE.base;
  for (const ram of build.ram ?? []) rest += ALLOWANCE.ramPerModule * (ram.specs.ramModules ?? 2) * ram.qty;
  for (const d of build.ssd ?? []) rest += ALLOWANCE.ssd * d.qty;
  for (const d of build.hdd ?? []) rest += ALLOWANCE.hdd * d.qty;
  for (const f of build.fan ?? []) rest += ALLOWANCE.fan * (f.specs.fanCount ?? 1) * f.qty;
  const caseFans = build.case?.[0]?.specs.caseFansIncluded;
  if (caseFans) rest += ALLOWANCE.fan * caseFans;
  if (build.cooler?.[0]?.specs.coolerType === 'aio') rest += ALLOWANCE.aioPump;
  lines.push({ label: 'Deska, paměti, disky a ventilátory (paušál)', w: rest });

  const watts = missing.length || !cpu ? null : (cpu.specs.tdpW ?? 0) + (gpu?.specs.boardPowerW ?? 0) + rest;
  const fromEstimate = watts ? up50(watts * HEADROOM) : null;
  const vendor = gpu?.specs.gpuRecommendedPsuW ?? null;
  const recommendedPsuW = fromEstimate && vendor ? Math.max(fromEstimate, vendor) : (fromEstimate ?? vendor);
  return { watts, recommendedPsuW, lines, missing };
}
