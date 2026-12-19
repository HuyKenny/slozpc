// Gap filling of a product's specs from other shops' literal statements (today: the Alza feed text, see alzaSpecs.ts).
// The primary source (specs shop parameters) always wins. A key is filled only when it is missing and every enriching row that
// states it agrees; a disagreement leaves the key unknown and is counted, never resolved by guessing.
import type { Specs } from '@/types/catalog';

export interface EnrichStats {
  filled: number;
  conflicts: number;
  /** keys that disagreed with the primary source (primary kept) */
  kept: number;
  /** per key: how often the enriching text differed from the primary value, with the first example pair */
  diff?: Record<string, { n: number; ex: string }>;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function fillSpecs(specs: Specs, rows: Array<{ specs?: Specs }>, stats?: EnrichStats): Specs {
  const out: Record<string, unknown> = { ...specs };
  const seen = new Map<string, unknown[]>();
  for (const r of rows) {
    for (const [k, v] of Object.entries(r.specs ?? {})) {
      if (v === undefined || (Array.isArray(v) && v.length === 0)) continue;
      const a = seen.get(k) ?? [];
      a.push(v);
      seen.set(k, a);
    }
  }
  for (const [k, vals] of seen) {
    if (out[k] !== undefined) {
      const other = vals.find((v) => !same(v, out[k]));
      if (stats && other !== undefined) {
        stats.kept++;
        const d = ((stats.diff ??= {})[k] ??= { n: 0, ex: `${JSON.stringify(out[k])} vs ${JSON.stringify(other)}` });
        d.n++;
      }
      continue;
    }
    if (vals.every((v) => same(v, vals[0]))) {
      out[k] = vals[0];
      if (stats) stats.filled++;
    } else if (stats) stats.conflicts++;
  }
  return out as Specs;
}
