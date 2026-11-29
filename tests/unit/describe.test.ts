import { describe as suite, expect, it } from 'vitest';
import { describe, pl } from '@/lib/catalog/describe';
import type { Product } from '@/types/catalog';

const base = (cat: Product['cat'], name: string, specs: Product['specs'], params: [string, string][] = []): Product => ({
  id: 'abcdef12', slug: 'x', cat, name, brand: null, eans: [], img: null, specs, specSrc: {}, params, offers: [], firstSeen: '2026-11-29', source: 'fixture',
});

suite('product description from specs', () => {
  it('cpu: only stated values, correct Czech plurals', () => {
    const t = describe(base('cpu', 'Ukázkový procesor', { socket: 'AM5', cores: 6, threads: 12, tdpW: 65, igpu: false, memoryTypes: ['DDR5'], coolerIncluded: false })).join(' ');
    expect(t).toContain('pro patici AM5 s 6 jádry a 12 vlákny a TDP 65 W.');
    expect(t).toContain('potřebuje samostatnou grafickou kartu');
    expect(t).toContain('Chladič v balení není');
  });
  it('missing values drop the sentence instead of guessing', () => {
    const t = describe(base('gpu', 'Karta', { gpuChip: 'GeForce RTX 5070' })).join(' ');
    expect(t).not.toMatch(/undefined|null|NaN/);
    expect(t).not.toMatch(/dlouhá|zdroj/);
  });
  it('ssd: decimal comma in inch formats, NVMe hint', () => {
    expect(describe(base('ssd', 'Disk', { storageType: 'SSD', capacityGb: 1000, storageFormat: '2.5"', storageInterface: 'SATA' })).join(' ')).toContain('1 TB ve formátu 2,5"');
    expect(describe(base('ssd', 'Disk', { storageType: 'SSD', capacityGb: 2000, storageInterface: 'NVMe PCIe 4.0', storageFormat: 'M.2 2280' })).join(' ')).toContain('slot M.2');
  });
  it('psu modular wording', () => {
    expect(describe(base('psu', 'Zdroj', { psuW: 650, psuModular: 'Ne' })).join(' ')).toContain('nemodulární');
  });
  it('peripheral falls back to the shop parameters, nothing without data', () => {
    const t = describe(base('mouse', 'Myš', { wireless: false }, [['snímač myši', 'Optický'], ['typ připojení', 'USB-A'], ['barva', 'Černá']])).join(' ');
    expect(t).toContain('Podle údajů obchodu: snímač myši optický, typ připojení USB-A');
    expect(describe(base('keyboard', 'Klávesnice', {}))).toEqual([]);
  });
  it('plural helper', () => {
    expect([pl(1, 'slot', 'sloty', 'slotů'), pl(3, 'slot', 'sloty', 'slotů'), pl(5, 'slot', 'sloty', 'slotů')]).toEqual(['1 slot', '3 sloty', '5 slotů']);
  });
});
