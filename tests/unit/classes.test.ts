import { describe, expect, it } from 'vitest';
import { HZ_144, HZ_240, hzClass, panelTech, resClass, ssdKind } from '@/lib/catalog/classes';
import { extractSpecs } from '@/lib/catalog/params';
import { cpuHub } from '@/lib/catalog/cpuHub';
import type { Product } from '@/types/catalog';

describe('derived classes (landing pages + filters agree)', () => {
  it('groups OLED panels and IPS variants', () => {
    expect(panelTech({ panel: 'QD-OLED' })).toEqual(['OLED']);
    expect(panelTech({ panel: 'WOLED' })).toEqual(['OLED']);
    expect(panelTech({ panel: 'Fast IPS' })).toEqual(['IPS']);
    expect(panelTech({ panel: 'Rapid VA' })).toEqual(['VA']);
    expect(panelTech({ panel: 'Color E-Paper' })).toEqual([]);
    expect(panelTech({})).toEqual([]);
  });
  it('classifies resolution from the published value only', () => {
    expect(resClass({ resolution: '3840 x 2160 (4K UHD)' })).toEqual(['4K']);
    expect(resClass({ resolution: '2560 x 1440 (QHD)' })).toEqual(['QHD']);
    expect(resClass({ resolution: '3440 x 1440 (UW-QHD)' })).toEqual(['Ultrawide']);
    expect(resClass({ resolution: '5120 x 1440 (DQHD)' })).toEqual(['Ultrawide']);
    expect(resClass({ resolution: '1920 x 1200 (Full HD+)' })).toEqual(['Full HD']);
    expect(resClass({ resolution: '5120 x 2880' })).toEqual([]);
    expect(resClass({})).toEqual([]);
  });
  it('refresh classes are cumulative', () => {
    expect(hzClass({ refreshHz: 120 })).toEqual([]);
    expect(hzClass({ refreshHz: 144 })).toEqual([HZ_144]);
    expect(hzClass({ refreshHz: 360 })).toEqual([HZ_144, HZ_240]);
  });
  it('SSD kinds: protocol, form factor, PCIe generation', () => {
    expect(ssdKind({ storageInterface: 'NVMe PCIe 4.0', storageFormat: 'M.2 2280' })).toEqual(['NVMe', 'M.2', 'PCIe 4.0']);
    expect(ssdKind({ storageInterface: 'M.2 SATA', storageFormat: 'M.2 2280' })).toEqual(['SATA', 'M.2']);
    expect(ssdKind({ storageInterface: 'SATA', storageFormat: '2.5"' })).toEqual(['SATA']);
  });
});

describe('new spec fields', () => {
  it('CPU series, keyboard type/size, curved monitor, headset platforms', () => {
    expect(extractSpecs('cpu', { 'řada procesoru (výkonnostní třída)': 'AMD Ryzen 7' }, 'x').cpuSeries).toBe('AMD Ryzen 7');
    const k = extractSpecs('keyboard', { 'typ klávesnice': 'Mechanická', 'velikost klávesnice': 'TKL (80%)' }, 'x');
    expect([k.kbType, k.kbSize]).toEqual(['Mechanická', 'TKL (80%)']);
    expect(extractSpecs('monitor', { 'typ konstrukce displeje': 'Prohnutý' }, 'x').curved).toBe(true);
    expect(extractSpecs('monitor', { 'typ konstrukce displeje': 'Rovný' }, 'x').curved).toBe(false);
    expect(extractSpecs('monitor', {}, 'x').curved).toBeUndefined();
    expect(extractSpecs('mouse', {}, 'Trust GXT 109 Felox herní myš, bílá').gaming).toBe(true);
    expect(extractSpecs('mouse', {}, 'Logitech M185 myš').gaming).toBeUndefined();
    expect(extractSpecs('headset', { 'vhodné pro': 'PC, PlayStation 5, Xbox Series, Firmy' }, 'x').platforms).toEqual(['PC', 'PlayStation', 'Xbox']);
  });
});

const prod = (id: string, cat: Product['cat'], specs: Product['specs'], price: number, params: [string, string][] = []): Product =>
  ({ id, slug: id, cat, name: id, brand: '', eans: [], specs, specSrc: {}, params, offers: [{ shop: 's', price, url: 'https://x', dispatchDays: 0, shipping: null, seen: '2026-11-29', title: id }] }) as unknown as Product;

describe('cpu hub', () => {
  const cpu = prod('AMD Ryzen 7 9800X3D', 'cpu', { socket: 'AM5', cores: 8, threads: 16, tdpW: 120, igpu: true, memoryTypes: ['DDR5'], coolerIncluded: false }, 1200000);
  const all = [
    cpu,
    prod('b1', 'motherboard', { socket: 'AM5', chipset: 'B650' }, 300000),
    prod('b2', 'motherboard', { socket: 'AM5', chipset: 'B850' }, 250000),
    prod('b3', 'motherboard', { socket: 'AM4', chipset: 'B550' }, 150000),
    prod('c1', 'cooler', { coolerSockets: ['AM5'], coolerTdpW: 220 }, 90000),
    prod('c2', 'cooler', { coolerSockets: ['AM5'], coolerTdpW: 65 }, 40000),
    prod('n1', 'cpu', { socket: 'AM5', cores: 6 }, 500000),
    prod('n2', 'cpu', { socket: 'AM4', cores: 8 }, 600000),
  ];
  const h = cpuHub(cpu, all, [{ name: 'Herní PC do 40 000 Kč', slug: 'herni-pc-do-40000', cpuId: cpu.id }]);
  it('boards on the same socket only, cheapest first', () => {
    expect(h.boards.count).toBe(2);
    expect(h.boards.low?.id).toBe('b2');
  });
  it('coolers need the socket AND enough cooling power', () => {
    expect(h.coolers?.count).toBe(1);
    expect(h.coolers?.low?.id).toBe('c1');
  });
  it('neighbours share the socket; FAQ answered from data', () => {
    expect(h.neighbours.map((r) => r.p.id)).toEqual([cpu.id, 'n1']);
    expect(h.short).toBe('Ryzen 7 9800X3D');
    expect(h.faq.map(([q]) => q)).toContain('Jaká základní deska k Ryzen 7 9800X3D?');
    expect(h.faq.find(([q]) => q.startsWith('Ve kterých sestavách'))?.[1]).toContain('Herní PC do 40 000 Kč');
  });
});

import { isGamingGpu, isMini, isWorkstationGpu } from '@/lib/prebuilt/pages';
describe('prebuilt PC pages', () => {
  it('mini only from the name, never a "Micro Tower"', () => {
    expect(isMini('MSI Cubi NUC (1MG-435EU) černý')).toBe(true);
    expect(isMini('Lenovo IdeaCentre Mini 01IRH10R')).toBe(true);
    expect(isMini('HP ProDesk Mini Tower 400')).toBe(false);
    expect(isMini('Dell OptiPlex Micro 7010')).toBe(false);
    expect(isMini('Minimalist PC')).toBe(false);
  });
  it('gaming vs workstation graphics', () => {
    expect(isGamingGpu('GeForce RTX 5060 Ti')).toBe(true);
    expect(isGamingGpu('Radeon RX 9070 XT')).toBe(true);
    expect(isGamingGpu('RTX A400')).toBe(false);
    expect(isWorkstationGpu('RTX PRO 2000')).toBe(true);
    expect(isGamingGpu(null)).toBe(false);
  });
});
