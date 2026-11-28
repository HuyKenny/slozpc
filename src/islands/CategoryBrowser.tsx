// Category listing with client-side filters over /data/c/<cat>.json (src/lib/catalog/filters.ts). Filters live in the URL
// hash (not in indexable URLs), so they never create crawlable parameter combinations. The server-rendered first page
// stays for crawlers and no-JS users.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { CAT, SLOT, type CategoryKey } from '@/lib/catalog/categories';
import { NA, specRows } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { applyFilters, emptyFilter, facetInfo, facetsFor, hasActive, parseHash, pricePerGb, sortsFor, toHash, valuesOf, type FilterState } from '@/lib/catalog/filters';
import { candidateStatus, type Status } from '@/lib/compatibility';
import { formatCzk } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import type { CatalogRow } from '@/types/catalog';
import { toPart } from './data';
import { $store, addToCurrent, initStore } from './buildStore';
import { addCompare } from './compareStore';
import { deriveBuild, useRows } from './build/useBuild';
import { ActiveChips, FilterPanel } from './filters/FilterPanel';
import { loadCategory } from './data';
import { I, ShopLogo, StatusChip } from './ui';

const PER = 24;

export default function CategoryBrowser({ cat, preset }: { cat: CategoryKey; preset?: Record<string, string> }) {
  const [rows, setRows] = useState<CatalogRow[] | null>(null);
  const defs = useMemo(() => facetsFor(cat), [cat]);
  const sorts = useMemo(() => sortsFor(cat), [cat]);
  const [st, setSt] = useState<FilterState>(emptyFilter());
  const [msg, setMsg] = useState('');
  const dlg = useRef<HTMLDialogElement>(null);
  const locked = Object.keys(preset ?? {});

  useEffect(() => {
    setSt(parseHash(location.hash, defs));
    loadCategory(cat).then((r) => {
      setRows(r);
      const ssr = document.getElementById('ssr-list');
      if (ssr) ssr.hidden = true;
    });
  }, [cat]);
  const set = (next: FilterState) => {
    setSt(next);
    const h = toHash(next);
    history.replaceState(null, '', h ? `#${h}` : location.pathname + location.search);
  };
  const clear = () => set({ ...emptyFilter(), sort: st.sort });

  // The visitor's current build (localStorage): only the categories of its parts are loaded.
  const store = useStore($store);
  useEffect(() => void initStore(), []);
  const items = store ? (store.builds[store.current]?.items ?? []) : [];
  const core = CAT[cat].core;
  const buildCats = useMemo(() => [...new Set(items.flatMap((it) => SLOT[it.slot].cats))].sort() as CategoryKey[], [items.map((i) => i.slot).join()]);
  const buildRows = useRows(core && items.length ? buildCats : []);
  const build = useMemo(() => deriveBuild(items, buildRows).build, [buildRows, items.map((i) => i.id).join()]);
  const slot = CAT[cat].slot;
  const others = items.filter((x) => x.slot !== slot || SLOT[slot].multi);
  const canCompat = core && others.length > 0 && !!buildRows;
  const statusOf = useMemo(() => {
    if (!canCompat) return null;
    const base = SLOT[slot].multi ? build : { ...build, [slot]: [] };
    const cache = new Map<string, Status>();
    return (r: CatalogRow): Status => {
      let v = cache.get(r.id);
      if (!v) cache.set(r.id, (v = candidateStatus(base, slot, toPart(r, cat, 1, merchantName), SLOT[slot].multi).status));
      return v;
    };
  }, [canCompat, build, cat]);

  const base = useMemo(
    () => (rows ?? []).filter((r) => r.p != null && Object.entries(preset ?? {}).every(([k, v]) => valuesOf(defs.find((d) => d.key === k) ?? { key: k, label: k, type: 'multi' }, r).includes(v))),
    [rows, preset],
  );
  const pool = useMemo(() => (statusOf && st.compat ? base.filter((r) => (st.compat === 2 ? statusOf(r) === 'COMPATIBLE' || statusOf(r) === 'WARNING' : statusOf(r) !== 'INCOMPATIBLE')) : base), [base, statusOf, st.compat]);
  const info = useMemo(() => facetInfo(pool, st, defs), [pool, st, defs]);
  const list = useMemo(() => {
    const out = applyFilters(pool, st, defs);
    const s = sorts.find((x) => x.key === st.sort) ?? sorts[0]!;
    return out.sort(s.cmp);
  }, [pool, st, defs]);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const page = Math.min(st.page, pages);
  const shown = list.slice((page - 1) * PER, page * PER);
  const href = (r: CatalogRow) => `/komponenty/${CAT[cat].slug}/${r.slug}/`;

  if (!rows) return null;
  const active = hasActive(st);
  const count = `${list.length} ${list.length === 1 ? 'produkt' : list.length >= 2 && list.length <= 4 ? 'produkty' : 'produktů'}`;
  const chips = (r: CatalogRow) =>
    specRows(cat, r.sp)
      .filter(([, v]) => v !== NA)
      .slice(0, 3)
      .map(([, v]) => v);
  const buildNames = others
    .slice(0, 3)
    .map((x) => buildRows?.get(x.id)?.row.n)
    .filter(Boolean)
    .join(' + ');

  const compatBox = canCompat ? (
    <div class="mb-2 rounded-2xl bg-accent-soft p-3">
      <label class="flex items-start gap-2 text-[14px] font-bold">
        <input type="checkbox" class="mt-1" checked={st.compat > 0} onChange={(e) => set({ ...st, compat: (e.target as HTMLInputElement).checked ? 1 : 0, page: 1 })} />
        Jen kompatibilní s mou sestavou
      </label>
      <p class="mt-1 text-[12.5px] text-ink-2">Podle: {buildNames}{others.length > 3 ? ' …' : ''}</p>
      {st.compat > 0 && (
        <label class="mt-1.5 flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={st.compat === 2} onChange={(e) => set({ ...st, compat: (e.target as HTMLInputElement).checked ? 2 : 1, page: 1 })} />
          Skrýt i díly, u kterých to nelze ověřit
        </label>
      )}
    </div>
  ) : null;

  const search = (
    <label class="relative mb-2 block">
      <span class="sr-only">Hledat v kategorii</span>
      <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
        <I n="search" size={16} />
      </span>
      <input class="field pl-10" type="search" placeholder="Hledat model" value={st.q} onInput={(e) => set({ ...st, q: (e.target as HTMLInputElement).value.slice(0, 80), page: 1 })} />
    </label>
  );
  const panel = (
    <FilterPanel defs={defs} info={info} st={st} set={set} locked={locked}>
      {compatBox}
    </FilterPanel>
  );

  return (
    <div class="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="hidden lg:block" aria-label="Filtry">
        <div class="card sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto p-4">
          {search}
          {panel}
        </div>
      </aside>
      <div class="min-w-0">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <button type="button" class="btn btn-sm lg:hidden" onClick={() => dlg.current?.showModal()}>
            <I n="sliders-horizontal" size={15} />
            Filtry{active ? ' (aktivní)' : ''}
          </button>
          <label class="flex items-center gap-2 text-[14px]">
            <span class="text-muted">Řadit:</span>
            <select class="field !w-auto !py-1.5 text-[14px]" value={st.sort} onChange={(e) => set({ ...st, sort: (e.target as HTMLSelectElement).value, page: 1 })}>
              {sorts.map((x) => (
                <option value={x.key}>{x.label}</option>
              ))}
            </select>
          </label>
          <span class="ml-auto text-[14px] text-muted" aria-live="polite">
            {count}
          </span>
        </div>
        <ActiveChips defs={defs} st={st} set={set} locked={locked} onClear={clear} />

        <ul class="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((r) => {
            const shops = [...new Set(r.o.map((o) => o[0]))];
            return (
              <li key={r.id} class="card card-hover relative flex flex-col p-3 sm:p-4">
                <div class="grid aspect-square place-items-center overflow-hidden rounded-xl bg-white p-2">
                  {r.img ? <img src={imgAt(r.img, 300) ?? ''} alt="" width={300} height={300} loading="lazy" decoding="async" referrerpolicy="no-referrer" class="h-full w-full object-contain" /> : <span class="text-[12px] text-muted">bez fotky</span>}
                </div>
                <a href={href(r)} class="mt-3 line-clamp-2 text-[14.5px] font-bold leading-snug text-ink no-underline after:absolute after:inset-0 hover:underline">
                  {r.n}
                </a>
                <ul class="mt-2 flex flex-wrap gap-1">
                  {chips(r).map((c) => (
                    <li class="chip !text-[11.5px]">{c}</li>
                  ))}
                </ul>
                {statusOf && statusOf(r) !== 'COMPATIBLE' && (
                  <div class="mt-2">
                    <StatusChip status={statusOf(r)} />
                  </div>
                )}
                <div class="mt-auto pt-3">
                  <p class="num text-[19px] font-extrabold leading-tight">
                    {r.s > 1 && <span class="text-[13px] font-semibold text-muted">od </span>}
                    {formatCzk(r.p)}
                  </p>
                  <p class="mt-0.5 text-[12px] text-muted">
                    {r.d == null ? 'dostupnost neuvedena' : r.d === 0 ? 'skladem' : `do ${r.d} dnů`}
                    {pricePerGb(r, cat) != null && ` · ${(pricePerGb(r, cat)! / 100).toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč/GB`}
                  </p>
                  <div class="mt-2 flex min-w-0 items-center gap-1.5 overflow-hidden" title={`${shops.length} ${shops.length === 1 ? 'obchod' : shops.length <= 4 ? 'obchody' : 'obchodů'}`}>
                    {shops.slice(0, 2).map((s) => (
                      <ShopLogo id={s} size="sm" />
                    ))}
                    {shops.length > 2 && <span class="chip !px-2 !text-[11.5px]">+{shops.length - 2}</span>}
                  </div>
                  <div class="relative z-10 mt-3 flex flex-wrap gap-1.5">
                    <button type="button" class="btn btn-sm min-w-0 flex-1 !px-2" onClick={() => (addToCurrent({ slot: CAT[cat].slot, id: r.id, qty: 1 }, SLOT[CAT[cat].slot].multi), setMsg(`Přidáno do sestavy: ${r.n}`))}>
                      <I n="plus" size={14} />
                      Do sestavy
                    </button>
                    <button type="button" class="btn btn-sm !px-2.5" aria-label={`Porovnat ${r.n}`} title="Porovnat" onClick={() => (addCompare(cat, r.id), setMsg(`Přidáno do porovnání: ${r.n}`))}>
                      <I n="scale" size={15} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
          {!shown.length && <li class="col-span-full p-8 text-center text-muted">Filtrům neodpovídá žádný produkt.</li>}
        </ul>
        {pages > 1 && (
          <nav class="mt-6 flex items-center justify-center gap-2" aria-label="Stránkování">
            <button type="button" class="btn btn-sm" disabled={page <= 1} onClick={() => (set({ ...st, page: page - 1 }), scrollTo({ top: 0 }))}>
              Předchozí
            </button>
            <span class="num text-[14px] text-muted">
              {page} / {pages}
            </span>
            <button type="button" class="btn btn-sm" disabled={page >= pages} onClick={() => (set({ ...st, page: page + 1 }), scrollTo({ top: 0 }))}>
              Další
            </button>
          </nav>
        )}
      </div>
      <dialog
        ref={dlg}
        class="m-0 ml-auto h-dvh max-h-none w-[min(100vw,420px)] max-w-none overflow-hidden border-0 bg-bg p-0 text-ink backdrop:bg-black/40 lg:hidden"
        aria-label="Filtry"
        onClick={(e) => e.target === dlg.current && dlg.current?.close()}
      >
        <div class="flex h-full flex-col">
          <div class="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 class="text-[18px]">Filtry</h2>
            <button type="button" class="btn btn-sm btn-ghost" aria-label="Zavřít" onClick={() => dlg.current?.close()}>
              <I n="x" size={18} />
            </button>
          </div>
          <div class="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            {search}
            {panel}
          </div>
          <div class="flex gap-2 border-t border-line p-3">
            {active && (
              <button type="button" class="btn" onClick={clear}>
                Zrušit
              </button>
            )}
            <button type="button" class="btn btn-primary flex-1" onClick={() => dlg.current?.close()}>
              Zobrazit {count}
            </button>
          </div>
        </div>
      </dialog>
      <div role="status" aria-live="polite" class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        {msg && (
          <p class="flex items-center gap-3 rounded-full bg-ink px-4 py-2 text-[14px] text-bg shadow-lg">
            <span class="line-clamp-1 max-w-[60vw]">{msg}</span>
            <a class="font-bold underline" href={msg.startsWith('Přidáno do porovnání') ? '/porovnani/' : '/konfigurator/'}>
              Otevřít
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
