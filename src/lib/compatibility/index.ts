import { SLOTS, type SlotKey } from '@/lib/catalog/categories';
import { RULES, type RuleCtx } from './rules';
import { SEVERITY, worst, type Build, type CheckResult, type Part, type Status } from './types';

export * from './types';
export { RULES } from './rules';

export interface BuildReport {
  status: Status;
  results: CheckResult[];
  counts: Record<Status, number>;
  missing: string[]; // names of required slots not filled
}

const ctxOf = (build: Build): RuleCtx => ({
  build,
  one: (slot) => build[slot]?.[0],
  all: (slot) => build[slot] ?? [],
});

export function checkBuild(build: Build): BuildReport {
  const ctx = ctxOf(build);
  const results = RULES.flatMap((rule) => rule.run(ctx));
  const counts: Record<Status, number> = { COMPATIBLE: 0, WARNING: 0, UNKNOWN: 0, INCOMPATIBLE: 0 };
  let status: Status = 'COMPATIBLE';
  for (const x of results) {
    counts[x.status]++;
    status = worst(status, x.status);
  }
  results.sort((a, b) => SEVERITY[b.status] - SEVERITY[a.status]);
  const missing = SLOTS.filter((s) => s.required && !build[s.key]?.length).map((s) => s.name);
  return { status, results, counts, missing };
}

/**
 * Status of a candidate part against the current build, used to filter the product picker.
 * The candidate replaces whatever is in its slot (multi slots: added). Only results that involve the candidate count.
 */
export function candidateStatus(build: Build, slot: SlotKey, cand: Part, multi = false): { status: Status; reasons: CheckResult[]; checked: number } {
  const next: Build = { ...build, [slot]: multi ? [...(build[slot] ?? []), cand] : [cand] };
  const results = RULES.flatMap((rule) => rule.run(ctxOf(next))).filter((x) => x.parts.includes(cand.id));
  let status: Status = 'COMPATIBLE';
  for (const x of results) status = worst(status, x.status);
  return { status, reasons: results.filter((x) => x.status !== 'COMPATIBLE'), checked: results.length };
}
