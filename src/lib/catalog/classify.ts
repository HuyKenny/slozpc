// Maps a shop's own category path (Heureka-style "A | B | C" or Google/Allegro "A > B > C") + params + title to our category.
// Conservative: anything not clearly a desktop PC part or peripheral returns null and is skipped.
import type { CategoryKey } from './categories';
import type { Params } from './params';

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Path segments, lower-case, without diacritics. */
export const pathParts = (path: string) => fold(path).split(/\s*[|>]\s*/).filter(Boolean);

const NOT_DESKTOP = /notebook|laptop|so-?dimm|server|serverov|nas\b|synology|qnap|raspberry|konzol/;

export function classify(path: string, title: string, p: Params): CategoryKey | null {
  const parts = pathParts(path);
  const leaf = parts[parts.length - 1] ?? '';
  const all = parts.join(' / ');
  const t = fold(title);
  if (/komponenty k notebook|servery a prislusenstvi|komponenty server/.test(all)) return null;

  if (/pocitacove komponenty/.test(all)) {
    if (leaf === 'procesory' || leaf === 'cpu') return 'cpu';
    if (leaf === 'zakladni desky') return NOT_DESKTOP.test(t) ? null : 'motherboard';
    if (leaf === 'pameti' || leaf === 'pamet ram') {
      const f = p['provedení paměti ram'];
      if ((f && /so-?dimm/i.test(f)) || NOT_DESKTOP.test(t)) return null;
      // Shops file accessories under "Paměti" too (e.g. HP Quick Release): a memory module has a DDR type.
      if (!p['typ operační paměti'] && !/\bddr[345]\b/.test(t)) return null;
      return 'ram';
    }
    if (leaf === 'graficke karty') return 'gpu';
    if (leaf === 'zdroje' || leaf === 'napajeci zdroje') return /redundant|hot-?swap|server/.test(t) ? null : 'psu';
    if (leaf === 'pc skrine' || leaf === 'pocitacove skrine') return 'case';
    if (leaf === 'ventilatory do pc') return /filtr|prachov|mrizk/.test(t) ? null : 'fan';
    if (leaf === 'chladice') {
      const type = fold(p['typ chladiče procesoru'] ?? '');
      const forWhat = fold(p['určeno pro'] ?? '');
      if (type === 'vodni') return 'aio';
      if (type === 'vzduchovy') return 'cooler';
      if (forWhat && forWhat !== 'procesory') return null;
      // Smarty lists case fans under "Chladiče" without "Typ chladiče procesoru": a 25 mm thick single fan is a fan.
      if (/ventilator|\bfan\b|\bp1[24]0\b|\bf1[24]0\b/.test(t) && !/chladic procesoru|cpu cooler/.test(t)) return 'fan';
      return null;
    }
    if (leaf === 'pevne disky interni') {
      const ext = p['provedení disku'];
      if (ext && /extern/i.test(ext)) return null;
      const kind = p['typ uložiště'];
      if (kind === 'SSD') return 'ssd';
      if (kind === 'HDD') return /sas\b/.test(t) ? null : 'hdd';
      return null;
    }
    return null;
  }
  // Allegro (CJ) storage lives outside "Počítačové komponenty".
  if (/disky a pametove jednotky/.test(all)) {
    if (leaf === 'ssd disky') return /extern|prenosn|portable|usb/.test(t) ? null : 'ssd';
    if (leaf === 'pevne disky') return /extern|prenosn|usb/.test(t) ? null : 'hdd';
    return null;
  }
  if (/pocitace a notebooky \/ monitory$/.test(all) || (leaf === 'monitory' && !/repasovan|prislusenstvi/.test(all))) {
    // Shops occasionally file coolers or headphones under "Monitory" (seen 29. 11. 2026: DEEPCOOL AK400, ROG Kithara).
    return /chladic|cooler|sluchatk|headset|drzak|rameno/.test(t) ? null : 'monitor';
  }
  if (/klavesnice a mysi/.test(all)) {
    if (leaf === 'klavesnice') return 'keyboard';
    if (leaf === 'mysi') return 'mouse';
    return null;
  }
  if (/software \/ operacni systemy/.test(all)) return /windows|linux/.test(t) ? 'os' : null;
  if (leaf === 'sluchatka') {
    // Headsets = headphones with a microphone, connected to a computer. Phone earbuds are excluded.
    const mic = fold(p['mikrofon'] ?? '');
    const kind = fold(`${p['typ sluchátek'] ?? ''} ${p['typ sluchátek.'] ?? ''} ${p['konstrukce sluchátek'] ?? ''} ${p['konstrukce sluchátek.'] ?? ''}`);
    if (/headset|herni/.test(t) || (/^ano/.test(mic) && /naushlavov|nahlavn|okolousn|herni/.test(kind))) return 'headset';
    return null;
  }
  return null;
}
