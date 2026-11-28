// Product matching: decides whether a shop offer is the same product as a catalog product.
// Order of trust: EAN/GTIN > MPN > brand + exact model. Similar names alone never merge two products.
// Every match carries a confidence and the identifiers used; uncertain matches go to the manual review queue.

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** GTIN-8/12/13/14 -> canonical 13-digit EAN (or 8 for EAN-8). Returns null for invalid check digits. */
export function normEan(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, '');
  if (d.length < 8 || d.length > 14) return null;
  if (d.length !== 8) d = d.replace(/^0+/, '').padStart(13, '0');
  if (d.length > 13) return null;
  const digits = d.split('').map(Number);
  const check = digits.pop()!;
  const sum = digits.reverse().reduce((a, n, i) => a + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check ? d : null;
}

/** Tokens that distinguish variants of the same model line. Two titles with conflicting tokens are never the same product. */
export interface VariantKey {
  suffixes: string[]; // ti, super, xt, xtx, gre, x3d, k, kf, f …
  capacities: string[]; // "16gb", "2tb"
  pack: 'box' | 'tray' | null;
  ddr: 'ddr4' | 'ddr5' | null;
  used: boolean;
  bundle: boolean;
  wattage: string | null;
  /** Model codes as prefix → digits, e.g. "gx-750" → gx:750, "SN850X" → sn:850x, "CL30" → cl:30. */
  codes: Record<string, string>;
}

// Prefixes that describe interfaces/standards rather than the model itself.
const CODE_SKIP = new Set(['ddr', 'pcie', 'usb', 'am', 'lga', 'gen', 'rtx', 'rx', 'gtx', 'arc', 'i', 'x', 'm', 'v', 'ax', 'be', 'tb', 'gb', 'mb', 'w', 'hz', 'mm', 'rgb', 'argb', 'pwm', 'atx', 'sata', 'nvme', 'hdmi', 'dp', 'wifi', 'ac', 'sfx', 'pci', 'cpu']);
function modelCodes(t: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of t.matchAll(/\b([a-z]{1,4})-?(\d{2,5}[a-z]{0,2})\b/g)) {
    const [, pre, num] = m;
    if (!pre || !num || CODE_SKIP.has(pre)) continue;
    out[pre] ??= num;
  }
  return out;
}

const GPU_SUFFIX = /\b(rtx|rx|gtx|arc)\s?[a-z]?\d{3,4}\s?(ti\s?super|ti|super|xtx|xt|gre)?\b/g;
const CPU_SUFFIX = /\b(\d{3,5})(x3d|xt|x|g|ge|kf|ks|k|f|t)?\b/g;

export function variantKey(title: string): VariantKey {
  const t = fold(title);
  // GPU model tokens win; CPU model numbers are read only for CPU titles (a GPU's "9070" must not count as a CPU model).
  const suffixes = new Set<string>([...t.matchAll(GPU_SUFFIX)].map((m) => m[0].replace(/\s+/g, '')));
  if (!suffixes.size && /\b(ryzen|core|ultra|celeron|pentium|athlon|threadripper|xeon)\b/.test(t))
    for (const m of t.matchAll(CPU_SUFFIX)) suffixes.add(`${m[1]}${m[2] ?? ''}`);
  const capacities = [...t.matchAll(/\b(\d+(?:[.,]\d+)?)\s?(gb|tb)\b/g)].map((m) => `${m[1]!.replace(',', '.')}${m[2]}`);
  const pack = /\b(tray|oem|mpk|bulk)\b/.test(t) ? 'tray' : /\bbox(ed)?\b/.test(t) ? 'box' : null;
  const ddr = /\bddr5\b/.test(t) ? 'ddr5' : /\bddr4\b/.test(t) ? 'ddr4' : null;
  const used = /\b(pouzit|bazar|repas|refurb|rozbal|second hand)/.test(t);
  const bundle = /\s\+\s|\bbundle\b|\bset\b|\bsada\b.*\b(a|s)\b.*\b(myš|mys|klavesnic)/.test(t);
  const w = t.match(/\b(\d{3,4})\s?w\b/);
  return { suffixes: [...suffixes].sort(), capacities: [...new Set(capacities)].sort(), pack, ddr, used, bundle, wattage: w?.[1] ?? null, codes: modelCodes(t) };
}

/** Returns a list of conflicts between two titles; empty = no evidence they are different variants. */
export function variantConflicts(a: string, b: string): string[] {
  const x = variantKey(a);
  const y = variantKey(b);
  const out: string[] = [];
  const both = (p: string[], q: string[]) => p.length > 0 && q.length > 0;
  if (both(x.suffixes, y.suffixes) && !x.suffixes.some((s) => y.suffixes.includes(s))) out.push(`model ${x.suffixes.join('/')} ≠ ${y.suffixes.join('/')}`);
  if (both(x.capacities, y.capacities) && !x.capacities.some((c) => y.capacities.includes(c))) out.push(`kapacita ${x.capacities.join('/')} ≠ ${y.capacities.join('/')}`);
  if (x.pack && y.pack && x.pack !== y.pack) out.push(`balení ${x.pack} ≠ ${y.pack}`);
  if (x.ddr && y.ddr && x.ddr !== y.ddr) out.push(`${x.ddr} ≠ ${y.ddr}`);
  if (x.wattage && y.wattage && x.wattage !== y.wattage) out.push(`${x.wattage} W ≠ ${y.wattage} W`);
  for (const [pre, num] of Object.entries(x.codes)) if (y.codes[pre] && y.codes[pre] !== num) out.push(`${pre}${num} ≠ ${pre}${y.codes[pre]}`);
  if (x.used !== y.used) out.push('nové ≠ použité');
  if (x.bundle !== y.bundle) out.push('samostatný produkt ≠ sada');
  return out;
}

export interface MatchResult {
  match: boolean;
  confidence: number; // 0..1
  via: 'ean' | 'mpn' | 'model' | 'none';
  reasons: string[];
  /** true = needs a human decision; the offer is not merged and goes to the review queue. */
  review: boolean;
}

export interface MatchInput {
  title: string;
  eans: string[];
  mpn?: string | null;
  price?: number; // haléře, for a sanity check
}

/** Price sanity: offers outside 0.5×–2× of the reference price are suspicious even with the same EAN (wrong listing, part, bundle). */
export const priceSane = (ref: number | undefined, p: number | undefined) => !ref || !p || (p >= ref * 0.5 && p <= ref * 2);

export function matchProduct(product: MatchInput, offer: MatchInput): MatchResult {
  const pe = new Set(product.eans.map(normEan).filter(Boolean));
  const oe = offer.eans.map(normEan).filter(Boolean);
  const conflicts = variantConflicts(product.title, offer.title);
  const sane = priceSane(product.price, offer.price);
  if (oe.some((e) => pe.has(e))) {
    if (conflicts.length || !sane) return { match: false, confidence: 0.5, via: 'ean', reasons: [...conflicts, ...(sane ? [] : ['cena mimo 0,5–2× referenční'])], review: true };
    return { match: true, confidence: 0.99, via: 'ean', reasons: [], review: false };
  }
  if (product.mpn && offer.mpn && fold(product.mpn).replace(/[\s-]/g, '') === fold(offer.mpn).replace(/[\s-]/g, '')) {
    if (conflicts.length || !sane) return { match: false, confidence: 0.5, via: 'mpn', reasons: conflicts, review: true };
    return { match: true, confidence: 0.9, via: 'mpn', reasons: [], review: false };
  }
  return { match: false, confidence: 0, via: 'none', reasons: [], review: false };
}
