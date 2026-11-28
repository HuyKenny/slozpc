// Human-readable spec rows per category (detail page, comparison, picker summaries). Missing values render as
// "Údaj není k dispozici" — never a guess.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';

export const NA = 'Údaj není k dispozici';
const FF: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX', DTX: 'Mini-DTX', CEB: 'SSI-CEB', EEB: 'SSI-EEB', 'XL-ATX': 'XL-ATX' };
const ff = (v: string) => FF[v] ?? v;
const gb = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${n / 1000} TB` : `${n} GB`);
const yesNo = (b: boolean) => (b ? 'ano' : 'ne');

type Row = [label: string, key: keyof Specs, fmt?: (v: never) => string];
const mm = (v: number) => `${v} mm`;
const w = (v: number) => `${v} W`;

export const SPEC_ROWS: Record<CategoryKey, Row[]> = {
  cpu: [
    ['Patice', 'socket'],
    ['Počet jader', 'cores', (v: number) => `${v} ${v <= 4 ? 'jádra' : 'jader'}`],
    ['Počet vláken', 'threads', (v: number) => `${v} ${v <= 4 ? 'vlákna' : 'vláken'}`],
    ['TDP', 'tdpW', w],
    ['Integrovaná grafika', 'igpuName'],
    ['Podporované paměti', 'memoryTypes', (v: string[]) => v.join(', ')],
    ['Chladič v balení', 'coolerIncluded', yesNo],
    ['Generace', 'cpuGeneration'],
  ],
  cooler: [
    ['Typ', 'coolerType', (v: string) => (v === 'aio' ? 'vodní (AIO)' : 'vzduchový')],
    ['Výška', 'coolerHeightMm', mm],
    ['Chladicí výkon (TDP)', 'coolerTdpW', w],
    ['Podporované patice', 'coolerSockets', (v: string[]) => v.join(', ')],
  ],
  aio: [
    ['Radiátor', 'radiatorMm', mm],
    ['Chladicí výkon (TDP)', 'coolerTdpW', w],
    ['Podporované patice', 'coolerSockets', (v: string[]) => v.join(', ')],
  ],
  motherboard: [
    ['Patice', 'socket'],
    ['Čipová sada', 'chipset'],
    ['Formát', 'formFactor', ff],
    ['Typ paměti', 'memoryType'],
    ['Paměťové sloty', 'memorySlots'],
    ['Max. kapacita RAM', 'maxMemoryGb', (v: number) => gb(v)],
    ['Sloty M.2', 'm2Slots'],
    ['Porty SATA', 'sataPorts'],
    ['Wi-Fi', 'wifi', yesNo],
    ['Podporované generace CPU', 'cpuGenerations', (v: string[]) => v.join(', ')],
  ],
  ram: [
    ['Typ', 'memoryType'],
    ['Kapacita celkem', 'ramTotalGb', (v: number) => gb(v)],
    ['Moduly', 'ramModules', (v: number) => `${v} ×`],
    ['Kapacita modulu', 'ramModuleGb', (v: number) => gb(v)],
    ['Rychlost', 'ramSpeedMts', (v: number) => `${v} MT/s`],
    ['Časování', 'ramCl', (v: number) => `CL${v}`],
    ['Profily', 'ramProfiles', (v: string[]) => v.join(', ')],
  ],
  gpu: [
    ['Grafický čip', 'gpuChip'],
    ['Paměť', 'vramGb', (v: number) => `${v} GB`],
    ['Délka karty', 'gpuLengthMm', mm],
    ['Šířka (sloty)', 'gpuSlots', (v: number) => `${String(v).replace('.', ',')} ${Number.isInteger(v) ? (v === 1 ? 'slot' : v <= 4 ? 'sloty' : 'slotů') : 'slotu'}`],
    ['Napájecí konektor', 'gpuPower', (v: string) => (v === 'none' ? 'nevyžaduje' : v)],
    ['Doporučený zdroj', 'gpuRecommendedPsuW', w],
    ['Příkon čipu (výrobce)', 'boardPowerW', w],
    ['Rozhraní', 'gpuPcie'],
  ],
  ssd: [
    ['Kapacita', 'capacityGb', (v: number) => gb(v)],
    ['Rozhraní', 'storageInterface'],
    ['Formát', 'storageFormat'],
    ['Čtení', 'readMbs', (v: number) => `${v} MB/s`],
  ],
  hdd: [
    ['Kapacita', 'capacityGb', (v: number) => gb(v)],
    ['Rozhraní', 'storageInterface'],
    ['Formát', 'storageFormat'],
    ['Čtení', 'readMbs', (v: number) => `${v} MB/s`],
  ],
  psu: [
    ['Výkon', 'psuW', w],
    ['Formát', 'psuFormat'],
    ['Účinnost', 'psuEfficiency'],
    ['Modularita', 'psuModular'],
    ['Konektory 16pin (12V-2x6)', 'psu16pin'],
    ['Konektory PCIe 6+2pin', 'psu8pin'],
    ['Délka', 'psuLengthMm', mm],
  ],
  case: [
    ['Formáty desek', 'caseFormFactors', (v: string[]) => v.map(ff).join(', ')],
    ['Max. délka grafiky', 'caseMaxGpuMm', mm],
    ['Max. výška chladiče', 'caseMaxCoolerMm', mm],
    ['Max. délka zdroje', 'caseMaxPsuMm', mm],
    ['Radiátory', 'caseRadiatorsMm', (v: number[]) => v.map((x) => `${x} mm`).join(', ')],
    ['Velikost', 'caseSize'],
    ['Ventilátory v balení', 'caseFansIncluded'],
  ],
  fan: [
    ['Velikost', 'fanMm', mm],
    ['Kusů v balení', 'fanCount'],
  ],
  os: [],
  monitor: [
    ['Úhlopříčka', 'screenInch', (v: number) => `${String(v).replace('.', ',')}"`],
    ['Rozlišení', 'resolution'],
    ['Obnovovací frekvence', 'refreshHz', (v: number) => `${v} Hz`],
    ['Panel', 'panel'],
  ],
  keyboard: [['Bezdrátová', 'wireless', yesNo]],
  mouse: [['Bezdrátová', 'wireless', yesNo]],
  headset: [['Bezdrátový', 'wireless', yesNo]],
};

export function specRows(cat: CategoryKey, s: Specs): Array<[string, string]> {
  return SPEC_ROWS[cat].map(([label, key, fmt]) => {
    const v = s[key];
    if (v === undefined || v === null || (Array.isArray(v) && !v.length)) return [label, NA];
    return [label, fmt ? (fmt as (x: unknown) => string)(v) : String(v)];
  });
}

/** One-line summary for lists (first 3–4 known values). */
export function specSummary(cat: CategoryKey, s: Specs, max = 4): string {
  return specRows(cat, s)
    .filter(([, v]) => v !== NA)
    .slice(0, max)
    .map(([l, v]) => (/^(Patice|Typ|Formát|Grafický čip|Rozhraní|Panel)$/.test(l) || /\d/.test(v) ? v : `${l.toLowerCase()} ${v}`))
    .join(' · ');
}
