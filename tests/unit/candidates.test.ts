import { describe, expect, it } from 'vitest';
import { classifyFeedItem } from '@/lib/catalog/classifyFeed';
import { bestTitle, candidateSpecs, rejectGroup } from '@/lib/catalog/candidates';

describe('classifyFeedItem', () => {
  it('maps BScom / Comfor / Tera component paths', () => {
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Grafické karty > NVIDIA', 'MSI GeForce RTX 5060 Ti 16GB')).toBe('gpu');
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > PC zdroje', 'Endorfy Vero L5 700W')).toBe('psu');
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > SSD a HDD > SSD', 'Kingston NV3 1TB M.2')).toBe('ssd');
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Operační paměti > Pro PC > DDR5', 'Kingston Fury 32GB DDR5 6000MHz')).toBe('ram');
    expect(classifyFeedItem('Elektronika | Počítače a kancelář | Počítačové komponenty | Pevné disky interní', 'Seagate BarraCuda 2TB 3.5" 7200rpm')).toBe('hdd');
    expect(classifyFeedItem('Doplňky | Komponenty | Zdroje', 'Zalman ZM600 600W')).toBe('psu');
  });
  it('drops accessories, notebook memory, UPS and anything outside the components branch', () => {
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Operační paměti > Pro notebooky > DDR4', 'Kingston 8GB DDR4 SO-DIMM')).toBeNull();
    expect(classifyFeedItem('Elektronika | Počítače a kancelář | Počítačové komponenty | Paměti', 'Kingston 8GB SO-DIMM DDR4 3200')).toBeNull();
    expect(classifyFeedItem('Elektronika | Počítače a kancelář | Počítačové komponenty | Grafické karty', 'Držák grafické karty')).toBeNull();
    expect(classifyFeedItem('Elektronika | Počítače a kancelář | Počítačové komponenty | Zdroje', 'APC Back-UPS 650VA UPS')).toBeNull();
    expect(classifyFeedItem('E-shop > Počítače a notebooky > Úložiště a média > Externí disky', 'WD Elements 2TB')).toBeNull();
    expect(classifyFeedItem('E-shop > Počítače a notebooky > Servery a firemní IT > UPS a záložní zdroje > Baterie pro UPS', 'Baterie 12V 7Ah')).toBeNull();
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Chlazení > Teplovodivé pasty', 'Arctic MX-6 4g')).toBeNull();
    expect(classifyFeedItem('Elektronika | Počítače a kancelář | Počítačové komponenty | Základní desky', 'PremiumCord kabel napájecí')).toBeNull();
  });
  it('only liquid coolers from the cooling branch', () => {
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Chlazení > Vodní chlazení', 'Endorfy Navis F360 ARGB')).toBe('aio');
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > Chlazení > Na procesory', 'Cooler Master Hyper 212')).toBeNull();
  });
});

describe('candidateSpecs', () => {
  it('reads only what the name literally states', () => {
    expect(candidateSpecs('gpu', 'GIGABYTE GeForce RTX 5060 Ti WINDFORCE OC 16GB')).toMatchObject({ gpuChip: 'GeForce RTX 5060 Ti', vramGb: 16, gpuVendor: 'NVIDIA' });
    expect(candidateSpecs('gpu', 'GIGABYTE GeForce RTX 5060 Ti WINDFORCE OC').vramGb).toBeUndefined();
    expect(candidateSpecs('ssd', 'Kingston NV3 1TB M.2 NVMe PCIe 4.0 2280')).toMatchObject({ capacityGb: 1000, storageType: 'SSD', storageInterface: 'NVMe', storageFormat: 'M.2 2280' });
    expect(candidateSpecs('hdd', 'WD Blue 500GB 3.5" SATA')).toMatchObject({ capacityGb: 500, storageFormat: '3.5"' });
    expect(candidateSpecs('ssd', 'Disk 512GB / 1TB kit').capacityGb).toBeUndefined();
    expect(candidateSpecs('psu', 'Endorfy Vero L5 Bronze 700W').psuW).toBe(700);
    expect(candidateSpecs('psu', 'Zdroj 80 PLUS 500W / 600W').psuW).toBeUndefined();
    expect(candidateSpecs('ram', 'Kingston Fury 32GB (2x16GB) DDR5 6000MT/s CL36')).toMatchObject({ memoryType: 'DDR5', ramSpeedMts: 6000, ramCl: 36 });
    expect(candidateSpecs('aio', 'Arctic Liquid Freezer III 360 A-RGB').radiatorMm).toBe(360);
  });
});

describe('rejectGroup / bestTitle', () => {
  const rows = (a: [string, string, number][]) => a.map(([shop, title, price]) => ({ shop, title, price }));
  it('needs two shops, agreeing names and sane prices', () => {
    expect(rejectGroup('gpu', rows([['bscom', 'MSI RTX 5060 8GB', 9000_00]]))).toBe('jen jeden obchod');
    expect(rejectGroup('gpu', rows([['bscom', 'MSI RTX 5060 8GB', 9000_00], ['tera', 'MSI GeForce RTX 5060 Ti 16GB', 9100_00]]))).toMatch(/odporují/);
    expect(rejectGroup('gpu', rows([['bscom', 'MSI RTX 5060 8GB', 3000_00], ['tera', 'MSI GeForce RTX 5060 8GB', 9100_00]]))).toBe('ceny se příliš liší');
    expect(rejectGroup('gpu', rows([['bscom', 'MSI RTX 5060 8GB', 9000_00], ['tera', 'MSI GeForce RTX 5060 8GB', 9100_00]]))).toBeNull();
  });
  it('prefers the capitalised title', () => {
    expect(bestTitle([{ title: 'chladič cooler master x dream' }, { title: 'Cooler Master X Dream i117' }]).title).toBe('Cooler Master X Dream i117');
  });
});

describe('server parts', () => {
  it('drops OEM server drives and SAS disks', () => {
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > SSD a HDD > 3.5" HDD', 'Dell/2TB/HDD/3.5"/SATA/7200 RPM/1R')).toBeNull();
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > SSD a HDD > 3.5" HDD', 'Seagate Exos/4TB/HDD/3.5"/SAS/7200 RPM')).toBeNull();
    expect(classifyFeedItem('E-shop > Počítače a notebooky > PC komponenty > SSD a HDD > 3.5" HDD', 'Seagate BarraCuda/2TB/HDD/3.5"/SATA/7200 RPM')).toBe('hdd');
  });
});
