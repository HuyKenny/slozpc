// Is this product really a part of its category? Shops file accessories next to the real parts (29. 11. 2026: a USB front-panel
// "záslepka" among PC cases, a GPU holder among graphics cards, UPS units among power supplies, fan filters among fans).
// A product stays only when it has the category's defining parameter and its name is not an accessory. Returns the reason
// for dropping it, or null when it is plausible.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

type Rule = { need: (s: Specs, name: string) => boolean; deny?: RegExp; what: string };
const RULES: Partial<Record<CategoryKey, Rule>> = {
  case: { need: (s) => !!s.caseFormFactors?.length || !!s.caseMaxGpuMm, deny: /zaslepk|rotating platform|klavesnic|keyboard|drzak|holder|filtr|filter/, what: 'formát desky nebo délka grafiky' },
  // workstation / datacentre cards (RTX PRO, RTX A-series, Quadro, Radeon PRO, Arc Pro) are not parts of a home PC build
  gpu: { need: (s, n) => !!s.gpuChip || /\b(rtx|gtx|gt \d|radeon|arc|quadro)\b/.test(n), deny: /drzak|holder|bracket|kabel|cable|podpera|support|\brtx pro\b|\brtx a\d{3,4}\b|quadro|radeon pro|arc pro|workstation/, what: 'grafický čip' },
  psu: { need: (s) => !!s.psuW, deny: /\bups\b|kabel|cable|injector|injektor|adapter|adapter|prodluz|redukce/, what: 'výkon zdroje' },
  fan: { need: (s, n) => !!s.fanMm || /\b(80|92|120|140|200) ?mm\b/.test(n), deny: /filtr|filter|uchyt|braket|bracket|odhlucn|antivibr|mrizk|grill/, what: 'velikost ventilátoru' },
  motherboard: { need: (s) => !!s.socket, deny: /\btpm\b|modul tpm/, what: 'patice' },
  ram: { need: (s) => !!s.memoryType, what: 'typ paměti' },
  cpu: { need: (s) => !!s.socket || !!s.cores, what: 'patice nebo počet jader' },
  ssd: { need: (s) => !!s.capacityGb, what: 'kapacita' },
  hdd: { need: (s) => !!s.capacityGb, what: 'kapacita' },
  cooler: { need: (s) => !!s.coolerSockets?.length || !!s.coolerTdpW || !!s.coolerHeightMm, deny: /\bpasta\b|paste|drzak|bracket/, what: 'patice nebo chladicí výkon' },
  aio: { need: (s) => !!s.radiatorMm || !!s.coolerSockets?.length || !!s.coolerTdpW, what: 'radiátor nebo patice' },
  monitor: { need: (s) => !!s.screenInch || !!s.resolution, deny: /chladic|cooler|sluchatk|headset/, what: 'úhlopříčka nebo rozlišení' },
};

export function implausible(cat: CategoryKey, specs: Specs, name: string): string | null {
  const r = RULES[cat];
  if (!r) return null;
  const n = fold(name);
  if (r.deny?.test(n)) return 'příslušenství podle názvu';
  if (!r.need(specs, n)) return `chybí ${r.what}`;
  return null;
}
