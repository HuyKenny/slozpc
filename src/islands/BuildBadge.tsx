// Header "cart": number of parts and total price of the visitor's current build (localStorage), plus the compare count.
import { useEffect, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { SLOT, type CategoryKey } from '@/lib/catalog/categories';
import { buildPrice, formatCzk } from '@/lib/pricing';
import { $store, initStore } from './buildStore';
import { readCompare } from './compareStore';
import { loadCategory, rowOffers } from './data';
import { I } from './ui';
import { applyPrefs, usePrefs } from './shopPrefs';

export default function BuildBadge() {
  const store = useStore($store);
  const [total, setTotal] = useState<number | null>(null);
  const [cmp, setCmp] = useState(0);
  useEffect(() => {
    initStore();
    setCmp(readCompare().ids.length);
    const on = () => setCmp(readCompare().ids.length);
    addEventListener('storage', on);
    addEventListener('focus', on);
    return () => (removeEventListener('storage', on), removeEventListener('focus', on));
  }, []);
  const items = store ? (store.builds[store.current]?.items ?? []) : [];
  const prefs = usePrefs();
  const key = items.map((i) => `${i.id}:${i.qty}`).join() + JSON.stringify(prefs);
  useEffect(() => {
    if (!items.length) return setTotal(null);
    const cats = [...new Set(items.flatMap((i) => SLOT[i.slot].cats))] as CategoryKey[];
    Promise.all(cats.map(loadCategory)).then((lists) => {
      const rows = new Map(lists.flat().map((r) => [r.id, r]));
      const lines = items.flatMap((i) => {
        const r = rows.get(i.id);
        return r ? [{ id: i.id, name: r.n, qty: i.qty, offers: rowOffers(r) }] : [];
      });
      setTotal(buildPrice(applyPrefs(lines, prefs)).total);
    });
  }, [key]);
  const n = items.reduce((a, i) => a + i.qty, 0);
  return (
    <div class="flex items-center gap-1.5">
      <a href="/porovnani/" class="relative hidden h-11 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-bold text-ink-2 no-underline hover:bg-bg-3 sm:flex" title="Porovnání">
        <I n="scale" size={20} />
        <span class="hidden lg:inline">Porovnat</span>
        {cmp > 0 && <span class="absolute -right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sun px-1 text-[11px] font-extrabold text-[#17201b]">{cmp}</span>}
      </a>
      <a href={n ? '/konfigurator/#krok-souhrn' : '/konfigurator/'} class="relative flex h-11 items-center gap-2 rounded-[10px] bg-ink px-3 text-bg no-underline hover:opacity-90" title="Moje sestava">
        <I n="cpu" size={20} />
        <span class="hidden text-left leading-tight sm:block">
          <span class="block text-[11px] font-semibold opacity-75">Moje sestava</span>
          <span class="num block text-[14px] font-extrabold">{n ? (total != null ? formatCzk(total) : '…') : 'prázdná'}</span>
        </span>
        {n > 0 && <span class="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cta px-1 text-[11px] font-extrabold text-on-cta">{n}</span>}
      </a>
    </div>
  );
}
