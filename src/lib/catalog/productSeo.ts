import { formatCzk } from '@/lib/pricing';
import { CAT } from './categories';
import { NA, specRows } from './specLabels';
import type { Product } from '@/types/catalog';

const clean = (s: string) => s.replace(/[®™]/g, '').replace(/\s+/g, ' ').trim();
const compact = (p: Product) =>
  clean(p.name)
    .replace(
      /^(grafická karta|herní monitor|základní deska|procesor|operační paměť|pevný disk|počítačová skříň|napájecí zdroj|herní klávesnice|herní myš)\s+/i,
      '',
    )
    .replace(/\b(nvidia geforce|geforce)(?= RTX)/gi, '')
    .replace(/\b(amd radeon|radeon)(?= RX)/gi, '')
    .replace(/\s+/g, ' ')
    .trim() || clean(p.name);
function proposed(p: Product) {
  const raw = clean(p.name);
  const price = p.offers[0]?.price;
  const start = raw.length > 40 ? compact(p) : raw;
  if (price) {
    const value = formatCzk(price);
    const variants = [
      ...(p.cat === 'cpu' && p.specs.socket ? [start + ' od ' + value + ' | Patice a desky'] : []),
      start + ' od ' + value + ' | Parametry',
      start + ' od ' + value,
    ];
    for (const text of variants) if (text.length <= 60) return text;
  }
  if (start.length <= 60) return start;
  // Prefer a complete model over chopping a part number. Remove only trailing feed descriptions.
  const core = start.split(/, | \| | - (?:[0-9]+[.,]?\d* (?:Hz|W)|barva |rozměry )/i)[0]!;
  if (core.length >= 16 && core.length <= 60 && /\d/.test(core)) return core;
  return start;
}
export function productTitles(items: Product[]) {
  const choices = new Map<string, string>();
  const seen = new Set<string>();
  for (const p of items) {
    let candidate = proposed(p);
    if (seen.has(candidate)) candidate = clean(p.name);
    if (seen.has(candidate)) candidate += ' | ' + (p.eans[0] ?? p.id);
    if (seen.has(candidate)) candidate += ' ' + p.id;
    seen.add(candidate);
    choices.set(p.id, candidate);
  }
  return choices;
}
export function productDescription(p: Product) {
  const name = compact(p);
  const price = p.offers[0]?.price;
  const shops = new Set(p.offers.map((x) => x.shop)).size;
  const model = p.params.find(([k, v]) => /^(mpn|kód výrobce|part number)$/i.test(k) && v.length < 45)?.[1];
  const lead =
    name.length <= 84 ? name : model && p.brand ? [CAT[p.cat].one, p.brand, model].join(' ') : name.slice(0, 85).replace(/ [^ ]*$/, '');
  const priceText = price
    ? ' od ' + formatCzk(price) + (shops > 1 ? ' ve srovnání ' + shops + ' obchodů' : '') + '.'
    : ' momentálně nemá nabídku.';
  let text = clean(lead) + priceText;
  const facts = specRows(p.cat, p.specs).filter(
    ([k, v]) => v !== NA && !name.toLowerCase().includes(v.toLowerCase()) && v.length < 36 && !k.includes('balení'),
  );
  const cta = CAT[p.cat].core ? 'Ověř kompatibilitu a porovnej ceny.' : 'Porovnej parametry a ceny v obchodech.';
  for (const [k, v] of facts) {
    const fact = ' ' + k + ' ' + v + '.';
    if (text.length + fact.length + cta.length < 157) text += fact;
    if (text.length >= 91) break;
  }
  if (text.length + cta.length < 160) text += ' ' + cta;
  if (text.length < 120 && price) text += ' Podívej se na vývoj ceny v čase.';
  return text;
}
