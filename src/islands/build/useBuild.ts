// Shared build state for the configurator islands: loads catalog rows of the given categories and derives the parts
// build, price lines, total and compatibility report for the current build in buildStore.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { CAT, type CategoryKey } from '@/lib/catalog/categories';
import { checkBuild, type Build } from '@/lib/compatibility';
import { buildPrice, type Line } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import { encodeBuild, type ShareItem } from '@/lib/validation/share';
import type { CatalogRow } from '@/types/catalog';
import { $store, initStore } from '../buildStore';
import { applyPrefs, usePrefs } from '../shopPrefs';
import { loadCategory, rowOffers, toPart } from '../data';

export type Rows = Map<string, { row: CatalogRow; cat: CategoryKey }>;

export function useRows(cats: CategoryKey[]): Rows | null {
  const key = cats.join(',');
  const [loadedRows, setRows] = useState<{key:string; rows:Rows} | null>(null);
  useEffect(() => {
    let active = true;
    Promise.all(cats.map(async (c) => [c, await loadCategory(c)] as const)).then((loaded) => {
      const map: Rows = new Map();
      for (const [cat, list] of loaded) for (const r of list) map.set(r.id, { row: r, cat });
      if (active) setRows({key, rows:map});
    });
    return () => {active = false;};
  }, [key]);
  return loadedRows?.key === key ? loadedRows.rows : null;
}

export function deriveBuild(items: ShareItem[], rows: Rows | null) {
  const build: Build = {};
  const lines: Line[] = [];
  if (rows)
    for (const it of items) {
      const hit = rows.get(it.id);
      if (!hit || CAT[hit.cat].slot !== it.slot) continue;
      (build[it.slot] ??= []).push(toPart(hit.row, hit.cat, it.qty, merchantName));
      lines.push({ id: it.id, name: hit.row.n, qty: it.qty, offers: rowOffers(hit.row) });
    }
  return { build, lines };
}

export function useBuild(cats: CategoryKey[]) {
  const store = useStore($store);
  useEffect(() => void initStore(), []);
  const rows = useRows(cats);
  const items = store ? (store.builds[store.current]?.items ?? []) : [];
  const key = encodeBuild(items);
  const prefs = usePrefs();
  const { build, lines: allLines } = useMemo(() => deriveBuild(items, rows), [rows, key]);
  const lines = useMemo(() => applyPrefs(allLines, prefs), [allLines, prefs]);
  const report = useMemo(() => checkBuild(build), [build]);
  const total = buildPrice(lines).total;
  return { store, rows, items, build, lines, allLines, report, total };
}
