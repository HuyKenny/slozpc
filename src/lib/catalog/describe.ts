// Product description written from the product's own parameters (Kenny 29. 11. 2026: "products always miss a description").
// Shop descriptions are not republished (copyright, duplicate content). Every sentence states only values present in the specs;
// a missing value drops the sentence, nothing is estimated. Counts of matching parts come from the live catalog.
import type { Product, Specs } from '@/types/catalog';

const n = (x: number) => x.toLocaleString('cs-CZ');
/** Czech plural: 1 jádro, 2–4 jádra, 5+ jader. */
export const pl = (x: number, one: string, few: string, many: string) => `${n(x)} ${x === 1 ? one : x >= 2 && x <= 4 ? few : many}`;
const list = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} a ${xs[xs.length - 1]}`);
const inch = (x: string) => x.replace(/(\d)\.(\d)/g, '$1,$2');
const cap = (gb: number) => (gb >= 1000 ? `${n(Math.round((gb / 1000) * 10) / 10)} TB` : `${n(gb)} GB`);
const sentence = (...parts: (string | false | null | undefined | 0)[]) => {
  const t = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return t ? (/[.!?]$/.test(t) ? t : `${t}.`) : '';
};

export interface DescribeCtx {
  /** all products of the catalog (for "fits N cases" style counts); omit to skip the counts */
  all?: Product[];
}

const count = (all: Product[] | undefined, f: (p: Product) => boolean) => (all ? all.filter((p) => p.offers.length && f(p)).length : 0);

function cpu(p: Product, s: Specs, c: DescribeCtx): string[] {
  const out = [
    sentence(
      `${p.name} je procesor`,
      s.socket && `pro patici ${s.socket}`,
      s.cores && s.threads && `s ${pl(s.cores, 'jádrem', 'jádry', 'jádry')} a ${pl(s.threads, 'vláknem', 'vlákny', 'vlákny')}`,
      s.tdpW && `a TDP ${n(s.tdpW)} W`,
    ),
    s.igpu === true ? sentence(`Má integrovanou grafiku${s.igpuName ? ` (${s.igpuName})` : ''}, takže počítač obraz zobrazí i bez samostatné grafické karty`) : '',
    s.igpu === false ? sentence('Integrovanou grafiku nemá: sestava s ním potřebuje samostatnou grafickou kartu') : '',
    s.memoryTypes?.length ? sentence(`Podporuje operační paměti ${list(s.memoryTypes)}`) : '',
    s.coolerIncluded === true ? sentence('Chladič je součástí balení') : s.coolerIncluded === false ? sentence('Chladič v balení není, je potřeba ho dokoupit') : '',
  ];
  const mb = count(c.all, (x) => x.cat === 'motherboard' && !!s.socket && x.specs.socket === s.socket);
  if (mb) out.push(sentence(`V katalogu najdeš ${pl(mb, 'desku', 'desky', 'desek')} s paticí ${s.socket}. Před nákupem ověř přesný model procesoru a požadovanou verzi BIOSu v seznamu podporovaných CPU výrobce desky`));
  return out;
}

function gpu(p: Product, s: Specs, c: DescribeCtx): string[] {
  const out = [
    sentence(`${p.name} je grafická karta`, s.gpuChip && `s čipem ${s.gpuChip}`, s.vramGb && `a ${n(s.vramGb)} GB grafické paměti`),
    s.gpuPcie ? sentence(`Do základní desky se připojuje přes ${s.gpuPcie}`) : '',
    s.gpuPower ? sentence(s.gpuPower === 'none' ? 'Nepotřebuje přídavné napájení ze zdroje' : `Přídavné napájení: ${s.gpuPower}`) : '',
    s.boardPowerW ? sentence(`Oficiální příkon karty s tímto čipem je podle výrobce čipu ${n(s.boardPowerW)} W`) : '',
    s.gpuRecommendedPsuW ? sentence(`Doporučený zdroj má mít alespoň ${n(s.gpuRecommendedPsuW)} W`) : '',
  ];
  if (s.gpuLengthMm) {
    const fit = count(c.all, (x) => x.cat === 'case' && !!x.specs.caseMaxGpuMm && x.specs.caseMaxGpuMm >= s.gpuLengthMm!);
    out.push(
      sentence(
        `Karta je dlouhá ${n(s.gpuLengthMm)} mm${s.gpuSlots ? ` a zabírá ${pl(s.gpuSlots, 'slot', 'sloty', 'slotů')}` : ''}${fit ? ':' : ''}`,
        fit ? `vejde se do ${pl(fit, 'skříně', 'skříní', 'skříní')} z našeho srovnání, u kterých výrobce uvádí maximální délku grafiky` : '',
      ),
    );
  }
  return out;
}

function motherboard(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je základní deska`, s.formFactor && `formátu ${s.formFactor}`, s.socket && `pro procesory s paticí ${s.socket}`, s.chipset && `s čipovou sadou ${s.chipset}`),
    s.memorySlots && s.memoryType ? sentence(`Má ${pl(s.memorySlots, 'slot', 'sloty', 'slotů')} pro paměti ${s.memoryType}${s.maxMemoryGb ? ` s kapacitou až ${n(s.maxMemoryGb)} GB` : ''}`) : '',
    s.m2Slots != null || s.sataPorts != null
      ? sentence('Disky připojíš do', list([s.m2Slots != null ? pl(s.m2Slots, 'slotu M.2', 'slotů M.2', 'slotů M.2') : '', s.sataPorts != null ? pl(s.sataPorts, 'portu SATA', 'portů SATA', 'portů SATA') : ''].filter(Boolean)))
      : '',
    s.wifi === true ? sentence('Wi-Fi je přímo na desce') : s.wifi === false ? sentence('Wi-Fi na desce není: připojení kabelem, nebo přes přídavnou kartu') : '',
    s.cpuGenerations?.length ? sentence(`Podporované generace procesorů: ${list(s.cpuGenerations.slice(0, 6).map((g) => g.replace(/\s*-\s*/, ' ')))}`) : '',
  ];
}

function ram(p: Product, s: Specs): string[] {
  return [
    sentence(
      `${p.name} je operační paměť`,
      s.memoryType,
      s.ramModules && s.ramModuleGb ? `v sadě ${s.ramModules} × ${n(s.ramModuleGb)} GB` : '',
      s.ramTotalGb && `(celkem ${n(s.ramTotalGb)} GB)`,
      s.ramSpeedMts && `s rychlostí ${n(s.ramSpeedMts)} MT/s`,
      s.ramCl && `a časováním CL${s.ramCl}`,
    ),
    s.ramProfiles?.length ? sentence(`Podporuje profily ${list(s.ramProfiles)}: uvedenou rychlost zapneš jedním přepínačem v BIOSu`) : '',
    s.ramFormat === 'SO-DIMM' ? sentence('Moduly SO-DIMM jsou pro notebooky a mini PC, do běžné základní desky stolního počítače nepasují') : '',
    s.memoryType ? sentence(`Hodí se do základních desek s pamětí ${s.memoryType}, paměti DDR4 a DDR5 nejsou vzájemně zaměnitelné`) : '',
  ];
}

function storage(p: Product, s: Specs): string[] {
  const nvme = /nvme/i.test(s.storageInterface ?? '');
  return [
    sentence(`${p.name} je ${s.storageType === 'HDD' ? 'pevný disk' : 'SSD disk'}`, s.capacityGb && `s kapacitou ${cap(s.capacityGb)}`, s.storageFormat && `ve formátu ${inch(s.storageFormat)}`),
    s.storageInterface ? sentence(`Rozhraní: ${s.storageInterface}`) : '',
    s.readMbs ? sentence(`Uváděná rychlost sekvenčního čtení je až ${n(s.readMbs)} MB/s`) : '',
    nvme ? sentence('Potřebuje volný slot M.2 s podporou NVMe na základní desce') : /sata/i.test(s.storageInterface ?? '') && !/m\.2/i.test(s.storageFormat ?? '') ? sentence('Připojuje se kabelem SATA a napájením ze zdroje') : '',
  ];
}

function psu(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je počítačový zdroj`, s.psuW && `o výkonu ${n(s.psuW)} W`, s.psuFormat && `ve formátu ${s.psuFormat}`),
    s.psuEfficiency ? sentence(`Certifikace účinnosti: ${s.psuEfficiency}`) : '',
    s.psuModular ? sentence(/^ne$/i.test(s.psuModular) ? 'Kabely jsou pevně připojené (nemodulární zdroj)' : /částečně|semi/i.test(s.psuModular) ? 'Kabeláž je částečně modulární' : /plně|full/i.test(s.psuModular) ? 'Kabeláž je plně modulární: připojíš jen kabely, které potřebuješ' : `Kabeláž: ${s.psuModular}`) : '',
    s.psu16pin ? sentence(`Má ${pl(s.psu16pin, 'konektor', 'konektory', 'konektorů')} 12V-2x6 / 12VHPWR (16 pin) pro nové grafické karty`) : '',
    s.psu8pin ? sentence(`Pro grafiku nabízí ${pl(s.psu8pin, 'konektor', 'konektory', 'konektorů')} PCIe 8 pin`) : '',
    s.psuLengthMm ? sentence(`Délka zdroje je ${n(s.psuLengthMm)} mm`) : '',
  ];
}

function pcCase(p: Product, s: Specs): string[] {
  return [
    sentence(`${p.name} je PC skříň`, s.caseSize && `(${s.caseSize})`, s.caseFormFactors?.length && `pro základní desky ${list(s.caseFormFactors)}`),
    s.caseMaxGpuMm || s.caseMaxCoolerMm
      ? sentence('Pojme', list([s.caseMaxGpuMm ? `grafickou kartu dlouhou až ${n(s.caseMaxGpuMm)} mm` : '', s.caseMaxCoolerMm ? `chladič procesoru vysoký až ${n(s.caseMaxCoolerMm)} mm` : ''].filter(Boolean)))
      : '',
    s.caseRadiatorsMm?.length ? sentence(`Vodní chlazení: radiátory ${list(s.caseRadiatorsMm.map((x) => `${x} mm`))}`) : '',
    s.caseFansIncluded ? sentence(`V balení ${s.caseFansIncluded === 1 ? 'je' : 'jsou'} ${pl(s.caseFansIncluded, 'ventilátor', 'ventilátory', 'ventilátorů')}`) : '',
  ];
}

function cooler(p: Product, s: Specs): string[] {
  const aio = s.coolerType === 'aio' || p.cat === 'aio';
  return [
    sentence(`${p.name} je ${aio ? 'vodní chlazení procesoru (AIO)' : 'vzduchový chladič procesoru'}`, aio && s.radiatorMm && `s radiátorem ${n(s.radiatorMm)} mm`, !aio && s.coolerHeightMm && `vysoký ${n(s.coolerHeightMm)} mm`),
    s.coolerTdpW ? sentence(`Uváděný chladicí výkon je až ${n(s.coolerTdpW)} W TDP`) : '',
    s.coolerSockets?.length ? sentence(`Podporované patice: ${list(s.coolerSockets.slice(0, 10))}`) : '',
    !aio && s.coolerHeightMm ? sentence('Před nákupem ověř, že skříň pojme chladič této výšky (konfigurátor to zkontroluje)') : '',
  ];
}

const simple: Partial<Record<Product['cat'], (p: Product, s: Specs) => string[]>> = {
  fan: (p, s) => [sentence(`${p.name} je ${s.fanCount && s.fanCount > 1 ? `sada ${pl(s.fanCount, 'ventilátoru', 'ventilátorů', 'ventilátorů')}` : 'ventilátor do skříně'}`, s.fanMm && `o velikosti ${n(s.fanMm)} mm`)],
  monitor: (p, s) => [
    sentence(`${p.name} je monitor`, s.screenInch && `s úhlopříčkou ${String(s.screenInch).replace('.', ',')}"`, s.resolution && `a rozlišením ${s.resolution}`),
    s.refreshHz || s.panel ? sentence(list([s.refreshHz ? `Obnovovací frekvence ${n(s.refreshHz)} Hz` : '', s.panel ? `panel ${s.panel}` : ''].filter(Boolean))) : '',
  ],
  keyboard: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrátová' : s.wireless === false ? 'drátová' : ''} klávesnice k počítači`)],
  mouse: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrátová' : s.wireless === false ? 'drátová' : ''} počítačová myš`)],
  headset: (p, s) => [sentence(`${p.name} je ${s.wireless === true ? 'bezdrátový' : s.wireless === false ? 'drátový' : ''} headset (sluchátka s mikrofonem)`)],
};

const SKIP_PARAM = /^(základní barva|barva kláves|vhodné pro|určeno pro|ean|kód|záruka|hmotnost balení)/i;
/** "Podle údajů obchodu: …" from the shop's raw parameters (deduplicated, at most 6). */
function fromParams(p: Product): string {
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const [k, v] of p.params) {
    const key = k.replace(/\s*\((?!max|min)[^)]{1,8}\)\s*|\.$/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const dupe = `${key.split(' ')[0]}=${v.toLowerCase()}`;
    if (!v || SKIP_PARAM.test(key) || seen.has(key) || seen.has(dupe) || v.length > 60 || /^ne$/i.test(v)) continue;
    seen.add(key).add(dupe);
    const val = /^ano$/i.test(v) ? 'ano' : /^\p{Lu}\p{Ll}/u.test(v) ? v.charAt(0).toLowerCase() + v.slice(1) : v;
    parts.push(`${key} ${val}`);
    if (parts.length >= 6) break;
  }
  return parts.length >= 2 ? sentence(`Podle údajů obchodu: ${parts.join(', ')}`) : '';
}

/** Paragraph(s) describing the product from its specs. Empty array when there is nothing factual to say. */
export function describe(p: Product, c: DescribeCtx = {}): string[] {
  const s = p.specs;
  const lines =
    p.cat === 'cpu' ? cpu(p, s, c)
    : p.cat === 'gpu' ? gpu(p, s, c)
    : p.cat === 'motherboard' ? motherboard(p, s)
    : p.cat === 'ram' ? ram(p, s)
    : p.cat === 'ssd' || p.cat === 'hdd' ? storage(p, s)
    : p.cat === 'psu' ? psu(p, s)
    : p.cat === 'case' ? pcCase(p, s)
    : p.cat === 'cooler' || p.cat === 'aio' ? cooler(p, s)
    : (simple[p.cat]?.(p, s) ?? []);
  let text = lines.filter((x) => x && x.length > 3);
  // only the name and the category ("X je SSD disk.") is no description: add the shop's parameters, or give up
  const thin = text.length <= 1;
  if (thin) {
    const extra = fromParams(p);
    if (extra) text = [...text, extra];
    else if (!text.length || !/\d/.test(text[0]!.replace(p.name, ''))) return [];
  }
  // two paragraphs: what it is, then compatibility / details
  return text.length > 2 ? [text.slice(0, 2).join(' '), text.slice(2).join(' ')] : text.length ? [text.join(' ')] : [];
}
