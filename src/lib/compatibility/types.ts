import type { CategoryKey, SlotKey } from '@/lib/catalog/categories';
import type { Specs } from '@/types/catalog';

export type Status = 'COMPATIBLE' | 'WARNING' | 'INCOMPATIBLE' | 'UNKNOWN';

/** Severity order for summaries: an unknown value is treated as riskier than a known, conditional warning. */
export const SEVERITY: Record<Status, number> = { COMPATIBLE: 0, WARNING: 1, UNKNOWN: 2, INCOMPATIBLE: 3 };
export const worst = (a: Status, b: Status): Status => (SEVERITY[a] >= SEVERITY[b] ? a : b);

export const STATUS_LABEL: Record<Status, string> = {
  COMPATIBLE: 'Kompatibilní',
  WARNING: 'Upozornění',
  INCOMPATIBLE: 'Nekompatibilní',
  UNKNOWN: 'Nelze ověřit',
};

export interface Part {
  id: string;
  cat: CategoryKey;
  name: string;
  specs: Specs;
  qty: number;
  /** Human-readable source of the specs, e.g. "parametry z feedu Smarty.cz". */
  src?: string;
}

export type Build = Partial<Record<SlotKey, Part[]>>;

export interface CheckResult {
  rule: string;
  status: Status;
  /** Short Czech headline, e.g. "Patice procesoru a desky". */
  title: string;
  /** Czech explanation with the concrete values that were compared. */
  message: string;
  /** What to do next (only for non-compatible results). */
  advice?: string;
  /** Ids of the parts this result is about. */
  parts: string[];
  /** Where the compared values came from. */
  sources: string[];
}
