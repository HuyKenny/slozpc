import { describe, expect, it } from 'vitest';
import { checkBuild, candidateStatus, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import type { Specs } from '@/types/catalog';
import type { CategoryKey } from '@/lib/catalog/categories';

const part = (id: string, cat: CategoryKey, specs: Specs, qty = 1): Part => ({ id, cat, name: id, specs, qty, src: 'test' });
const cpuAm5 = part('cpuam5', 'cpu', { socket: 'AM5', memoryTypes: ['DDR5'], tdpW: 65, igpu: true, coolerIncluded: true, cpuGeneration: 'AMD Ryzen 9000' });
const cpu1700 = part('cpu1700', 'cpu', { socket: 'LGA1700', memoryTypes: ['DDR4', 'DDR5'], tdpW: 65, igpu: false, coolerIncluded: false, cpuGeneration: 'Intel 14. generace' });
const mbAm5 = part('mbam5', 'motherboard', { socket: 'AM5', memoryType: 'DDR5', formFactor: 'ATX', memorySlots: 4, maxMemoryGb: 192, m2Slots: 2, sataPorts: 4, cpuGenerations: ['Ryzen - řada 7000', 'Ryzen - řada 9000'] });
const ddr5 = part('ddr5kit', 'ram', { memoryType: 'DDR5', ramFormat: 'DIMM', ramModules: 2, ramModuleGb: 16, ramTotalGb: 32 });
const ddr4 = part('ddr4kit', 'ram', { memoryType: 'DDR4', ramFormat: 'DIMM', ramModules: 2, ramModuleGb: 16, ramTotalGb: 32 });
const caseAtx = part('caseatx', 'case', { caseFormFactors: ['ATX', 'mATX', 'ITX'], caseMaxGpuMm: 330, caseMaxCoolerMm: 165, caseMaxPsuMm: 180, caseRadiatorsMm: [120, 240, 280, 360] });
const caseItx = part('caseitx', 'case', { caseFormFactors: ['ITX'], caseMaxGpuMm: 300, caseMaxCoolerMm: 70 });
const gpuLong = part('gpulong', 'gpu', { gpuLengthMm: 340, gpuRecommendedPsuW: 750, gpuPower: '1x 16pin (3x8pin)', boardPowerW: 300 });
const gpuShort = part('gpushort', 'gpu', { gpuLengthMm: 250, gpuRecommendedPsuW: 650, gpuPower: '1x 8pin', boardPowerW: 250 });
const psu550 = part('psu550', 'psu', { psuW: 550, psuFormat: 'ATX', psu8pin: 2, psu16pin: 0, psuLengthMm: 140 });
const psu850 = part('psu850', 'psu', { psuW: 850, psuFormat: 'ATX', psu8pin: 4, psu16pin: 1, psuLengthMm: 150 });

const status = (b: Build, rule: string) => checkBuild(b).results.filter((r) => r.rule === rule).map((r) => r.status);

describe('CPU socket', () => {
  it('same socket is compatible', () => expect(status({ cpu: [cpuAm5], motherboard: [mbAm5] }, 'cpu-socket')).toEqual(['COMPATIBLE']));
  it('different socket is incompatible', () => expect(status({ cpu: [cpu1700], motherboard: [mbAm5] }, 'cpu-socket')).toEqual(['INCOMPATIBLE']));
  it('missing socket is unknown, never compatible', () => expect(status({ cpu: [part('x', 'cpu', {})], motherboard: [mbAm5] }, 'cpu-socket')).toEqual(['UNKNOWN']));
});

describe('CPU generation / BIOS', () => {
  it('listed generation is compatible', () => expect(status({ cpu: [cpuAm5], motherboard: [mbAm5] }, 'cpu-generation')).toEqual(['COMPATIBLE']));
  it('unlisted generation is a warning (BIOS), not incompatible', () => {
    const old = part('mbold', 'motherboard', { ...mbAm5.specs, cpuGenerations: ['Ryzen - řada 7000'] });
    expect(status({ cpu: [cpuAm5], motherboard: [old] }, 'cpu-generation')).toEqual(['WARNING']);
  });
});

describe('Memory', () => {
  it('DDR5 in a DDR5 board is compatible', () => expect(status({ motherboard: [mbAm5], ram: [ddr5] }, 'ram-type-board')).toEqual(['COMPATIBLE']));
  it('DDR4 in a DDR5 board is incompatible', () => expect(status({ motherboard: [mbAm5], ram: [ddr4] }, 'ram-type-board')).toEqual(['INCOMPATIBLE']));
  it('CPU that only supports DDR5 rejects DDR4', () => expect(status({ cpu: [cpuAm5], ram: [ddr4] }, 'ram-type-cpu')).toEqual(['INCOMPATIBLE']));
  it('more modules than slots is incompatible', () => expect(status({ motherboard: [mbAm5], ram: [{ ...ddr5, qty: 3 }] }, 'ram-slots')).toContain('INCOMPATIBLE'));
  it('four DDR5 modules give a warning', () => expect(status({ motherboard: [mbAm5], ram: [{ ...ddr5, qty: 2 }] }, 'ram-slots')).toContain('WARNING'));
  it('capacity over the board maximum is incompatible', () => {
    const big = part('big', 'ram', { ...ddr5.specs, ramTotalGb: 256 });
    expect(status({ motherboard: [mbAm5], ram: [big] }, 'ram-capacity')).toEqual(['INCOMPATIBLE']);
  });
});

describe('Case dimensions', () => {
  it('ATX board in an ITX-only case is incompatible', () => expect(status({ motherboard: [mbAm5], case: [caseItx] }, 'board-case')).toEqual(['INCOMPATIBLE']));
  it('mATX board in a case listing only ATX is a warning', () => {
    const matx = part('matx', 'motherboard', { ...mbAm5.specs, formFactor: 'mATX' });
    const atxOnly = part('atxonly', 'case', { caseFormFactors: ['ATX'] });
    expect(status({ motherboard: [matx], case: [atxOnly] }, 'board-case')).toEqual(['WARNING']);
  });
  it('GPU longer than the case limit is incompatible', () => expect(status({ gpu: [gpuLong], case: [caseAtx] }, 'gpu-length')).toEqual(['INCOMPATIBLE']));
  it('GPU within the limit is compatible', () => expect(status({ gpu: [gpuShort], case: [caseAtx] }, 'gpu-length')).toEqual(['COMPATIBLE']));
  it('GPU with less than 10 mm spare is a warning', () => expect(status({ gpu: [part('g', 'gpu', { gpuLengthMm: 325 })], case: [caseAtx] }, 'gpu-length')).toEqual(['WARNING']));
  it('tall air cooler in a low case is incompatible', () => {
    const tall = part('tall', 'cooler', { coolerType: 'air', coolerHeightMm: 160, coolerSockets: ['AM5'] });
    expect(status({ cooler: [tall], case: [caseItx] }, 'cooler-height')).toEqual(['INCOMPATIBLE']);
  });
  it('unsupported radiator size is incompatible', () => {
    const aio = part('aio', 'aio', { coolerType: 'aio', radiatorMm: 420, coolerSockets: ['AM5'] });
    expect(status({ cooler: [aio], case: [caseAtx] }, 'aio-radiator')).toEqual(['INCOMPATIBLE']);
  });
});

describe('Power', () => {
  it('PSU below the GPU vendor recommendation is a warning', () => expect(status({ gpu: [gpuLong], psu: [psu550] }, 'psu-gpu-recommended')).toEqual(['WARNING']));
  it('16-pin GPU without 16-pin PSU but with enough 8-pin is a warning (adapter)', () => {
    const p = part('p', 'psu', { psuW: 850, psu8pin: 3, psu16pin: 0 });
    expect(status({ gpu: [gpuLong], psu: [p] }, 'psu-connectors')).toEqual(['WARNING']);
  });
  it('16-pin GPU with a PSU lacking connectors is incompatible', () => expect(status({ gpu: [gpuLong], psu: [psu550] }, 'psu-connectors')).toEqual(['INCOMPATIBLE']));
  it('native 16-pin is compatible', () => expect(status({ gpu: [gpuLong], psu: [psu850] }, 'psu-connectors')).toEqual(['COMPATIBLE']));
  it('power estimate is null when the GPU power is unknown', () => {
    const e = estimatePower({ cpu: [cpuAm5], gpu: [part('g', 'gpu', {})] });
    expect(e.watts).toBeNull();
    expect(e.missing).toContain('příkon grafické karty');
  });
  it('power estimate sums known parts and adds headroom', () => {
    const e = estimatePower({ cpu: [cpuAm5], gpu: [gpuShort], ram: [ddr5] });
    expect(e.watts).toBe(65 + 250 + 50 + 10);
    expect(e.recommendedPsuW).toBe(Math.max(Math.ceil((375 * 1.35) / 50) * 50, 650));
  });
});

describe('Display output and cooling', () => {
  it('CPU without iGPU and no GPU is incompatible', () => expect(status({ cpu: [cpu1700] }, 'display-output')).toEqual(['INCOMPATIBLE']));
  it('CPU without a boxed cooler and no cooler is a warning', () => expect(status({ cpu: [cpu1700] }, 'cpu-cooler-missing')).toEqual(['WARNING']));
  it('cooler without the CPU socket is incompatible', () => {
    const c = part('c', 'cooler', { coolerType: 'air', coolerSockets: ['LGA1700'] });
    expect(status({ cpu: [cpuAm5], cooler: [c] }, 'cooler-socket')).toEqual(['INCOMPATIBLE']);
  });
});

describe('Storage', () => {
  it('more M.2 drives than slots is incompatible', () => {
    const m2 = part('m2', 'ssd', { storageFormat: 'M.2 2280', storageInterface: 'NVMe PCIe 4.0' }, 3);
    expect(status({ motherboard: [mbAm5], ssd: [m2] }, 'storage-m2')).toEqual(['INCOMPATIBLE']);
  });
  it('SATA drives within ports are compatible', () => {
    const hdd = part('hdd', 'hdd', { storageFormat: '3.5"', storageInterface: 'SATA' }, 2);
    expect(status({ motherboard: [mbAm5], hdd: [hdd] }, 'storage-sata')).toEqual(['COMPATIBLE']);
  });
});

describe('Build summary', () => {
  it('a consistent build has no conflicts', () => {
    const r = checkBuild({ cpu: [cpuAm5], motherboard: [mbAm5], ram: [ddr5], gpu: [gpuShort], case: [caseAtx], psu: [psu850] });
    expect(r.counts.INCOMPATIBLE).toBe(0);
    expect(r.missing).toEqual([]);
  });
  it('unknown outranks warning in the summary', () => {
    const r = checkBuild({ cpu: [part('x', 'cpu', {})], motherboard: [mbAm5] });
    expect(r.status).toBe('UNKNOWN');
  });
  it('candidate status filters the picker', () => {
    expect(candidateStatus({ cpu: [cpuAm5] }, 'motherboard', mbAm5).status).toBe('COMPATIBLE');
    expect(candidateStatus({ cpu: [cpu1700] }, 'motherboard', mbAm5).status).toBe('INCOMPATIBLE');
  });
});

describe('candidateStatus while picking parts', () => {
  it('a processor without integrated graphics is a warning (not hidden) until a graphics card is chosen', async () => {
    const { candidateStatus } = await import('@/lib/compatibility');
    const cpu = { id: 'cpu1', cat: 'cpu' as const, name: 'CPU F', specs: { socket: 'AM5', igpu: false, coolerIncluded: false }, qty: 1 };
    expect(candidateStatus({}, 'cpu', cpu).status).toBe('WARNING');
  });
});

describe('storage-m2 and hard disks', () => {
  it('a 3.5" HDD without stated format does not block the M.2 check', () => {
    const mk = (id: string, cat: 'motherboard' | 'hdd', specs: Record<string, unknown>) => ({ id, cat, name: id, specs, qty: 1 }) as never;
    const rep = checkBuild({ motherboard: [mk('mb', 'motherboard', { m2Slots: 2, sataPorts: 4 })], hdd: [mk('hd', 'hdd', { storageInterface: 'SATA' })] });
    expect(rep.results.some((r) => r.rule === 'storage-m2' && r.status === 'UNKNOWN')).toBe(false);
  });
});
