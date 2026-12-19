// Category of an item from an OFFERS shop's Google feed (BScom "E-shop > Počítače a notebooky > PC komponenty > …",
// Comfor "Elektronika | Počítače a kancelář | Počítačové komponenty | …", Tera "Doplňky | Komponenty | …").
// These feeds carry no technical parameters, so only categories whose defining parameter is literally in the product name
// can become catalog products on their own (see candidates.ts): GPU, SSD, HDD, RAM, PSU, AIO. Everything unclear returns null.
// Shops also misfile accessories (a power extension cable under "Základní desky"), so the name has to agree with the path.
import type { CategoryKey } from './categories';
import { pathParts } from './classify';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** OEM server parts (Dell/HPE drives, SAS, 10K/15K rpm) are not desktop components. */
const OEM_SERVER = /^(dell|hpe|hp|lenovo|fujitsu|supermicro|cisco|ibm|netapp)\b|\bsas\b|\b(10|15)k\b|\bhot-?swap\b|enterprise|\bu\.2\b|\bexos\b|ultrastar|\bwd(\d+\w*)? gold\b|\bdc ?\d{3,4}m?\b|\bsedc\b|renegade pro|\bcudimm\b|\becc\b|\b[rl]?r?dimm\b|registered|workstation ram|\b1u\b|\bflex\b/;

export type FeedCategory = Extract<CategoryKey, 'gpu' | 'ssd' | 'hdd' | 'ram' | 'psu' | 'aio' | 'cpu' | 'motherboard' | 'case' | 'cooler' | 'fan'>;

const NOT_DESKTOP = /notebook|laptop|so-?dimm|server|serverov|\bnas\b|synology|qnap|raspberry|konzol|\bups\b|\bpoe\b|extern|prenosn|portable|\busb\b|box\b|rámeč|ramec|adapter|redukce|kabel|cable/;

/** Desktop (not notebook) memory is certain only when the shop's own path says so (BScom "Operační paměti > Pro PC"). */
export const pathSaysDesktopRam = (path: string) => /pro pc/.test(pathParts(path).join(' / '));

/** Alza files desktop memory straight under "Komponenty | Paměti | DDR4/DDR5" (notebook and server memory sit in "Pro notebooky/servery"). */
export function alzaPathSaysDesktopRam(path: string): boolean {
  const parts = pathParts(path);
  const at = parts.indexOf('komponenty');
  return at > 0 && parts[at - 1] === 'pocitace a notebooky' && parts[at + 1] === 'pameti' && /^ddr[45]$/.test(parts[at + 2] ?? '') && parts.length === at + 3;
}

export function classifyFeedItem(path: string, title: string): FeedCategory | null {
  const parts = pathParts(path);
  const leaf = parts[parts.length - 1] ?? '';
  const t = fold(title);
  // Only the computer-components branch of a shop; UPS batteries, laptop parts, flash drives, memory cards stay out.
  const at = parts.findIndex((x) => /^(pc komponenty|pocitacove komponenty|komponenty)$/.test(x));
  if (at < 0) return null;
  const isAlza = parts[at] === 'komponenty' && parts[at - 1] === 'pocitace a notebooky'; // BScom has "PC komponenty" under the same parent
  const all = parts.slice(at + 1).join(' / '); // below the components node: "notebooky" in the shop's top path must not matter
  if (/prislusenstvi|servery|\bups\b|zalozni zdroje|notebook/.test(all)) return null;

  if (parts.includes('graficke karty')) return /drzak|holder|bracket|kabel|cable|podpera|support|riser|chladic|vodnik|waterblock|\bai box\b|egpu/.test(t) || /externi/.test(all) ? null : 'gpu';

  if (OEM_SERVER.test(t) && !parts.includes('graficke karty') && !/chlazeni|chladice/.test(all)) return null;

  // Alza ("Počítače a notebooky | Komponenty | …"): its paths are exact, so CPUs, boards, cases, air coolers and case fans can be told apart.
  // Their parameters are read by alzaSpecs() from the path and the labelled block of the description; accessories sit in "Příslušenství" nodes.
  if (isAlza) {
    const top = parts[at + 1];
    const sub = parts[at + 2];
    const depth = parts.length - at;
    if (top === 'procesory') return /ryzen|core|athlon|pentium|celeron/.test(t) && !/threadripper|epyc|xeon|chlad|cooler|nalepk|sticker/.test(t) ? 'cpu' : null;
    if (top === 'zakladni desky') return /\btpm\b|kabel|cable|adapter|redukce|riser/.test(t) ? null : 'motherboard';
    if (top === 'skrine a zdroje' && sub === 'skrine' && depth === 3) return /rack|\b[1-6]u\b|server|\bnas\b|hot-?swap|zaslepk|kit\b/.test(t) ? null : 'case';
    if (top === 'chlazeni' && sub === 'na procesory' && depth === 3) return /pasta|paste|podlozk|pad\b|drzak|bracket|montaz|mounting|backplate|vodni|\baio\b/.test(t) ? null : 'cooler';
    if (top === 'chlazeni' && sub === 'do pc skrini' && depth === 3) return /\b(80|92|120|140|200) ?mm\b/.test(t) && !/controller|hub\b|kabel|cable|adapter|filtr|filter|mrizk|grill|prodluz/.test(t) ? 'fan' : null;
  }

  if (leaf === 'pc zdroje' || leaf === 'zdroje' || leaf === 'napajeci zdroje') return /\bups\b|kabel|cable|adapter|injector|prodluz|redukce|server|redundant|hot-?swap|\bpoe\b|nabijec|notebook|laptop/.test(t) ? null : 'psu';

  if (/(^|\/ )(operacni )?pameti( \/|$)/.test(all) && !/pro notebooky/.test(all)) {
    if (NOT_DESKTOP.test(t)) return null;
    return /\bddr[345]\b/.test(t) ? 'ram' : null;
  }

  // Storage: BScom splits "SSD" / `3.5" HDD`; Comfor and Tera mix both under one disks node, so the name decides.
  if (!/chlazeni/.test(all) && (/ssd a hdd|pevne disky|pevny disk|disky a ssd/.test(all) || /ssd|hdd/.test(leaf))) {
    if (NOT_DESKTOP.test(t) || /pevne disky externi|externi/.test(all)) return null;
    const ssd = /\bssd\b|\bnvme\b|\bm\.?2\b/.test(t);
    const hdd = /\bhdd\b|\b(5400|7200) ?(rpm|ot)|barracuda|ironwolf|skyhawk|wd (blue|red|purple|black|gold)|toshiba (p300|n300|x300)|\b3[.,]5"?\b/.test(t);
    if (ssd && !hdd) return 'ssd';
    if (hdd && !ssd) return 'hdd';
    if (leaf === 'ssd') return 'ssd';
    // Alza: SSDs sit directly under "Disky a SSD" (HDDs under "Interní | HDD", external drives under "Externí"), names often carry only brand, model and capacity
    if (leaf === 'disky a ssd' && isAlza && /(?<![\d.,])\d{1,4}(?:[.,]\d)?\s?(tb|gb)\b/.test(t) && !/enterprise|\bdc\d/.test(t)) return 'ssd';
    return null;
  }

  if (/chlazeni|chladice/.test(all)) {
    // water cooling only; air coolers have no socket/TDP in the name, so they stay with the Smarty catalog
    if (NOT_DESKTOP.test(t) || /pasta|paste|podlozk|do skrini|ventilator|\bfan\b/.test(t)) return null;
    return leaf === 'vodni chlazeni' || /\baio\b|vodni chlazeni|liquid|kapalin|\b(240|280|360|420)\b.*(mm|argb|rgb)|(mm|argb|rgb).*\b(240|280|360|420)\b/.test(t) ? 'aio' : null;
  }
  return null;
}
