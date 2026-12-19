import { describe, expect, it } from 'vitest';
import { alzaSpecs } from '@/lib/catalog/alzaSpecs';
import { classifyFeedItem } from '@/lib/catalog/classifyFeed';
import { rejectGroup } from '@/lib/catalog/candidates';

const P = 'Počítače a notebooky|Komponenty|';

describe('alzaSpecs: literal parameters from the Alza path and description', () => {
  it('motherboard: socket, chipset, format, memory, slots', () => {
    const s = alzaSpecs('motherboard', P + 'Základní desky|AMD|Socket AM4|B550', 'ASUS TUF GAMING B550-PLUS', 'Popis.  AMD B550 Čipset AMD AM4 Socket ATX Formát  DDR4 Typ paměti 4× Počet slotů RAM Klíčové vlastnosti');
    expect(s).toMatchObject({ socket: 'AM4', chipset: 'B550', formFactor: 'ATX', memoryType: 'DDR4', memorySlots: 4 });
    const m = alzaSpecs('motherboard', P + 'Základní desky|Intel|Socket 1851|H810', 'ASUS PRIME H810M-A WIFI', 'Intel H810 Čipset Intel 1851 Socket mATX (Micro ATX) Formát  DDR5 Typ paměti 2× Počet slotů RAM');
    expect(m).toMatchObject({ socket: 'LGA1851', formFactor: 'mATX', memoryType: 'DDR5', memorySlots: 2 });
  });
  it('platform fact gives the memory type only for DDR4-only / DDR5-only sockets, never for LGA1700', () => {
    expect(alzaSpecs('motherboard', P + 'Základní desky|AMD|Socket AM5|B850', 'X', '').memoryType).toBe('DDR5');
    expect(alzaSpecs('motherboard', P + 'Základní desky|Intel|Socket 1700|B760', 'X', '').memoryType).toBeUndefined();
  });
  it('cpu: socket from the series path, cores/threads/TDP from the block', () => {
    const s = alzaSpecs('cpu', P + 'Procesory|AMD|Ryzen 9000', 'AMD Ryzen 5 9600X', '6 / 12 Počet jader + počet vláken 5,4 GHz Taktovací frekvence AM5 Socket 6 / 32 MB Velikost cache Klíčové vlastnosti ... TDP 65 W znamená');
    expect(s).toMatchObject({ socket: 'AM5', cores: 6, threads: 12, tdpW: 65, memoryTypes: ['DDR5'] });
    const i = alzaSpecs('cpu', P + 'Procesory|Intel', 'Intel Core i7-12700KF', '12 / 20 Počet jader + počet vláken 5,0 GHz Taktovací frekvence Intel 1700 Socket  12 / 25 MB Velikost cache L2/L3 125 W Tepelný výkon Klíčové');
    expect(i).toMatchObject({ socket: 'LGA1700', cores: 12, threads: 20, tdpW: 125 });
    expect(i.memoryTypes).toBeUndefined();
  });
  it('case: board formats from the motherboard sentence (aliases in brackets not double counted), GPU and cooler limits', () => {
    const s = alzaSpecs('case', P + 'Skříně a zdroje|Skříně', 'Zalman P10', 'Díky podpoře desek mATX a mITX se skříň hodí. Mini Tower Velikost skříně 173 mm Max. výška chladiče CPU 384 mm Maximální délka grafické karty 1 × Počet osazených ventilátorů');
    expect(s.caseFormFactors).toEqual(['mATX', 'ITX']);
    expect(s.caseMaxCoolerMm).toBe(173);
    expect(s.caseMaxGpuMm).toBe(384);
    const t = alzaSpecs('case', P + 'Skříně a zdroje|Skříně', 'Cooler Master Elite 481', 'Do skříně budete schopni připevnit motherboard typu mATX (Micro ATX) a mITX (Mini ITX). Stylový vzhled.');
    expect(t.caseFormFactors).toEqual(['mATX', 'ITX']);
  });
  it('case without a stated format stays without one', () => {
    expect(alzaSpecs('case', P + 'Skříně a zdroje|Skříně', 'X', 'Skříň pojme šest ventilátorů.').caseFormFactors).toBeUndefined();
  });
  it('air cooler: sockets from the socket sentence, cooling capacity only when "NNN W TDP" is stated', () => {
    const s = alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'Noctua NH-D15 G2', 'Chladič CPU je určen k procesorům v socketu Intel 1150, 1151, 1155, 1200, 1700 a 1851 a v případě socketů AMD pak k AM4 a AM5. Rozměry 150 × 168 × 152 mm.');
    expect(s.coolerSockets).toEqual(expect.arrayContaining(['LGA1700', 'LGA1851', 'AM4', 'AM5']));
    expect(s.coolerHeightMm).toBeUndefined(); // dimension order is not stated: never guessed
    expect(alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'THERMALTAKE ASTRIA 400', 'Zařízení odvádí teplo s výkonem až 230 W TDP.').coolerTdpW).toBe(230);
    expect(alzaSpecs('cooler', P + 'Chlazení|Na procesory', 'X', 'Chladič.').coolerSockets).toBeUndefined();
  });
  it('ssd and psu', () => {
    expect(alzaSpecs('ssd', P + 'Disky a SSD', 'Apacer AS2280P4 512GB', '512 GB Kapacita M.2 Formát PCIe Gen3 ×4 NVMe Rozhraní 2 100 / 1 500 MB/s')).toMatchObject({ capacityGb: 512, storageInterface: 'NVMe PCIe 3.0' });
    expect(alzaSpecs('ssd', P + 'Disky a SSD', 'Apacer AS350X 256GB', '256 GB Kapacita 2,5" Formát SATA III Rozhraní 560 / 540 MB/s')).toMatchObject({ capacityGb: 256, storageInterface: 'SATA', storageFormat: '2.5"' });
    expect(alzaSpecs('psu', P + 'Skříně a zdroje|Zdroje', 'GIGABYTE P550SS ICE', '550 W Výkon ATX Formát 80 PLUS Silver Certifikace Ne Modulárnost')).toMatchObject({ psuW: 550, psuFormat: 'ATX' });
  });
});

describe('Alza classification of the new categories', () => {
  it('maps CPUs, boards, cases, air coolers and fans; leaves accessories and servers out', () => {
    expect(classifyFeedItem(P + 'Procesory|AMD|Ryzen 9000', 'AMD Ryzen 5 9600X')).toBe('cpu');
    expect(classifyFeedItem(P + 'Procesory|AMD', 'AMD Ryzen Threadripper 9970X')).toBeNull();
    expect(classifyFeedItem(P + 'Základní desky|AMD|Socket AM5|B850', 'ASUS PRIME B850M-F')).toBe('motherboard');
    expect(classifyFeedItem(P + 'Základní desky|Příslušenství', 'AKASA USB 3.1 Gen 2 Internal Adapter Cable')).toBeNull();
    expect(classifyFeedItem(P + 'Skříně a zdroje|Skříně', 'THERMALTAKE View 170 WS ARGB Black')).toBe('case');
    expect(classifyFeedItem(P + 'Skříně a zdroje|Skříně', 'Inter-Tech IPC 4U-4088-S - Rack 4U')).toBeNull();
    expect(classifyFeedItem(P + 'Skříně a zdroje|Skříně|Příslušenství|Osvětlení', 'Corsair iCUE LINK Connector Kit')).toBeNull();
    expect(classifyFeedItem(P + 'Chlazení|Na procesory', 'THERMALTAKE UX400 ARGB Black')).toBe('cooler');
    expect(classifyFeedItem(P + 'Chlazení|Do PC skříní', 'Be Quiet! Pure Wings 3 140mm PWM White')).toBe('fan');
    expect(classifyFeedItem(P + 'Chlazení|Teplovodivé pasty', 'EVOLVEO Ptero TC 1 (2g)')).toBeNull();
  });
  it('rejectGroup uses the parameters read from the feed (specs on the row)', () => {
    const base = { shop: 'alza', price: 3000_00 };
    expect(rejectGroup('motherboard', [{ ...base, title: 'ASUS PRIME B850M-F', specs: { socket: 'AM5' } }])).toBeNull();
    expect(rejectGroup('motherboard', [{ ...base, title: 'ASUS PRIME B850M-F' }])).toBe('chybí socket');
    expect(rejectGroup('case', [{ ...base, title: 'X', specs: { caseFormFactors: ['ATX'] } }])).toBeNull();
    expect(rejectGroup('cooler', [{ ...base, title: 'X', specs: { coolerTdpW: 230 } }])).toBeNull();
    expect(rejectGroup('cooler', [{ ...base, title: 'X' }])).toBe('chybí patice nebo chladicí výkon');
  });
});
