// ZERO-COST GUARD (runtime part). See docs/ZERO-COST.md.
// Internal limits are deliberately far below anything that could cost money. External APIs used here are free; the guard
// exists so that a bug or a hostile feed can never cause runaway requests, writes, file counts or build minutes.
import { existsSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { CjBudgetError } from '../../src/lib/affiliate/cj/types';
import { today, type State } from './state';

export interface Limits {
  importEnabled: boolean;
  dryRun: boolean;
  maxDailyCjRequests: number;
  maxProductsPerImport: number;
  maxImportMinutes: number;
}

const num = (v: string | undefined, d: number) => (v && /^\d+$/.test(v) ? Number(v) : d);

export function readLimits(env = process.env): Limits {
  return {
    importEnabled: env.IMPORT_ENABLED === 'true',
    dryRun: env.DRY_RUN !== 'false',
    maxDailyCjRequests: Math.min(num(env.MAX_DAILY_CJ_REQUESTS, 50), HARD_CAP.cjRequests),
    maxProductsPerImport: Math.min(num(env.MAX_PRODUCTS_PER_IMPORT, 1000), HARD_CAP.products),
    maxImportMinutes: Math.min(num(env.MAX_IMPORT_MINUTES, 40), HARD_CAP.minutes),
  };
}

/** Absolute ceilings that no environment variable can raise. */
export const HARD_CAP = { cjRequests: 3000, products: 12000, minutes: 90 } as const;

export class Budget {
  private started = Date.now();
  constructor(
    private s: State,
    private limits: Limits,
  ) {
    if (s.budget.date !== today()) s.budget = { date: today(), cj: 0 };
  }
  get cjUsed() {
    return this.s.budget.cj;
  }
  get cjLeft() {
    return Math.max(0, this.limits.maxDailyCjRequests - this.s.budget.cj);
  }
  spendCj = () => {
    if (this.s.budget.cj >= this.limits.maxDailyCjRequests) throw new CjBudgetError(`daily CJ budget ${this.limits.maxDailyCjRequests} spent`);
    if (this.timeUp()) throw new CjBudgetError('import time limit reached');
    this.s.budget.cj++;
  };
  timeUp() {
    return Date.now() - this.started > this.limits.maxImportMinutes * 60_000;
  }
}

/** Circuit breaker: after an auth error or 429 the source is skipped until the given day. */
export function breakerOpen(s: State, source: string): string | null {
  const b = s.breaker[source];
  if (!b) return null;
  if (b.until <= today()) {
    delete s.breaker[source];
    return null;
  }
  return b.reason;
}
export function tripBreaker(s: State, source: string, reason: string, days = 1) {
  const until = new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  s.breaker[source] = { until, reason };
}

/** Prevents two imports from running at once on the same machine (CI additionally uses `concurrency`). */
export function acquireLock(file = 'data/state/import.lock'): () => void {
  mkdirSync('data/state', { recursive: true });
  if (existsSync(file)) {
    const t = Number(readFileSync(file, 'utf8')) || 0;
    if (Date.now() - t < 2 * 3600_000) throw new Error(`another import is running (lock ${file})`);
  }
  writeFileSync(file, String(Date.now()));
  return () => rmSync(file, { force: true });
}

/** A feed that suddenly shrinks below half of its last good size is treated as broken; the previous snapshot is kept. */
export const feedShrank = (prev: number | undefined, now: number) => !!prev && now < prev * 0.5;
