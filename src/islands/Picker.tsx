// Product picker dialog for one configurator slot: search, brand and price filters, sorting and a compatibility filter
// that hides parts with a documented conflict (they can still be shown, with the reason).
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CAT, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import type { CheckResult, Status } from '@/lib/compatibility';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { formatCzk } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import type { CatalogRow } from '@/types/catalog';
import { loadCategory } from './data';
import { I, Img, StatusChip } from './ui';

interface Props {
  slot: SlotKey;
  onClose: () => void;
  onChoose: (id: string) => void;
  statusFor: (row: CatalogRow, cat: CategoryKey) => { status: Status; reasons: CheckResult[] };
  selected: Set<string>;
}

const PAGE = 40;
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export function Picker({ slot, onClose, onChoose, statusFor, selected }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Array<{ row: CatalogRow; cat: CategoryKey }> | null>(null);
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState('');
  const [cat, setCat] = useState<CategoryKey | ''>('');
  const [sort, setSort] = useState<'price' | 'price-desc' | 'name'>('price');
  const [showBad, setShowBad] = useState(false);
  const [max, setMax] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const s = SLOT[slot];

  useEffect(() => {
    ref.current?.showModal();
    Promise.all(s.cats.map(async (c) => (await loadCategory(c)).map((row) => ({ row, cat: c })))).then((x) => setData(x.flat()));
  }, [slot]);

  const withStatus = useMemo(() => (data ?? []).map((d) => ({ ...d, ...statusFor(d.row, d.cat) })), [data, statusFor]);
  const brands = useMemo(() => [...new Set(withStatus.map((d) => d.row.b).filter((b): b is string => !!b))].sort((a, b) => a.localeCompare(b, 'cs')), [withStatus]);
  const list = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    const maxH = /^\d+$/.test(max) ? Number(max) * 100 : null;
    return withStatus
      .filter((d) => (showBad || d.status !== 'INCOMPATIBLE') && d.row.p != null)
      .filter((d) => !brand || d.row.b === brand)
      .filter((d) => !cat || d.cat === cat)
      .filter((d) => maxH == null || (d.row.p ?? 0) <= maxH)
      .filter((d) => !words.length || words.every((w) => fold(`${d.row.n} ${d.row.b ?? ''}`).includes(w)))
      .sort((a, b) => (sort === 'name' ? a.row.n.localeCompare(b.row.n, 'cs') : sort === 'price-desc' ? (b.row.p ?? 0) - (a.row.p ?? 0) : (a.row.p ?? 0) - (b.row.p ?? 0)));
  }, [withStatus, q, brand, cat, sort, showBad, max]);
  const hiddenBad = withStatus.filter((d) => d.status === 'INCOMPATIBLE').length;

  return (
    <dialog
      ref={ref}
      class="m-auto h-[min(92dvh,860px)] w-[min(96vw,980px)] max-w-none overflow-hidden rounded-lg border border-line bg-bg p-0 text-ink shadow-2xl backdrop:bg-black/40"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="picker-h"
    >
      <div class="flex h-full flex-col">
        <div class="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id="picker-h" class="text-[17px] font-semibold">
            Vybrat: {s.name.toLowerCase()}
          </h2>
          <button type="button" class="btn btn-sm btn-ghost" onClick={() => ref.current?.close()} aria-label="Zavřít">
            <I n="x" size={18} />
          </button>
        </div>
        <div class="grid gap-2 border-b border-line bg-bg-2 px-4 py-3 sm:grid-cols-[1fr_auto_auto_auto]">
          <label class="relative">
            <span class="sr-only">Hledat</span>
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              <I n="search" size={16} />
            </span>
            <input class="field pl-9" type="search" placeholder="Hledat model nebo výrobce" value={q} onInput={(e) => (setQ((e.target as HTMLInputElement).value), setLimit(PAGE))} autoFocus />
          </label>
          <label>
            <span class="sr-only">Výrobce</span>
            <select class="field" value={brand} onChange={(e) => (setBrand((e.target as HTMLSelectElement).value), setLimit(PAGE))}>
              <option value="">Všichni výrobci</option>
              {brands.map((b) => (
                <option value={b}>{b}</option>
              ))}
            </select>
          </label>
          <label>
            <span class="sr-only">Cena do (Kč)</span>
            <input class="field w-[130px]" inputMode="numeric" placeholder="Cena do Kč" value={max} onInput={(e) => setMax((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7))} />
          </label>
          <label>
            <span class="sr-only">Řazení</span>
            <select class="field" value={sort} onChange={(e) => setSort((e.target as HTMLSelectElement).value as typeof sort)}>
              <option value="price">Nejlevnější</option>
              <option value="price-desc">Nejdražší</option>
              <option value="name">Podle názvu</option>
            </select>
          </label>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] sm:col-span-4">
            {s.cats.length > 1 && (
              <span class="flex gap-1">
                {(['', ...s.cats] as Array<CategoryKey | ''>).map((c) => (
                  <button type="button" class={`btn btn-sm ${cat === c ? 'border-ink' : ''}`} onClick={() => setCat(c)} aria-pressed={cat === c}>
                    {c ? CAT[c].name : 'Vše'}
                  </button>
                ))}
              </span>
            )}
            <label class="flex items-center gap-2">
              <input type="checkbox" checked={showBad} onChange={(e) => setShowBad((e.target as HTMLInputElement).checked)} />
              Zobrazit i nekompatibilní{hiddenBad > 0 && !showBad ? ` (skryto ${hiddenBad})` : ''}
            </label>
            <span class="ml-auto text-muted" aria-live="polite">
              {data ? `${list.length} ${list.length === 1 ? 'produkt' : list.length >= 2 && list.length <= 4 ? 'produkty' : 'produktů'}` : 'Načítám…'}
            </span>
          </div>
        </div>
        <ul class="min-h-0 flex-1 overflow-y-auto">
          {list.slice(0, limit).map((d) => (
            <li key={d.row.id} class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-4 py-3">
              <Img src={imgAt(d.row.img, 100)} alt="" size={52} />
              <div class="min-w-0">
                <p class="text-[14px] font-medium leading-snug">{d.row.n}</p>
                <p class="mt-0.5 text-[12px] text-muted">{specSummary(d.cat, d.row.sp)}</p>
                <div class="mt-1 flex flex-wrap items-center gap-2">
                  <StatusChip status={d.status} />
                  {d.reasons[0] && <span class="text-[12px] text-ink-2">{d.reasons[0].message}</span>}
                </div>
              </div>
              <div class="flex flex-col items-end gap-1.5">
                <span class="num text-[15px] font-semibold">{formatCzk(d.row.p)}</span>
                <span class="text-[11px] text-muted">{d.row.o[0] ? merchantName(d.row.o[0][0]) : ''}{d.row.s > 1 ? ` +${d.row.s - 1}` : ''}</span>
                <button type="button" class="btn btn-sm btn-primary" disabled={selected.has(d.row.id)} onClick={() => onChoose(d.row.id)}>
                  {selected.has(d.row.id) ? 'Vybráno' : 'Vybrat'}
                </button>
              </div>
            </li>
          ))}
          {data && list.length > limit && (
            <li class="p-4 text-center">
              <button type="button" class="btn" onClick={() => setLimit(limit + PAGE)}>
                Zobrazit dalších {Math.min(PAGE, list.length - limit)}
              </button>
            </li>
          )}
          {data && !list.length && <li class="p-8 text-center text-muted">Filtrům neodpovídá žádný produkt s aktuální nabídkou.</li>}
        </ul>
      </div>
    </dialog>
  );
}
