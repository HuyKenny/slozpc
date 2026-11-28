// Category listing with client-side filters over /data/c/<cat>.json. Filters live in the URL hash (not in indexable URLs),
// so they never create crawlable parameter combinations. The server-rendered first page stays for crawlers and no-JS users.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { CAT, type CategoryKey } from '@/lib/catalog/categories';
import { NA, specRows } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { formatCzk } from '@/lib/pricing';
import { PART_MERCHANTS } from '@/lib/merchants';
import type { CatalogRow, Specs } from '@/types/catalog';
import { loadCategory } from './data';
import { addToCurrent } from './buildStore';
import { addCompare } from './compareStore';
import { SLOT } from '@/lib/catalog/categories';
import { I, ShopLogo } from './ui';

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

const PER = 24;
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
  const active = !!(fl.q || fl.brand || fl.shop || fl.min || fl.max || Object.values(fl.f).some(Boolean));
  const chips = (r: CatalogRow) =>
    specRows(cat, r.sp)
      .filter(([, v]) => v !== NA)
      .slice(0, 3)
      .map(([, v]) => v);

  const filters = (
    <div class="grid gap-4">
      <label class="relative block">
        <span class="sr-only">Hledat v kategorii</span>
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
          <I n="search" size={16} />
        </span>
        <input class="field pl-10" type="search" placeholder="Hledat model" value={fl.q} onInput={(e) => upd({ q: (e.target as HTMLInputElement).value.slice(0, 80) })} />
      </label>
      <label class="grid gap-1 text-[14px] font-bold">
        Výrobce
        <select class="field font-normal" value={fl.brand} onChange={(e) => upd({ brand: (e.target as HTMLSelectElement).value })}>
          <option value="">Všichni výrobci</option>
          {brands.map((b) => (
            <option value={b}>{b}</option>
          ))}
        </select>
      </label>
      <fieldset class="grid gap-1 text-[14px]">
        <legend class="mb-1 font-bold">Cena (Kč)</legend>
        <div class="flex items-center gap-2">
          <label class="flex-1">
            <span class="sr-only">Cena od</span>
            <input class="field" inputMode="numeric" placeholder="od" value={fl.min} onInput={(e) => upd({ min: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
          </label>
          <span class="text-muted">–</span>
          <label class="flex-1">
            <span class="sr-only">Cena do</span>
            <input class="field" inputMode="numeric" placeholder="do" value={fl.max} onInput={(e) => upd({ max: (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 7) })} />
          </label>
        </div>
      </fieldset>
      {facets
        .filter((d) => !(preset && d.key in preset) && (options[d.key]?.length ?? 0) > 1)
        .map((d) => (
          <label class="grid gap-1 text-[14px] font-bold">
            {d.label}
            <select class="field font-normal" value={fl.f[d.key] ?? ''} onChange={(e) => upd({ f: { ...fl.f, [d.key]: (e.target as HTMLSelectElement).value } })}>
              <option value="">Vše</option>
              {options[d.key]!.map(([v, n]) => (
                <option value={v}>
                  {d.fmt ? d.fmt(v) : v} ({n})
                </option>
              ))}
            </select>
          </label>
        ))}
      {PART_MERCHANTS.length > 1 && (
        <fieldset class="grid gap-2 text-[14px]">
          <legend class="mb-1 font-bold">Obchod</legend>
          {PART_MERCHANTS.map((m) => (
            <label class="flex items-center gap-2">
              <input type="radio" name="obchod" checked={fl.shop === m.id} onChange={() => upd({ shop: m.id })} />
              <ShopLogo id={m.id} size="sm" />
            </label>
          ))}
          <label class="flex items-center gap-2">
            <input type="radio" name="obchod" checked={!fl.shop} onChange={() => upd({ shop: '' })} />
            Všechny obchody
          </label>
        </fieldset>
      )}
      {active && (
        <button type="button" class="btn btn-sm" onClick={() => upd({ ...empty })}>
          <I n="x" size={14} />
          Zrušit filtry
        </button>
      )}
    </div>
  );

  return (
    <div class="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside class="hidden lg:block" aria-label="Filtry">
        <div class="card sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto p-4">{filters}</div>
      </aside>
      <div class="min-w-0">
        <div class="mb-4 flex flex-wrap items-center gap-2">
          <details class="lg:hidden">
            <summary class="btn btn-sm list-none [&::-webkit-details-marker]:hidden">
              <I n="sliders-horizontal" size={15} />
              Filtry{active ? ' (aktivní)' : ''}
            </summary>
            <div class="card mt-2 p-4">{filters}</div>
          </details>
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Řazení">
            {(
              [
                ['price', 'Nejlevnější'],
                ['price-desc', 'Nejdražší'],
                ['name', 'Podle názvu'],
                ...(extra ? [['spec', extra.label] as [string, string]] : []),
              ] as Array<[string, string]>
            ).map(([v, l]) => (
              <button type="button" aria-pressed={fl.sort === v} class={`btn btn-sm ${fl.sort === v ? 'btn-primary' : ''}`} onClick={() => upd({ sort: v })}>
                {l}
              </button>
            ))}
          </div>
          <span class="ml-auto text-[14px] text-muted" aria-live="polite">
            {list.length} {list.length === 1 ? 'produkt' : list.length >= 2 && list.length <= 4 ? 'produkty' : 'produktů'}
          </span>
        </div>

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
                <div class="mt-auto pt-3">
                  <p class="num text-[19px] font-extrabold leading-tight">
                    {r.s > 1 && <span class="text-[13px] font-semibold text-muted">od </span>}
                    {formatCzk(r.p)}
                  </p>
                  <p class="mt-0.5 text-[12px] text-muted">{r.d == null ? 'dostupnost neuvedena' : r.d === 0 ? 'skladem' : `do ${r.d} dnů`}</p>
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
            <button type="button" class="btn btn-sm" disabled={page <= 1} onClick={() => (upd({ page: page - 1 }), scrollTo({ top: 0 }))}>
              Předchozí
            </button>
            <span class="num text-[14px] text-muted">
              {page} / {pages}
            </span>
            <button type="button" class="btn btn-sm" disabled={page >= pages} onClick={() => (upd({ page: page + 1 }), scrollTo({ top: 0 }))}>
              Další
            </button>
          </nav>
        )}
      </div>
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
