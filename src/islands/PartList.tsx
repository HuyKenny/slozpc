// Product list for one configurator slot: search, brand and price filters, sorting and a compatibility filter that hides
// parts with a documented conflict (they can still be shown, with the reason). Used inline by the free configurator and
// inside the Picker dialog of the guide and the expert table.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { CAT, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import type { CheckResult, Status } from '@/lib/compatibility';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { formatCzk } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import { FACETS, emptyFilter, facetInfo, hasActive, passes, type FilterState } from '@/lib/catalog/filters';
import { FilterPanel } from './filters/FilterPanel';
import type { CatalogRow } from '@/types/catalog';
import { loadCategory } from './data';
import { I, Img, ShopLogo, StatusChip } from './ui';

export interface PartListProps {
  slot: SlotKey;
  onChoose: (id: string) => void;
  statusFor: (row: CatalogRow, cat: CategoryKey) => { status: Status; reasons: CheckResult[] };
  selected: Set<string>;
  autoFocus?: boolean;
  /** Label of the choose button (default "Vybrat"). */
  chooseLabel?: string;
  /** Inline mode shows product links and shop logos; the dialog keeps rows compact. */
  inline?: boolean;
  /** Haléře the visitor can spend on this slot (budget mode of the guide). Parts above it are marked, never hidden. */
  budgetMax?: number;
}

const PAGE = 40;
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export type SortKey = 'price' | 'price-desc' | 'name';
export interface ListFilter {
  q: string;
  brand: string;
  cat: CategoryKey | '';
  sort: SortKey;
  showBad: boolean;
  /** Max price in CZK as typed ("" = none). */
  max: string;
}

/** Pure filter + sort used by the list (unit-tested). Rows without a price are never listed. */
export function filterParts<T extends { row: CatalogRow; cat: CategoryKey; status: Status }>(items: T[], f: ListFilter): T[] {
  const words = fold(f.q).split(/\s+/).filter(Boolean);
  const maxH = /^\d+$/.test(f.max) ? Number(f.max) * 100 : null;
  return items
    .filter((d) => (f.showBad || d.status !== 'INCOMPATIBLE') && d.row.p != null)
    .filter((d) => !f.brand || d.row.b === f.brand)
    .filter((d) => !f.cat || d.cat === f.cat)
    .filter((d) => maxH == null || (d.row.p ?? 0) <= maxH)
    .filter((d) => !words.length || words.every((w) => fold(`${d.row.n} ${d.row.b ?? ''}`).includes(w)))
    .sort((a, b) => (f.sort === 'name' ? a.row.n.localeCompare(b.row.n, 'cs') : f.sort === 'price-desc' ? (b.row.p ?? 0) - (a.row.p ?? 0) : (a.row.p ?? 0) - (b.row.p ?? 0)));
}

const plural = (n: number) => `${n} ${n === 1 ? 'produkt' : n >= 2 && n <= 4 ? 'produkty' : 'produktů'}`;

export function PartList({ slot, onChoose, statusFor, selected, autoFocus, chooseLabel = 'Vybrat', inline, budgetMax }: PartListProps) {
  const [data, setData] = useState<Array<{ row: CatalogRow; cat: CategoryKey }> | null>(null);
  const [f, setF] = useState<ListFilter>({ q: '', brand: '', cat: '', sort: 'price', showBad: false, max: '' });
  const [limit, setLimit] = useState(PAGE);
  const [adv, setAdvRaw] = useState<FilterState>(emptyFilter());
  const [advOpen, setAdvOpen] = useState(false);
  const s = SLOT[slot];
  // Parameter filters apply to one category: the chosen one, or the slot's only one.
  const advCat: CategoryKey | '' = f.cat || (s.cats.length === 1 ? s.cats[0]! : '');
  const defs = advCat ? FACETS[advCat] : [];
  const setAdv = (x: FilterState) => {
    setAdvRaw(x);
    setLimit(PAGE);
  };
  const set = (p: Partial<ListFilter>) => {
    setF((x) => ({ ...x, ...p }));
    setLimit(PAGE);
  };

  useEffect(() => {
    setData(null);
    setF({ q: '', brand: '', cat: '', sort: 'price', showBad: false, max: '' });
    setAdvRaw(emptyFilter());
    setAdvOpen(false);
    setLimit(PAGE);
    Promise.all(s.cats.map(async (c) => (await loadCategory(c)).map((row) => ({ row, cat: c })))).then((x) => setData(x.flat()));
  }, [slot]);

  const withStatus = useMemo(() => (data ?? []).map((d) => ({ ...d, ...statusFor(d.row, d.cat) })), [data, statusFor]);
  const brands = useMemo(() => [...new Set(withStatus.map((d) => d.row.b).filter((b): b is string => !!b))].sort((a, b) => a.localeCompare(b, 'cs')), [withStatus]);
  const advOn = !!advCat && (hasActive(adv) || adv.stock !== '' || adv.multiShop);
  const list = useMemo(() => {
    const base = filterParts(withStatus, f);
    return advOn ? base.filter((d) => d.cat === advCat && passes(d.row, adv, defs)) : base;
  }, [withStatus, f, adv, advCat]);
  const advInfo = useMemo(() => {
    if (!advCat || !advOpen) return {};
    const pool = filterParts(withStatus, f).filter((d) => d.cat === advCat).map((d) => d.row);
    return facetInfo(pool, adv, defs);
  }, [withStatus, f, adv, advCat, advOpen]);
  const hiddenBad = withStatus.filter((d) => d.status === 'INCOMPATIBLE' && d.row.p != null).length;

  return (
    <div class="flex min-h-0 flex-1 flex-col">
      <div class={`grid gap-2 border-b border-line px-4 py-3 sm:grid-cols-[1fr_auto_auto_auto] ${inline ? 'rounded-t-[20px] bg-bg-2' : 'bg-bg-2'}`}>
        <label class="relative">
          <span class="sr-only">Hledat</span>
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <I n="search" size={16} />
          </span>
          <input class="field pl-9" type="search" placeholder="Hledat model nebo výrobce" value={f.q} onInput={(e) => set({ q: (e.target as HTMLInputElement).value })} autoFocus={autoFocus} />
        </label>
        <label>
          <span class="sr-only">Výrobce</span>
          <select class="field" value={f.brand} onChange={(e) => set({ brand: (e.target as HTMLSelectElement).value })}>
            <option value="">Všichni výrobci</option>
            {brands.map((b) => (
              <option value={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          <span class="sr-only">Cena do (Kč)</span>
          <input class="field sm:w-[130px]" inputMode="numeric" placeholder="Cena do Kč" value={f.max} onInput={(e) => set({ max: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
        </label>
        <label>
          <span class="sr-only">Řazení</span>
          <select class="field" value={f.sort} onChange={(e) => set({ sort: (e.target as HTMLSelectElement).value as SortKey })}>
            <option value="price">Nejlevnější</option>
            <option value="price-desc">Nejdražší</option>
            <option value="name">Podle názvu</option>
          </select>
        </label>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] sm:col-span-4">
          {s.cats.length > 1 && (
            <span class="flex flex-wrap gap-1">
              {(['', ...s.cats] as Array<CategoryKey | ''>).map((c) => (
                <button type="button" class={`btn btn-sm ${f.cat === c ? 'border-ink' : ''}`} onClick={() => set({ cat: c })} aria-pressed={f.cat === c}>
                  {c ? CAT[c].name : 'Vše'}
                </button>
              ))}
            </span>
          )}
          {advCat && (
            <button type="button" class={`btn btn-sm ${advOn ? 'border-ink' : ''}`} aria-expanded={advOpen} onClick={() => setAdvOpen(!advOpen)}>
              <I n="sliders-horizontal" size={14} />
              Další filtry{advOn ? ' (aktivní)' : ''}
            </button>
          )}
          <label class="flex items-center gap-2">
            <input type="checkbox" checked={f.showBad} onChange={(e) => set({ showBad: (e.target as HTMLInputElement).checked })} />
            Zobrazit i nekompatibilní{hiddenBad > 0 && !f.showBad ? ` (skryto ${hiddenBad})` : ''}
          </label>
          {budgetMax != null && budgetMax > 0 && (
            <button type="button" class={`btn btn-sm ${f.max === String(Math.floor(budgetMax / 100)) ? 'border-ink' : ''}`} onClick={() => set({ max: f.max === String(Math.floor(budgetMax / 100)) ? '' : String(Math.floor(budgetMax / 100)) })}>
              Vejde se do {formatCzk(Math.floor(budgetMax / 100) * 100)}
            </button>
          )}
          <span class="ml-auto text-muted" aria-live="polite">
            {data ? plural(list.length) : 'Načítám…'}
          </span>
        </div>
      </div>
      {advOpen && advCat && (
        <div class={`border-b border-line bg-bg px-4 py-2 ${inline ? '' : 'max-h-[45%] shrink-0 overflow-y-auto'}`}>
          <FilterPanel defs={defs} info={advInfo} st={adv} set={setAdv} compact />
          {advOn && (
            <button type="button" class="mb-2 text-[13px] font-bold text-muted underline" onClick={() => setAdv(emptyFilter())}>
              Zrušit další filtry
            </button>
          )}
        </div>
      )}
      <ul class={inline ? '' : 'min-h-0 flex-1 overflow-y-auto'}>
        {list.slice(0, limit).map((d) => {
          const chosen = selected.has(d.row.id);
          const shops = [...new Set(d.row.o.map((o) => o[0]))];
          return (
            <li key={d.row.id} class={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b border-line px-4 py-3 min-[380px]:grid-cols-[auto_minmax(0,1fr)_auto] ${chosen ? 'bg-accent-soft' : ''}`}>
              <Img src={imgAt(d.row.img, 100)} alt="" size={inline ? 64 : 52} />
              <div class="min-w-0">
                {inline ? (
                  <a class="text-[14.5px] font-bold leading-snug hover:underline" href={`/komponenty/${CAT[d.cat].slug}/${d.row.slug}/`} target="_blank">
                    {d.row.n}
                  </a>
                ) : (
                  <p class="text-[14px] font-medium leading-snug">{d.row.n}</p>
                )}
                <p class="mt-0.5 text-[12px] text-muted">{specSummary(d.cat, d.row.sp)}</p>
                <div class="mt-1 flex flex-wrap items-center gap-2">
                  <StatusChip status={d.status} />
                  {budgetMax != null && d.row.p != null && d.row.p > budgetMax && <span class="text-[12px] font-bold text-bad">nad rozpočet o {formatCzk(d.row.p - budgetMax)}</span>}
                  {d.reasons[0] && <span class="text-[12px] text-ink-2">{d.reasons[0].message}</span>}
                </div>
              </div>
              <div class="col-span-2 flex items-center justify-between gap-2 min-[380px]:col-span-1 min-[380px]:flex-col min-[380px]:items-end min-[380px]:justify-start min-[380px]:gap-1.5">
                <span class="num text-[16px] font-extrabold">{formatCzk(d.row.p)}</span>
                {inline ? (
                  <span class="flex items-center gap-1">
                    {shops.slice(0, 2).map((id) => (
                      <ShopLogo id={id} size="sm" />
                    ))}
                    {shops.length > 2 && <span class="text-[11px] text-muted">+{shops.length - 2}</span>}
                  </span>
                ) : (
                  <span class="text-[11px] text-muted">
                    {shops[0] ? merchantName(shops[0]) : ''}
                    {shops.length > 1 ? ` +${shops.length - 1}` : ''}
                  </span>
                )}
                <button type="button" class={`btn btn-sm ${chosen ? '' : 'btn-primary'}`} disabled={chosen} onClick={() => onChoose(d.row.id)}>
                  {chosen ? (
                    <>
                      <I n="check" size={14} />
                      Vybráno
                    </>
                  ) : (
                    chooseLabel
                  )}
                </button>
              </div>
            </li>
          );
        })}
        {data && list.length > limit && (
          <li class="p-4 text-center">
            <button type="button" class="btn" onClick={() => setLimit(limit + PAGE)}>
              Zobrazit dalších {Math.min(PAGE, list.length - limit)}
            </button>
          </li>
        )}
        {data && !list.length && <li class="p-8 text-center text-muted">Filtrům neodpovídá žádný produkt s aktuální nabídkou.</li>}
        {!data && <li class="p-8 text-center text-muted">Načítám produkty…</li>}
      </ul>
    </div>
  );
}
