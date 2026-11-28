import { describe, expect, it } from 'vitest';
import { extractSpecs, gpu16pinNeeded, gpu8pinNeeded, normFormFactor, normSocket } from '@/lib/catalog/params';
import { classify } from '@/lib/catalog/classify';

describe('normalisation', () => {
  it.each([
    ['AMD AM5', 'AM5'],
    ['Intel LGA 1851', 'LGA1851'],
    ['Intel 1700', 'LGA1700'],
    ['AMD AM4', 'AM4'],
  ])('socket %s → %s', (a, b) => expect(normSocket(a)).toBe(b));
  it.each([
    ['Micro ATX', 'mATX'],
    ['Mini ITX', 'ITX'],
    ['Extended ATX', 'E-ATX'],
    ['ATX', 'ATX'],
  ])('form factor %s → %s', (a, b) => expect(normFormFactor(a)).toBe(b));
  it('GPU connectors', () => {
    expect(gpu16pinNeeded('1x 16pin (3x8pin)')).toBe(1);
    expect(gpu8pinNeeded('2x 8pin')).toBe(2);
    expect(gpu8pinNeeded('none')).toBe(0);
  });
});

describe('extractSpecs never guesses', () => {
  it('reads motherboard params', () => {
    const s = extractSpecs('motherboard', { 'socket pro procesory': 'AMD AM5', 'formát desky': 'Micro ATX', 'typ paměti': 'DDR5', 'počet slotů pro operační paměti': '4' }, 'x');
    expect(s).toMatchObject({ socket: 'AM5', formFactor: 'mATX', memoryType: 'DDR5', memorySlots: 4 });
  });
  it('missing values stay undefined', () => {
    const s = extractSpecs('gpu', {}, 'GeForce RTX 5070');
    expect(s.gpuLengthMm).toBeUndefined();
    expect(s.gpuChip).toBeUndefined();
  });
  it('case radiators and limits', () => {
    const s = extractSpecs('case', { 'max. délka grafické karty': '410 mm', 'podporované velikosti vodního chlazení': '120mm radiátor, 240mm radiátor, 360mm radiátor', 'podporované formáty základní desky': 'ATX, Micro ATX, Mini ITX' }, 'x');
    expect(s).toMatchObject({ caseMaxGpuMm: 410, caseRadiatorsMm: [120, 240, 360], caseFormFactors: ['ATX', 'mATX', 'ITX'] });
  });
});

describe('classify', () => {
  it('SO-DIMM and notebook parts are excluded', () => {
    expect(classify('Heureka.cz | Elektronika | Počítače a notebooky | Počítačové komponenty | Paměti', 'Kingston 16GB SO-DIMM', { 'provedení paměti ram': 'SO-DIMM' })).toBeNull();
  });
  it('accessories filed under memory are not RAM', () => {
    expect(classify('Heureka.cz | Elektronika | Počítače a notebooky | Počítačové komponenty | Paměti', 'HP Quick Release 2', {})).toBeNull();
    expect(classify('Heureka.cz | Elektronika | Počítače a notebooky | Počítačové komponenty | Paměti', 'Kingston FURY 32GB DDR5', {})).toBe('ram');
  });
  it('Allegro category paths work', () => {
    expect(classify('Elektronika > Počítače > Počítačové komponenty > CPU', 'AMD Ryzen 5 9600X', {})).toBe('cpu');
    expect(classify('Elektronika > Počítače > Servery a příslušenství > Komponenty serverov > Napájecí zdroje', 'Dell 750W', {})).toBeNull();
  });
  it('liquid vs air coolers', () => {
    const p = 'Heureka.cz | Elektronika | Počítače a notebooky | Počítačové komponenty | Chladiče';
    expect(classify(p, 'Arctic Liquid Freezer III 360', { 'typ chladiče procesoru': 'Vodní' })).toBe('aio');
    expect(classify(p, 'Noctua NH-D15', { 'typ chladiče procesoru': 'Vzduchový' })).toBe('cooler');
  });
});
