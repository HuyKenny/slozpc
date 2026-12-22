// Import state: the last good snapshot of every source, stable ids/slugs, price history and guard counters.
// Stored gzipped in data/state/ (gitignored) and, in CI, encrypted as a release asset (scripts/state.sh).
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { CategoryKey } from '../../src/lib/catalog/categories';
import type { Offer, PricePoint, Specs } from '../../src/types/catalog';
import type { Prebuilt } from '../../src/lib/catalog/prebuilt';

export const STATE_FILE = 'data/state/state.json.gz';

export interface RawProduct {
  shop: string;
  itemId: string;
  title: string;
  url: string; // tracking URL
  img: string | null;
  price: number;
  ean: string | null;
  mpn: string | null;
  brand: string | null;
  cat: CategoryKey;
  params: Array<[string, string]>;
  specs: Specs;
  dispatchDays: number | null;
  /** Cheapest delivery published in the shop's feed, haléře; null/undefined = not published. */
  shipping?: number | null;
  /** Candidate from an offers shop: its EAN is not in any specs shop; becomes a product only with ≥ 2 shops (candidates.ts). */
  cand?: boolean;
  /** candidate RAM: the shop's own category path says desktop memory (BScom "Pro PC"); notebook memory must never become a product */
  desktop?: boolean;
}

export interface ImportRun {
  start: string;
  end: string;
  dryRun: boolean;
  feeds: Record<string, { items: number; kept: number; status: string }>;
  cj: { requests: number; matched: number; review: number; status: string };
  products: number;
  errors: string[];
}

export interface ReviewItem {
  date: string;
  productKey: string;
  productTitle: string;
  offerTitle: string;
  shop: string;
  via: string;
  confidence: number;
  reasons: string[];
}

export interface State {
  version: 1;
  updated: string;
  raw: Record<string, RawProduct[]>;
  feeds: Record<string, { items: number; kept: number; date: string }>;
  ids: Record<string, { id: string; slug: string }>;
  firstSeen: Record<string, string>;
  allegro: Record<string, { checked: string; offer: Offer | null }>;
  history: Record<string, PricePoint[]>;
  budget: { date: string; cj: number };
  breaker: Record<string, { until: string; reason: string }>;
  runs: ImportRun[];
  queue: ReviewItem[];
  /** Prebuilt desktop PCs per shop (last good snapshot). */
  prebuilt: Record<string, Prebuilt[]>;
  /** Product pages: "<category slug>/<product slug>" -> last day the page was built (dead pages redirect to the category). */
  pages?: Record<string, string>;
}

export const emptyState = (): State => ({
  version: 1,
  updated: '',
  raw: {},
  feeds: {},
  ids: {},
  firstSeen: {},
  allegro: {},
  history: {},
  budget: { date: '', cj: 0 },
  breaker: {},
  runs: [],
  queue: [],
  prebuilt: {},
});

export function loadState(file = STATE_FILE): State {
  if (!existsSync(file)) return emptyState();
  const s = JSON.parse(gunzipSync(readFileSync(file)).toString('utf8')) as State;
  if (s.version !== 1) throw new Error(`unsupported state version ${String(s.version)}`);
  return { ...emptyState(), ...s };
}

/** Atomic write: a crash mid-write never leaves a truncated state behind. */
export function saveState(s: State, file = STATE_FILE) {
  mkdirSync(dirname(file), { recursive: true });
  s.runs = s.runs.slice(-30);
  s.queue = s.queue.slice(-500);
  writeFileSync(`${file}.tmp`, gzipSync(JSON.stringify(s)));
  renameSync(`${file}.tmp`, file);
}

export const today = () => new Date().toISOString().slice(0, 10);
