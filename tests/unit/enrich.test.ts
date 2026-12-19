import { describe, expect, it } from 'vitest';
import { alzaSpecs } from '@/lib/catalog/alzaSpecs';
import { fillSpecs, type EnrichStats } from '@/lib/catalog/enrich';

const P = 'Počítače a notebooky|Komponenty|';
const stats = (): EnrichStats => ({ filled: 0, conflicts: 0, kept: 0 });

describe('alzaSpecs: extra labelled values (enrichment)', () => {
  it('gpu: PCIe generation and power connector from the labelled block', () => {
    const s = alzaSpecs('gpu', P + 'Grafické karty', 'GIGABYTE Radeon RX 9070 XT', 'GDDR6 / 16 GB Operační paměť PCIe 5.0 x16 Rozhraní sběrnice 3x 8-pin Přídavné napájení RDNA 4.0 Architektura čipu');
    expect(s).toMatchObject({ gpuPcie: 'PCI Express 5.0', gpuPower: '3x 8pin' });
    expect(alzaSpecs('gpu', P + 'Grafické karty', 'X', 'PCIe 5.0 x8 Rozhraní sběrnice Není Přídavné napájení Blackwell').gpuPower).toBe('none');
    expect(alzaSpecs('gpu', P + 'Grafické karty', 'X', '16 GB 1x 16-pin Přídavné napájení').gpuPower).toBe('1x 16pin');
    // a mixed connector set is not guessed
    expect(alzaSpecs('gpu', P + 'Grafické karty', 'X', '2x 8-pin + 1x 6-pin Přídavné napájení').gpuPower).toBeUndefined();
  });
  it('psu: efficiency tier and modularity only when stated unambiguously', () => {
    expect(alzaSpecs('psu', P + 'Zdroje', 'X', 'Certifikace 80 PLUS Gold. Plně modulární kabeláž.')).toMatchObject({ psuEfficiency: '80 PLUS Gold', psuModular: 'Plně (Full-modular)' });
    expect(alzaSpecs('psu', P + 'Zdroje', 'X', 'Lepší než 80 PLUS Bronze, certifikace 80 PLUS Gold.').psuEfficiency).toBeUndefined();
    expect(alzaSpecs('psu', P + 'Zdroje', 'X', 'Nemodulární kabeláž.').psuModular).toBe('Ne');
  });
  it('case: preinstalled fans from the label', () => {
    expect(alzaSpecs('case', P + 'Skříně', 'X', 'Midi Tower Velikost skříně 4 × Počet osazených ventilátorů').caseFansIncluded).toBe(4);
  });
  it('ssd: sequential read from the label, prose agreement, disagreement = unknown', () => {
    expect(alzaSpecs('ssd', 'Disky a SSD|SSD', 'X', '7 450 / 6 900 MB/s Rychlost čtení / zápisu').readMbs).toBe(7450);
    expect(alzaSpecs('ssd', 'Disky a SSD|SSD', 'X', 'Rychlost čtení až 6 600 MB/s a zápisu 3 500 MB/s').readMbs).toBe(6600);
    expect(alzaSpecs('ssd', 'Disky a SSD|SSD', 'X', '520 / 480 MB/s Rychlost čtení. čtení až 3 000 MB/s').readMbs).toBeUndefined();
  });
  it('cooler: height only from a "výška chladiče" sentence and inside a sane range; AIO sockets from the text', () => {
    expect(alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'X', 'Výška chladiče činí 133 mm. TDP až do 270 W.')).toMatchObject({ coolerHeightMm: 133, coolerTdpW: 270 });
    expect(alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'X', 'Rozměry 150 × 168 × 152 mm.').coolerHeightMm).toBeUndefined();
    expect(alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'X', 'Výška chladiče 1330 mm.').coolerHeightMm).toBeUndefined();
    expect(alzaSpecs('aio', P + 'Chlazení|Vodní', 'X', 'Zajišťuje podporu socketů Intel LGA 1851 a AMD AM5.').coolerSockets).toEqual(['LGA1851', 'AM5']);
  });
});

describe('fillSpecs: the primary source wins, only gaps are filled', () => {
  it('fills a missing key, keeps an existing one, counts the difference', () => {
    const st = stats();
    const out = fillSpecs({ gpuChip: 'RTX 5070', gpuPower: '1x 8pin' }, [{ specs: { gpuPcie: 'PCI Express 5.0', gpuPower: '2x 8pin' } }], st);
    expect(out).toMatchObject({ gpuChip: 'RTX 5070', gpuPower: '1x 8pin', gpuPcie: 'PCI Express 5.0' });
    expect(st).toMatchObject({ filled: 1, conflicts: 0, kept: 1 });
    expect(st.diff?.gpuPower?.n).toBe(1);
  });
  it('rows that disagree on a missing key leave it unknown', () => {
    const st = stats();
    const out = fillSpecs({}, [{ specs: { psuW: 750 } }, { specs: { psuW: 850 } }], st);
    expect(out.psuW).toBeUndefined();
    expect(st.conflicts).toBe(1);
  });
  it('agreeing rows fill, empty arrays are ignored', () => {
    const out = fillSpecs({}, [{ specs: { psuW: 750, coolerSockets: [] } }, { specs: { psuW: 750 } }]);
    expect(out).toEqual({ psuW: 750 });
  });
});
