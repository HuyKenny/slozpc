import { describe, expect, it } from 'vitest';
import { alzaPathSaysDesktopRam, classifyFeedItem } from '@/lib/catalog/classifyFeed';
import { bestTitle, candidateSpecs, cleanTitle, modelTokens, rejectGroup, sameModel } from '@/lib/catalog/candidates';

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
    expect(candidateSpecs('ssd', 'Kingston NV3 1TB M.2 NVMe PCIe 4.0 2280')).toMatchObject({ capacityGb: 1000, storageType: 'SSD', storageInterface: 'NVMe PCIe 4.0', storageFormat: 'M.2 2280' });
    expect(candidateSpecs('hdd', 'WD Blue 500GB 3.5" SATA')).toMatchObject({ capacityGb: 500, storageFormat: '3.5"' });
    expect(candidateSpecs('ssd', 'Disk 512GB / 1TB kit').capacityGb).toBeUndefined();
    expect(candidateSpecs('psu', 'Endorfy Vero L5 Bronze 700W').psuW).toBe(700);
    expect(candidateSpecs('psu', 'Zdroj 80 PLUS 500W / 600W').psuW).toBeUndefined();
    expect(candidateSpecs('ram', 'Kingston Fury 32GB (2x16GB) DDR5 6000MT/s CL36')).toMatchObject({ memoryType: 'DDR5', ramSpeedMts: 6000, ramCl: 36 });
    expect(candidateSpecs('aio', 'Arctic Liquid Freezer III 360 A-RGB').radiatorMm).toBe(360);
  });
});

describe('Alza paths and solo shop', () => {
  const P = 'Počítače a notebooky|Komponenty|';
  it('classifies Alza component paths', () => {
    expect(classifyFeedItem(P + 'Grafické karty|NVIDIA|GeForce RTX|GF RTX 50xx|RTX 5070', 'GIGABYTE GeForce RTX 5070 GAMING OC 12G')).toBe('gpu');
    expect(classifyFeedItem(P + 'Grafické karty|Externí', 'GIGABYTE AORUS RTX 5090 AI BOX')).toBeNull();
    expect(classifyFeedItem(P + 'Skříně a zdroje|Zdroje', 'Be quiet! POWER ZONE 2 1000W')).toBe('psu');
    expect(classifyFeedItem(P + 'Paměti|DDR5', 'Kingston FURY 32GB DDR5 6000MHz CL36')).toBe('ram');
    expect(classifyFeedItem(P + 'Paměti|Pro notebooky|DDR4', 'Corsair SO-DIMM 32GB DDR4 2666MHz')).toBeNull();
    expect(classifyFeedItem(P + 'Disky a SSD', 'Samsung 990 PRO 2TB')).toBe('ssd');
    expect(classifyFeedItem(P + 'Disky a SSD|Externí', 'ADATA HD330 HDD 1TB modrý')).toBeNull();
    expect(classifyFeedItem(P + 'Disky a SSD|Interní|HDD', 'WD Red Plus 4TB')).toBe('hdd');
    expect(classifyFeedItem(P + 'Chlazení|Na disk|Na SSD', 'AXAGON CLR-M2L10 M.2 ALU Heatsink')).toBeNull();
  });
  it('desktop memory only from the Alza DDR path', () => {
    expect(alzaPathSaysDesktopRam(P + 'Paměti|DDR5')).toBe(true);
    expect(alzaPathSaysDesktopRam(P + 'Paměti|Pro notebooky|DDR4')).toBe(false);
    expect(alzaPathSaysDesktopRam(P + 'Paměti')).toBe(false);
  });
  it('a solo shop may publish a product on its own, but still needs the defining parameters', () => {
    expect(rejectGroup('psu', [{ shop: 'alza', title: 'Be quiet! POWER ZONE 2 1000W', price: 3000_00 }])).toBeNull();
    expect(rejectGroup('psu', [{ shop: 'alza', title: 'Be quiet! POWER ZONE', price: 3000_00 }])).toBe('chybí psuW');
    expect(rejectGroup('psu', [{ shop: 'bscom', title: 'Be quiet! POWER ZONE 2 1000W', price: 3000_00 }])).toBe('jen jeden obchod');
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

describe('quality gates', () => {
  const r = (shop: string, title: string, price: number, desktop?: boolean) => ({ shop, title, price, desktop });
  it('RAM: total GB must agree, so a 1x32GB name never pairs with a 64GB kit', () => {
    expect(rejectGroup('ram', [r('comfor', 'Kingston FURY Beast/DDR4/32GB/3600MHz/CL18/1x32GB/RGB/Black', 14000_00, false), r('bscom', 'Operační paměť kingston fury 64gb kit ddr4 3600mhz cl18 beast', 26000_00, true)])).toMatch(/odporují/);
    expect(rejectGroup('ram', [r('comfor', 'Patriot/DDR4/16GB/2666MHz/CL19/2x8GB', 3280_00, false), r('bscom', 'Operační paměť patriot 16gb kit ddr4 2666 mhz cl19 signature', 3431_00, true)])).toBeNull();
  });
  it('RAM needs a BScom "Pro PC" row (desktop certainty)', () => {
    expect(rejectGroup('ram', [r('comfor', 'Kingston/DDR4/8GB/3200MHz/CL22/1x8GB', 3300_00, false), r('tera', 'Kingston 8GB DDR4 3200MHz CL22', 3400_00, false)])).toMatch(/do PC/);
  });
  it('GPU needs chip and VRAM; SSD needs capacity and interface', () => {
    expect(rejectGroup('gpu', [r('comfor', 'HP NVIDIA Quadro Sync II', 24000_00), r('bscom', 'Hp quadro sync ii', 20000_00)])).toMatch(/chybí/);
    expect(rejectGroup('ssd', [r('comfor', 'GIGABYTE SSD/1TB', 3800_00), r('bscom', 'Gigabyte ssd 1tb', 3600_00)])).toMatch(/chybí storageInterface/);
  });
  it('reads GB shorthand of GPU makers and PCIe generation of SSDs', () => {
    expect(candidateSpecs('gpu', 'GIGABYTE GT 1030 Low Profile D4 2G').vramGb).toBe(2);
    expect(candidateSpecs('ssd', 'Gigabyte Gen4 4000E/500GB/SSD/M.2 NVMe').storageInterface).toBe('NVMe PCIe 4.0');
    expect(candidateSpecs('ssd', 'Kingston KC600/1TB/SSD/mSATA/5R')).toMatchObject({ storageFormat: 'mSATA', storageInterface: 'SATA' });
  });
  it('cleanTitle drops promo prefixes, soft hyphens, warranty and packaging tokens', () => {
    expect(cleanTitle('AKCE!!! - ARCTIC Liquid Freezer III Pro 240')).toBe('ARCTIC Liquid Freezer III Pro 240');
    expect(cleanTitle('GeForce RTX\u00ad 5080 WINDFORCE')).toBe('GeForce RTX 5080 WINDFORCE');
    expect(cleanTitle('Kingston KC600/256GB/SSD/2.5"/SATA/5R')).toBe('Kingston KC600 256GB SSD 2.5" SATA');
  });
  it('same model under another EAN is recognised, other variants are not', () => {
    const a = modelTokens('Kingston KC600/256GB/SSD/2.5"/SATA/5R');
    expect(sameModel(a, modelTokens('Kingston KC600 2,5" SATA 256GB'))).toBe(true);
    expect(sameModel(a, modelTokens('Kingston KC600 2,5" SATA 512GB'))).toBe(false);
    expect(sameModel(modelTokens('ASUS ROG STRIX LC III 360 ARGB LCD WHT'), modelTokens('ASUS ROG STRIX LC III 360 ARGB LCD černá'))).toBe(false);
    expect(sameModel(modelTokens('GIGABYTE RTX 3050 WINDFORCE V2/8GB/GDDR6'), modelTokens('GIGABYTE NVIDIA GeForce RTX 3050 WINDFORCE OC V2 8GB GDDR6'))).toBe(false);
  });
});

describe('user-facing gaps (audit 3. 12.)', () => {
  it('reads M.2 and ATX from names, never guesses', () => {
    expect(candidateSpecs('ssd', 'PATRIOT P320 128GB SSD M.2 NVMe').storageFormat).toBe('M.2');
    expect(candidateSpecs('ssd', 'ADATA SU630 240GB SSD 2.5" SATA').storageFormat).toBe('2.5"');
    expect(candidateSpecs('psu', 'EVOLVEO/350W/ATX').psuFormat).toBe('ATX');
    expect(candidateSpecs('psu', 'Seasonic Focus SFX 650W').psuFormat).toBe('SFX');
    expect(candidateSpecs('psu', 'Corsair RM850 850W').psuFormat).toBeUndefined();
  });
  it('M.2 and M.2 2280 agree across shops, prices over 2x on cheap parts do not', () => {
    const row = (shop: string, title: string, price: number) => ({ shop, title, price, desktop: false, mpn: null });
    expect(rejectGroup('ssd', [row('a', 'X 256GB SSD M.2 NVMe', 80000), row('b', 'X 256GB SSD M.2 2280 NVMe', 90000)] as never)).toBeNull();
    expect(rejectGroup('ssd', [row('a', 'X 240GB SSD 2.5" SATA', 45100), row('b', 'X 240GB SSD 2.5" SATA', 100400)] as never)).toMatch(/ceny/);
  });
  it('cleanTitle cuts a long marketing tail', () => {
    expect(cleanTitle('ARCTIC Liquid Freezer III Pro 280 (Black) - All-in-One CPU Water Cooler with 280mm radiator')).toBe('ARCTIC Liquid Freezer III Pro 280 (Black)');
    expect(cleanTitle('Seagate IronWolf - 8TB')).toBe('Seagate IronWolf - 8TB');
  });
});
