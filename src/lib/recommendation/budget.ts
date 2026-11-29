// Budget pages that always exist (content gap 29. 11. 2026: "herní pc do 10/15/20 000" is searched, but the engine cannot
// fit a gaming build with a graphics card into such a budget). Instead of no page we answer honestly: the cheapest
// compatible gaming build (over budget, by how much), a build with integrated graphics that does fit, and real prebuilt
// PCs from the shops' feeds within budget. Nothing is estimated.
import { existsSync, readFileSync } from 'node:fs';
import type { PrebuiltRow } from '@/types/catalog';
import { recommend, type Request, type Result } from './index';
import { catalogPool } from './fromCatalog';

export interface BudgetAnswer {
  /** cheapest complete gaming build (over budget) */
  cheapest: Result | null;
  /** a build with integrated graphics that fits the budget (office profile) */
  igpu: Result | null;
  /** prebuilt PCs within budget, with a dedicated graphics chip first */
  prebuilt: PrebuiltRow[];
}

export function prebuiltRows(): PrebuiltRow[] {
  const f = 'public/data/prebuilt.json';
  if (!existsSync(f)) return [];
  try {
    return (JSON.parse(readFileSync(f, 'utf8')) as { rows: PrebuiltRow[] }).rows ?? [];
  } catch {
    return [];
  }
}

export function budgetAnswer(req: Request, failed: Result): BudgetAnswer {
  const pool = catalogPool();
  // cheapest gaming build: the engine reports its price when it exists; otherwise step the budget up until it does
  let cheapest: Result | null = null;
  let probe = failed;
  for (let b = req.budget, i = 0; i < 8 && !cheapest; i++) {
    const target = probe.cheapestTotal ? Math.ceil(probe.cheapestTotal / 100) * 100 : Math.round(b * 1.25);
    const r = recommend({ ...req, budget: target }, pool);
    if (r.ok) cheapest = r;
    else {
      probe = r;
      b = target;
    }
  }
  const office = recommend({ budget: req.budget, purpose: 'office', size: 'any' } as Request, pool);
  const prebuilt = prebuiltRows()
    .filter((r) => !r.r && r.p <= req.budget)
    .sort((a, b) => Number(!!b.gpu) - Number(!!a.gpu) || b.p - a.p)
    .slice(0, 6);
  return { cheapest, igpu: office.ok ? office : null, prebuilt };
}

/** Same rule as the page: an over-budget page is indexed only when it shows at least one real alternative within budget. */
const cache = new Map<string, boolean>();
export function budgetIndexable(req: Request, failed: Result): boolean {
  const k = JSON.stringify(req);
  if (!cache.has(k)) {
    const a = budgetAnswer(req, failed);
    cache.set(k, !!(a.prebuilt.length || a.igpu));
  }
  return cache.get(k)!;
}
