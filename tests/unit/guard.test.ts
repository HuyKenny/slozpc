import { describe, expect, it } from 'vitest';
import { Budget, HARD_CAP, breakerOpen, feedShrank, readLimits, tripBreaker } from '../../scripts/imports/guard';
import { emptyState } from '../../scripts/imports/state';

describe('ZERO-COST GUARD', () => {
  it('defaults are safe: import disabled, dry run', () => {
    const l = readLimits({});
    expect(l.importEnabled).toBe(false);
    expect(l.dryRun).toBe(true);
  });
  it('environment cannot exceed hard caps', () => {
    const l = readLimits({ MAX_DAILY_CJ_REQUESTS: '999999', MAX_PRODUCTS_PER_IMPORT: '999999', MAX_IMPORT_MINUTES: '9999' });
    expect(l.maxDailyCjRequests).toBe(HARD_CAP.cjRequests);
    expect(l.maxProductsPerImport).toBe(HARD_CAP.products);
    expect(l.maxImportMinutes).toBe(HARD_CAP.minutes);
  });
  it('budget stops requests at the daily limit', () => {
    const s = emptyState();
    const b = new Budget(s, { ...readLimits({ IMPORT_ENABLED: 'true' }), maxDailyCjRequests: 2 });
    b.spendCj();
    b.spendCj();
    expect(() => b.spendCj()).toThrow(/budget/);
  });
  it('circuit breaker blocks the source until it expires', () => {
    const s = emptyState();
    tripBreaker(s, 'cj', 'CJ 429');
    expect(breakerOpen(s, 'cj')).toBe('CJ 429');
    s.breaker.cj!.until = '2000-01-01';
    expect(breakerOpen(s, 'cj')).toBeNull();
  });
  it('a feed that shrinks below half keeps the previous snapshot', () => {
    expect(feedShrank(1000, 400)).toBe(true);
    expect(feedShrank(1000, 600)).toBe(false);
    expect(feedShrank(undefined, 1)).toBe(false);
  });
});
