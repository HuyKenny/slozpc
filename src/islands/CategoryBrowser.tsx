// Category listing with client-side filters over /data/c/<cat>.json. Filters live in the URL hash (not in indexable URLs),
// so they never create crawlable parameter combinations. The server-rendered first page stays for crawlers and no-JS users.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { CAT, type CategoryKey } from '@/lib/catalog/categories';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { formatCzk } from '@/lib/pricing';
import { merchantName, MERCHANTS } from '@/lib/merchants';
import type { CatalogRow, Specs } from '@/types/catalog';
import { loadCategory } from './data';
import { addToCurrent } from './buildStore';
import { addCompare } from './compareStore';
import { SLOT } from '@/lib/catalog/categories';
import { I, Img } from './ui';

type FacetDef = { key: keyof Specs; label: string; fmt?: (v: string) => string };
const FF: Record<string, string> = { ITX: 'Mini-ITX', mATX: 'Micro-ATX', ATX: 'ATX', 'E-ATX': 'E-ATX' };
const gbf = (v: string) => (Number(v) >= 1000 && Number(v) % 1000 === 0 ? `${Number(v) / 1000} TB` : `${v} GB`);
const FACETS: Partial<Record<CategoryKey, FacetDef[]>> = {
  cpu: [
    { key: 'socket', label: 'Patice' },
    { key: 'cores', label: 'Jádra' },
    { key: 'igpu', label: 'Integrovaná grafika', fmt: (v) => (v === 'true' ? 'ano' : 'ne') },
  ],
  motherboard: [
    { key: 'socket', label: 'Patice' },
    { key: 'chipset', label: 'Čipová sada' },
    { key: 'formFactor', label: 'Formát', fmt: (v) => FF[v] ?? v },
    { key: 'memoryType', label: 'Paměť' },
    { key: 'wifi', label: 'Wi-Fi', fmt: (v) => (v === 'true' ? 'ano' : 'ne') },
  ],
  ram: [
    { key: 'memoryType', label: 'Typ' },
    { key: 'ramTotalGb', label: 'Kapacita', fmt: gbf },
    { key: 'ramModules', label: 'Moduly', fmt: (v) => `${v} ×` },
    { key: 'ramSpeedMts', label: 'Rychlost', fmt: (v) => `${v} MT/s` },
  ],
  gpu: [
    { key: 'gpuChip', label: 'Čip' },
    { key: 'vramGb', label: 'Paměť', fmt: (v) => `${v} GB` },
    { key: 'gpuVendor', label: 'Výrobce čipu' },
  ],
  ssd: [
    { key: 'capacityGb', label: 'Kapacita', fmt: gbf },
    { key: 'storageInterface', label: 'Rozhraní' },
    { key: 'storageFormat', label: 'Formát' },
  ],
  hdd: [
    { key: 'capacityGb', label: 'Kapacita', fmt: gbf },
    { key: 'storageFormat', label: 'Formát' },
  ],
  psu: [
    { key: 'psuW', label: 'Výkon', fmt: (v) => `${v} W` },
    { key: 'psuFormat', label: 'Formát' },
    { key: 'psuEfficiency', label: 'Účinnost' },
    { key: 'psuModular', label: 'Modularita' },
  ],
  case: [
    { key: 'caseFormFactors', label: 'Formát desky', fmt: (v) => FF[v] ?? v },
    { key: 'caseSize', label: 'Velikost' },
  ],
  cooler: [{ key: 'coolerSockets', label: 'Patice' }],
  aio: [
    { key: 'radiatorMm', label: 'Radiátor', fmt: (v) => `${v} mm` },
    { key: 'coolerSockets', label: 'Patice' },
  ],
  fan: [{ key: 'fanMm', label: 'Velikost', fmt: (v) => `${v} mm` }],
  monitor: [
    { key: 'screenInch', label: 'Úhlopříčka', fmt: (v) => `${v.replace('.', ',')}"` },
    { key: 'resolution', label: 'Rozlišení' },
    { key: 'refreshHz', label: 'Frekvence', fmt: (v) => `${v} Hz` },
    { key: 'panel', label: 'Panel' },
  ],
  keyboard: [{ key: 'wireless', label: 'Bezdrátová', fmt: (v) => (v === 'true' ? 'ano' : 'ne') }],
  mouse: [{ key: 'wireless', label: 'Bezdrátová', fmt: (v) => (v === 'true' ? 'ano' : 'ne') }],
  headset: [{ key: 'wireless', label: 'Bezdrátový', fmt: (v) => (v === 'true' ? 'ano' : 'ne') }],
};
const SORT_EXTRA: Partial<Record<CategoryKey, { key: keyof Specs; label: string }>> = {
  cpu: { key: 'cores', label: 'Nejvíc jader' },
  gpu: { key: 'vramGb', label: 'Nejvíc paměti' },
  ram: { key: 'ramTotalGb', label: 'Největší kapacita' },
  ssd: { key: 'capacityGb', label: 'Největší kapacita' },
  hdd: { key: 'capacityGb', label: 'Největší kapacita' },
  psu: { key: 'psuW', label: 'Nejvyšší výkon' },
  monitor: { key: 'refreshHz', label: 'Nejvyšší frekvence' },
  case: { key: 'caseMaxGpuMm', label: 'Nejdelší grafika' },
};

const PER = 30;
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
const valuesOf = (v: unknown): string[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]);

interface Filters {
  q: string;
  brand: string;
  shop: string;
  min: string;
  max: string;
  sort: string;
  page: number;
  f: Record<string, string>;
}
const empty: Filters = { q: '', brand: '', shop: '', min: '', max: '', sort: 'price', page: 1, f: {} };

function readHash(): Filters {
  try {
    const p = new URLSearchParams(location.hash.slice(1));
    const f: Record<string, string> = {};
    for (const [k, v] of p) if (k.startsWith('f.')) f[k.slice(2)] = v.slice(0, 60);
    return { q: (p.get('q') ?? '').slice(0, 80), brand: p.get('vyrobce') ?? '', shop: p.get('obchod') ?? '', min: (p.get('od') ?? '').replace(/\D/g, ''), max: (p.get('do') ?? '').replace(/\D/g, ''), sort: p.get('razeni') ?? 'price', page: Math.max(1, Number(p.get('strana')) || 1), f };
  } catch {
    return empty;
  }
}
function writeHash(x: Filters) {
  const p = new URLSearchParams();
  if (x.q) p.set('q', x.q);
  if (x.brand) p.set('vyrobce', x.brand);
  if (x.shop) p.set('obchod', x.shop);
  if (x.min) p.set('od', x.min);
  if (x.max) p.set('do', x.max);
  if (x.sort !== 'price') p.set('razeni', x.sort);
  if (x.page > 1) p.set('strana', String(x.page));
  for (const [k, v] of Object.entries(x.f)) if (v) p.set(`f.${k}`, v);
  const h = p.toString();
  history.replaceState(null, '', h ? `#${h}` : location.pathname + location.search);
}

export default function CategoryBrowser({ cat, preset }: { cat: CategoryKey; preset?: Record<string, string> }) {
  const [rows, setRows] = useState<CatalogRow[] | null>(null);
  const [fl, setFl] = useState<Filters>(empty);
  const [msg, setMsg] = useState('');
  const facets = FACETS[cat] ?? [];
  const extra = SORT_EXTRA[cat];

  useEffect(() => {
    setFl(readHash());
    loadCategory(cat).then((r) => {
      setRows(r);
      const ssr = document.getElementById('ssr-list');
      if (ssr) ssr.hidden = true;
    });
  }, [cat]);
  const upd = (patch: Partial<Filters>) => {
    const next = { ...fl, ...patch, page: patch.page ?? 1 };
    setFl(next);
    writeHash(next);
  };

  const base = useMemo(() => (rows ?? []).filter((r) => r.p != null && Object.entries(preset ?? {}).every(([k, v]) => (k === 'brand' ? r.b === v : valuesOf(r.sp[k as keyof Specs]).includes(v)))), [rows, preset]);
  const options = useMemo(() => {
    const o: Record<string, Array<[string, number]>> = {};
    for (const d of facets) {
      const m = new Map<string, number>();
      for (const r of base) for (const v of valuesOf(r.sp[d.key])) m.set(v, (m.get(v) ?? 0) + 1);
      o[d.key] = [...m.entries()].sort((a, b) => (Number.isFinite(Number(a[0])) && Number.isFinite(Number(b[0])) ? Number(a[0]) - Number(b[0]) : a[0].localeCompare(b[0], 'cs')));
    }
    return o;
  }, [base]);
  const brands = useMemo(() => [...new Set(base.map((r) => r.b).filter((b): b is string => !!b))].sort((a, b) => a.localeCompare(b, 'cs')), [base]);

  const list = useMemo(() => {
    const words = fold(fl.q).split(/\s+/).filter(Boolean);
    const min = fl.min ? Number(fl.min) * 100 : null;
    const max = fl.max ? Number(fl.max) * 100 : null;
    const out = base.filter(
      (r) =>
        (!fl.brand || r.b === fl.brand) &&
        (!fl.shop || r.o.some((o) => o[0] === fl.shop)) &&
        (min == null || (r.p ?? 0) >= min) &&
        (max == null || (r.p ?? 0) <= max) &&
        Object.entries(fl.f).every(([k, v]) => !v || valuesOf(r.sp[k as keyof Specs]).includes(v)) &&
        (!words.length || words.every((w) => fold(`${r.n} ${r.b ?? ''}`).includes(w))),
    );
    const num = (r: CatalogRow, k: keyof Specs) => Number(r.sp[k] ?? -1);
    out.sort((a, b) =>
      fl.sort === 'name' ? a.n.localeCompare(b.n, 'cs') : fl.sort === 'price-desc' ? (b.p ?? 0) - (a.p ?? 0) : fl.sort === 'spec' && extra ? num(b, extra.key) - num(a, extra.key) || (a.p ?? 0) - (b.p ?? 0) : (a.p ?? 0) - (b.p ?? 0),
    );
    return out;
  }, [base, fl]);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const page = Math.min(fl.page, pages);
  const shown = list.slice((page - 1) * PER, page * PER);
  const href = (r: CatalogRow) => `/komponenty/${CAT[cat].slug}/${r.slug}/`;

  if (!rows) return null;
  return (
    <div>
      <div class="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label class="relative sm:col-span-2">
          <span class="sr-only">Hledat v kategorii</span>
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <I n="search" size={16} />
          </span>
          <input class="field pl-9" type="search" placeholder={`Hledat v kategorii ${CAT[cat].name.toLowerCase()}`} value={fl.q} onInput={(e) => upd({ q: (e.target as HTMLInputElement).value.slice(0, 80) })} />
        </label>
        <label>
          <span class="sr-only">Výrobce</span>
          <select class="field" value={fl.brand} onChange={(e) => upd({ brand: (e.target as HTMLSelectElement).value })}>
            <option value="">Všichni výrobci</option>
            {brands.map((b) => (
              <option value={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          <span class="sr-only">Řazení</span>
          <select class="field" value={fl.sort} onChange={(e) => upd({ sort: (e.target as HTMLSelectElement).value })}>
            <option value="price">Od nejlevnějšího</option>
            <option value="price-desc">Od nejdražšího</option>
            <option value="name">Podle názvu</option>
            {extra && <option value="spec">{extra.label}</option>}
          </select>
        </label>
        {facets
          .filter((d) => !(preset && d.key in preset) && (options[d.key]?.length ?? 0) > 1)
          .map((d) => (
            <label>
              <span class="sr-only">{d.label}</span>
              <select class="field" value={fl.f[d.key] ?? ''} onChange={(e) => upd({ f: { ...fl.f, [d.key]: (e.target as HTMLSelectElement).value } })}>
                <option value="">{d.label}: vše</option>
                {options[d.key]!.map(([v, n]) => (
                  <option value={v}>
                    {d.fmt ? d.fmt(v) : v} ({n})
                  </option>
                ))}
              </select>
            </label>
          ))}
        <div class="flex items-center gap-2">
          <label class="flex-1">
            <span class="sr-only">Cena od (Kč)</span>
            <input class="field" inputMode="numeric" placeholder="Cena od" value={fl.min} onInput={(e) => upd({ min: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
          </label>
          <span class="text-muted">–</span>
          <label class="flex-1">
            <span class="sr-only">Cena do (Kč)</span>
            <input class="field" inputMode="numeric" placeholder="do Kč" value={fl.max} onInput={(e) => upd({ max: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
          </label>
        </div>
        {MERCHANTS.length > 1 && (
          <label>
            <span class="sr-only">Obchod</span>
            <select class="field" value={fl.shop} onChange={(e) => upd({ shop: (e.target as HTMLSelectElement).value })}>
              <option value="">Všechny obchody</option>
              {MERCHANTS.map((m) => (
                <option value={m.id}>{m.name}</option>
              ))}
            </select>
          </label>
        )}
        <div class="flex items-center justify-between gap-2 text-[13px] text-muted sm:col-span-2 lg:col-span-4">
          <span aria-live="polite">
            {list.length} {list.length === 1 ? 'produkt' : list.length >= 2 && list.length <= 4 ? 'produkty' : 'produktů'}
          </span>
          {(fl.q || fl.brand || fl.shop || fl.min || fl.max || Object.values(fl.f).some(Boolean)) && (
            <button type="button" class="link" onClick={() => upd({ ...empty })}>
              Zrušit filtry
            </button>
          )}
        </div>
      </div>

      <div class="card overflow-hidden">
        <ul>
          {shown.map((r) => (
            <li key={r.id} class="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-b border-line px-3 py-3 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:px-4">
              <Img src={imgAt(r.img, 100)} alt="" size={64} />
              <div class="min-w-0">
                <a href={href(r)} class="text-[15px] font-medium leading-snug text-ink hover:underline">
                  {r.n}
                </a>
                <p class="mt-0.5 text-[13px] text-muted">{specSummary(cat, r.sp)}</p>
                <p class="mt-0.5 text-[12px] text-muted">
                  {r.o[0] && merchantName(r.o[0][0])}
                  {r.s > 1 && ` a ${r.s - 1} další`} · {r.d == null ? 'dostupnost neuvedena' : r.d === 0 ? 'skladem' : `do ${r.d} dnů`}
                </p>
              </div>
              <div class="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col sm:items-end">
                <span class="num text-[16px] font-semibold">{r.s > 1 ? 'od ' : ''}{formatCzk(r.p)}</span>
                <span class="flex gap-1">
                  <button type="button" class="btn btn-sm" onClick={() => (addToCurrent({ slot: CAT[cat].slot, id: r.id, qty: 1 }, SLOT[CAT[cat].slot].multi), setMsg(`Přidáno do sestavy: ${r.n}`))}>
                    <I n="plus" size={14} />
                    Do sestavy
                  </button>
                  <button type="button" class="btn btn-sm btn-ghost" aria-label={`Porovnat ${r.n}`} title="Porovnat" onClick={() => (addCompare(cat, r.id), setMsg(`Přidáno do porovnání: ${r.n}`))}>
                    <I n="scale" size={15} />
                  </button>
                </span>
              </div>
            </li>
          ))}
          {!shown.length && <li class="p-8 text-center text-muted">Filtrům neodpovídá žádný produkt.</li>}
        </ul>
      </div>
      {pages > 1 && (
        <nav class="mt-4 flex items-center justify-center gap-2" aria-label="Stránkování">
          <button type="button" class="btn btn-sm" disabled={page <= 1} onClick={() => (upd({ page: page - 1 }), scrollTo({ top: 0 }))}>
            Předchozí
          </button>
          <span class="num text-[13px] text-muted">
            {page} / {pages}
          </span>
          <button type="button" class="btn btn-sm" disabled={page >= pages} onClick={() => (upd({ page: page + 1 }), scrollTo({ top: 0 }))}>
            Další
          </button>
        </nav>
      )}
      <div role="status" aria-live="polite" class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        {msg && (
          <p class="flex items-center gap-3 rounded-md bg-ink px-3 py-2 text-[13px] text-bg shadow-lg">
            <span class="line-clamp-1 max-w-[60vw]">{msg}</span>
            <a class="underline" href={msg.startsWith('Přidáno do porovnání') ? '/porovnani/' : '/konfigurator/'}>
              Otevřít
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
