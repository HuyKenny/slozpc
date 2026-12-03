// "Vejít se do rozpočtu": swaps the parts of a build for cheaper ones until the total fits the budget. Deterministic and honest:
//  1. first the same part for less (equivalent in every defining parameter), biggest saving first — costs nothing in quality;
//  2. then the nearest cheaper model, in the slot where the cut is relatively smallest, so the loss is spread instead of gutting one part.
// Parts the visitor locked are never touched; only alternatives that pass every compatibility check against the rest are used.
import type { SlotKey } from '@/lib/catalog/categories';
import type { Build, Part } from '@/lib/compatibility';
import type { ShareItem } from '@/lib/validation/share';
import { alternativesFor } from './alternatives';
import type { Cand } from './index';

export interface FitStep {
  slot: SlotKey;
  from: Cand;
  to: Cand;
  /** haléře saved (positive) */
  saving: number;
  kind: 'equivalent' | 'cheaper';
  /** Czech differences of the new part against the old one (empty for an equivalent) */
  diffs: string[];
}
export interface FitResult {
  items: ShareItem[];
  steps: FitStep[];
  total: number;
  fits: boolean;
}

const toPart = (c: Cand, qty: number): Part => ({ id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty });
const sum = (items: ShareItem[], by: Map<string, Cand>) => items.reduce((a, it) => a + (by.get(it.id)?.p ?? 0) * it.qty, 0);

export function fitToBudget(items: ShareItem[], pool: Cand[], budget: number, locked: ReadonlySet<SlotKey> = new Set()): FitResult {
  const by = new Map(pool.map((c) => [c.id, c]));
  let cur = items.map((x) => ({ ...x }));
  const steps: FitStep[] = [];
  for (let i = 0; i < 40 && sum(cur, by) > budget; i++) {
    const build: Build = {};
    for (const it of cur) {
      const c = by.get(it.id);
      if (c) (build[it.slot] ??= []).push(toPart(c, it.qty));
    }
    let bestEq: FitStep | null = null;
    let bestCut: (FitStep & { rel: number }) | null = null;
    for (const it of cur) {
      const c = by.get(it.id);
      // slots with several parts (memory kits, drives) are left alone: swapping one of them changes the meaning of the others
      if (!c || locked.has(it.slot) || cur.filter((x) => x.slot === it.slot).length !== 1) continue;
      const a = alternativesFor(build, it.slot, c, pool);
      if (a.equivalent && (!bestEq || -a.equivalent.delta > bestEq.saving)) bestEq = { slot: it.slot, from: c, to: a.equivalent.cand, saving: -a.equivalent.delta, kind: 'equivalent', diffs: [] };
      if (a.cheaper) {
        const rel = -a.cheaper.delta / c.p;
        if (!bestCut || rel < bestCut.rel || (rel === bestCut.rel && -a.cheaper.delta > bestCut.saving)) bestCut = { slot: it.slot, from: c, to: a.cheaper.cand, saving: -a.cheaper.delta, kind: 'cheaper', diffs: a.cheaper.diffs, rel };
      }
    }
    const step = bestEq ?? bestCut;
    if (!step) break;
    cur = cur.map((x) => (x.slot === step.slot && x.id === step.from.id ? { ...x, id: step.to.id } : x));
    steps.push({ slot: step.slot, from: step.from, to: step.to, saving: step.saving, kind: step.kind, diffs: step.diffs });
  }
  const total = sum(cur, by);
  return { items: cur, steps, total, fits: total <= budget };
}
