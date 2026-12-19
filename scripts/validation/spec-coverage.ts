// Share of catalogue products that carry each parameter the compatibility rules read (unknown = rule reports UNKNOWN).
//   npx tsx scripts/validation/spec-coverage.ts [dir | https://slozpc.cz]   (default: public/data/c)
import { readFileSync } from 'node:fs';

const KEYS: Record<string, string[]> = {
  cpu: ['socket', 'cores', 'tdpW', 'igpu', 'memoryTypes'],
  motherboard: ['socket', 'chipset', 'formFactor', 'memoryType', 'memorySlots', 'm2Slots', 'sataPorts', 'maxMemoryGb', 'cpuGenerations'],
  ram: ['memoryType', 'ramTotalGb', 'ramSpeedMts', 'ramCl'],
  gpu: ['gpuChip', 'vramGb', 'gpuLengthMm', 'boardPowerW', 'gpuPcie', 'gpuPower', 'gpuSlots'],
  ssd: ['storageInterface', 'capacityGb', 'readMbs', 'storageFormat'],
  hdd: ['capacityGb', 'storageInterface', 'storageFormat'],
  psu: ['psuW', 'psuLengthMm', 'psuModular', 'psuFormat', 'psuEfficiency', 'psu8pin', 'psu16pin'],
  case: ['caseFormFactors', 'caseMaxGpuMm', 'caseMaxCoolerMm', 'caseMaxPsuMm', 'caseRadiatorsMm', 'caseFansIncluded'],
  cooler: ['coolerSockets', 'coolerTdpW', 'coolerHeightMm'],
  aio: ['coolerSockets', 'coolerTdpW', 'radiatorMm'],
  fan: ['fanMm', 'fanCount'],
};
type Row = { sp?: Record<string, unknown> };
const src = process.argv[2] ?? 'public/data/c';
const load = async (c: string): Promise<Row[]> => {
  const raw = src.startsWith('http') ? await fetch(`${src}/data/c/${c}.json`, { headers: { 'Cache-Control': 'no-cache' } }).then((r) => r.text()) : readFileSync(`${src}/${c}.json`, 'utf8');
  return (JSON.parse(raw) as { rows: Row[] }).rows;
};
for (const [c, keys] of Object.entries(KEYS)) {
  const rows = await load(c);
  const pct = (k: string) => Math.round((100 * rows.filter((r) => r.sp?.[k] !== undefined).length) / (rows.length || 1));
  console.log(`${c.padEnd(12)} ${String(rows.length).padStart(4)}  ${keys.map((k) => `${k}:${pct(k)}`).join(' ')}`);
}
