import { describe, expect, it } from 'vitest';
import { cpuClass, fromDescription, fromHeurekaParams, similarCpu } from '@/lib/catalog/prebuilt';
import { chipName } from '@/lib/catalog/gpuChip';
import { comparePrebuilt } from '@/lib/prebuilt/compare';
import type { Build, Part } from '@/lib/compatibility';
import type { PrebuiltRow } from '@/types/catalog';

describe('prebuilt PC parsing', () => {
  it('reads Heureka parameters (Smarty)', () => {
    const p = fromHeurekaParams(
      {
        procesor: 'AMD Ryzen 7',
        'modelové označení procesoru': '9800X3D',
        'typ grafické karty': 'Dedikovaná',
        'grafická karta': 'NVIDIA GeForce RTX 5070',
        'velikost ram': '32 GB',
        'velikost úložiště': '1000 GB',
        'operační systém': 'Windows 11 Home',
      },
      'ASUS ROG G700',
    );
    expect(p).toMatchObject({ cpu: 'AMD Ryzen 7 9800X3D', gpu: 'GeForce RTX 5070', ramGb: 32, storageGb: 1000, windows: true, aio: false });
  });
  it('integrated graphics and no OS', () => {
    const p = fromHeurekaParams({ procesor: 'Intel Core Ultra 5', 'modelové označení procesoru': '245K', 'typ grafické karty': 'Integrovaná', 'grafická karta': 'Intel Graphics', 'velikost ram': '16 GB', 'operační systém': 'Bez operačního systému' }, 'PC');
    expect(p.gpu).toBeNull();
    expect(p.windows).toBe(false);
  });
  it('flags all-in-one PCs', () => expect(fromHeurekaParams({ procesor: 'Intel Core 5', 'velikost displeje zařízení': '23,8"' }, 'Lenovo IdeaCentre AIO').aio).toBe(true));
  it('reads an HPmarket description, including the "5O6O" typo', () => {
    const p = fromDescription('HP OMEN 35L, Windows 11 Home, Procesor: Intel Core Ultra 7 265F, Paměť: 32 GB DDR5, Pevný disk: 1 TB M.2 SSD, Grafická karta: NVIDIA RTX 5O6O/8GB, • LAN', 'HP OMEN 35L');
    expect(p).toMatchObject({ cpu: 'Intel Core Ultra 7 265F', gpu: 'GeForce RTX 5060', ramGb: 32, storageGb: 1000, windows: true, aio: false });
  });
  it('HP all-in-one with integrated graphics', () => {
    const p = fromDescription('HP ProOne 440 G9, Windows 11 Pro, Procesor: Intel Core i7-13700T, Displej: 60,4 cm, Paměť: 16 GB DDR4, Grafická karta: Intel UHD 770', 'HP ProOne 440 G9', 'Počítače > HP ProOne (vše v jednom)');
    expect(p.gpu).toBeNull();
    expect(p.aio).toBe(true);
  });
  it('canonical chip names', () => {
    expect(chipName('NVIDIA GeForce RTX 5070 Ti')).toBe('GeForce RTX 5070 Ti');
    expect(chipName('NVIDIA GeForce RTX 5070')).toBe('GeForce RTX 5070');
  });
});

describe('processor class', () => {
  it('parses common names', () => {
    expect(cpuClass('AMD Ryzen 5 7500F')).toMatchObject({ brand: 'amd', tier: 5, gen: 7, mobile: false });
    expect(cpuClass('Intel Core i5-14400')).toMatchObject({ brand: 'intel', tier: 5, gen: 14 });
    expect(cpuClass('Intel Core Ultra 7 265K')).toMatchObject({ brand: 'intel', tier: 7, gen: 2 });
    expect(cpuClass('Intel Core i7-13700T')?.mobile).toBe(true);
    expect(cpuClass('Ukázkový procesor X6')).toBeNull();
  });
  it('similar = same or higher tier (7 suffices for 9), never a low-power part', () => {
    expect(similarCpu(cpuClass('Ryzen 5 7600'), cpuClass('Ryzen 7 9700X'))).toBe(true);
    expect(similarCpu(cpuClass('Intel Core i9-12900KF'), cpuClass('Intel Core Ultra 7 265K'))).toBe(true);
    expect(similarCpu(cpuClass('Intel Core i9-12900KF'), cpuClass('AMD Ryzen 5 9600X'))).toBe(false);
    expect(similarCpu(cpuClass('Ryzen 7 7700'), cpuClass('Ryzen 5 7600'))).toBe(false);
    expect(similarCpu(cpuClass('Core i5-14400'), cpuClass('Core i7-13700T'))).toBe(false);
  });
});

describe('comparePrebuilt', () => {
  const part = (slot: string, name: string, specs: Part['specs']): Part => ({ id: slot, cat: slot as Part['cat'], name, specs, qty: 1 });
  const build: Build = {
    cpu: [part('cpu', 'AMD Ryzen 5 7600', {})],
    gpu: [part('gpu', 'Karta', { gpuChip: 'GeForce RTX 5070', vramGb: 12 })],
    ram: [part('ram', 'RAM', { ramTotalGb: 32 })],
    ssd: [part('ssd', 'SSD', { capacityGb: 1000 })],
  };
  const row = (n: string, p: number, cpu: string, gpu: string | null, ram = 32): PrebuiltRow => ({ s: 'smarty', n, p, u: 'https://example.invalid', img: null, cpu, gpu, ram, disk: 1000, win: true });
  const rows = [row('A', 4_500_000, 'AMD Ryzen 7 9700X', 'GeForce RTX 5070'), row('B', 3_000_000, 'Intel Core i3-14100', 'GeForce RTX 5070'), row('C', 4_000_000, 'AMD Ryzen 5 9600X', 'GeForce RTX 5060'), row('D', 5_000_000, 'AMD Ryzen 5 9600X', 'GeForce RTX 5070', 8)];
  it('same chip, similar processor, comparable memory; cheapest first', () => {
    const c = comparePrebuilt(build, 4_000_000, rows);
    expect(c.matches.map((m) => m.n)).toEqual(['A']);
    expect(c.saving).toBe(500_000);
    expect(c.ours).toMatchObject({ gpu: 'GeForce RTX 5070', ram: 32, disk: 1000, win: false });
  });
  it('no comparison when the card is unknown', () => {
    const b = { ...build, gpu: [part('gpu', 'Neznámá karta', {})] };
    expect(comparePrebuilt(b, 4_000_000, rows).matches).toEqual([]);
  });
});

import { fromSpecList } from '@/lib/catalog/prebuilt';
describe('refurbished spec list (Počítače24.cz)', () => {
  it('reads processor, memory, disk, graphics and Windows from the comma list', () => {
    const r = fromSpecList('Intel® Core™ i5-9400 Processor (9M Cache, up to 4.10 GHz), 16 GB DDR4, 500 GB SSD M.2 NVMe , Intel® UHD Graphics 630, Windows 11 Pro', 'Dell Optiplex 5070 SFF');
    expect(r).toMatchObject({ cpu: 'Intel Core i5-9400', ramGb: 16, storageGb: 500, gpu: null, windows: true, aio: false });
    expect(r.gpuRaw).toBe('Intel UHD Graphics 630');
  });
  it('first disk of a combo, TB, integrated graphics prefix', () => {
    const r = fromSpecList('Intel® Core™ i7-6700 Processor (8M Cache, up to 4.00 GHz), 8 GB DDR4, 2 TB SSD SATA + 1000 GB HDD, integrovaná Intel® HD Graphics 530, DVD-RW', 'HP ProDesk 490 G3 MT');
    expect(r).toMatchObject({ cpu: 'Intel Core i7-6700', ramGb: 8, storageGb: 2000, gpu: null, windows: null });
  });
  it('dedicated card is recognised only by its chip', () => {
    const r = fromSpecList('Intel® Core™ i7-8700 Processor (12M Cache), 32 GB DDR4, 512 GB SSD M.2 NVMe, NVIDIA GeForce RTX 3060 12 GB, Windows 11 Pro', 'Dell Precision');
    expect(r.gpu).toBe('GeForce RTX 3060');
  });
});
