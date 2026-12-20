// Parameters read LITERALLY from the one-line technical description of a wholesaler feed (BScom: "AMD B550, socket AMD AM4, 4× DDR4,
// 4× SATA III, 2× M.2, formát mATX …"). Used only to fill gaps of products that another shop defines (src/lib/catalog/enrich.ts);
// the primary source always wins. A value that is not stated, or outside a physical range, stays undefined.
import type { CategoryKey } from './categories';
import type { Specs } from '@/types/catalog';

const sp = (s: string) => s.replace(/ | /g, ' ').replace(/\s+/g, ' ');
const num = (s: string | undefined) => (s ? Number(s.replace(',', '.')) : NaN);
const within = (n: number, lo: number, hi: number) => (Number.isFinite(n) && n >= lo && n <= hi ? n : undefined);

export function textSpecs(cat: CategoryKey, rawDescription: string): Specs {
  const d = sp(rawDescription);
  const s: Specs = {};
  const set = <K extends keyof Specs>(k: K, v: Specs[K] | undefined) => {
    if (v !== undefined) s[k] = v;
  };
  switch (cat) {
    case 'motherboard': {
      set('m2Slots', within(num(/(?<!\w)(\d)\s?[×x]\s?M\.2(?!\w)/i.exec(d)?.[1]), 1, 8));
      set('sataPorts', within(num(/(?<!\w)(\d)\s?[×x]\s?SATA(?!\w)/i.exec(d)?.[1]), 1, 12));
      break;
    }
    case 'psu': {
      set('psuLengthMm', within(num(/(?<!\w)(?:hloubka|délka)\s?(\d{3})\s?mm/i.exec(d)?.[1]), 100, 260));
      break;
    }
    case 'case': {
      set('caseMaxCoolerMm', within(num(/max\. výška chladiče\s?(\d{2,3}(?:[.,]\d)?)\s?mm/i.exec(d)?.[1]), 40, 220));
      set('caseMaxGpuMm', within(num(/max\. délka grafické karty\s?(\d{3})\s?mm/i.exec(d)?.[1]), 100, 600));
      set('caseMaxPsuMm', within(num(/délka zdroje\s?(\d{3})\s?mm/i.exec(d)?.[1]), 100, 400));
      break;
    }
    case 'ssd': {
      const r = /(?<!\w)čtení\s?(?:až\s?)?(\d[\d ]{2,5}?)\s?MB\/s/i.exec(d)?.[1];
      set('readMbs', within(num(r?.replace(/\s/g, '')), 100, 15000));
      break;
    }
    default:
      break;
  }
  return s;
}
