// Filter panel shared by the category pages and the configurator's part lists (see src/lib/catalog/filters.ts).
import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { activeChips, fold, type FacetDef, type FacetInfo, type FilterState } from '@/lib/catalog/filters';
import { merchantName } from '@/lib/merchants';
import { I, ShopLogo } from '../ui';

interface Props {
  defs: FacetDef[];
  info: Record<string, FacetInfo>;
  st: FilterState;
  set: (st: FilterState) => void;
  /** Facet keys that are fixed by the page (indexable facet landing pages): hidden. */
  locked?: string[];
  /** Compact = inside the configurator's part list (no search box, no shop logos). */
  compact?: boolean;
  /** Extra controls rendered first (e.g. "only compatible with my build"). */
  children?: ComponentChildren;
}

const SHOW = 6;

export function FilterPanel({ defs, info, st, set, locked = [], compact, children }: Props) {
  const visible = defs.filter((d) => !locked.includes(d.key) && useful(d, info[d.key]));
  const main = visible.filter((d) => !d.more);
  const more = visible.filter((d) => d.more);
  const moreActive = more.some((d) => isActive(d, st));
  return (
    <div class={compact ? 'grid items-start gap-x-6 sm:grid-cols-2' : 'grid gap-1'}>
      {children}
      <Group title="Dostupnost" open>
        <div class="flex flex-wrap gap-1.5" role="group" aria-label="Dostupnost">
          {(
            [
              ['', 'Vše'],
              ['now', 'Skladem'],
              ['3', 'Do 3 dnů'],
            ] as const
          ).map(([v, l]) => (
            <button type="button" aria-pressed={st.stock === v} class={`btn btn-sm ${st.stock === v ? 'btn-primary' : ''}`} onClick={() => set({ ...st, stock: v, page: 1 })}>
              {l}
            </button>
          ))}
        </div>
        <label class="mt-2 flex items-center gap-2 text-[14px]">
          <input type="checkbox" checked={st.multiShop} onChange={(e) => set({ ...st, multiShop: (e.target as HTMLInputElement).checked, page: 1 })} />
          Jen produkty ve více obchodech
        </label>
      </Group>
      {main.map((d) => (
        <Facet def={d} info={info[d.key]!} st={st} set={set} compact={compact} />
      ))}
      {more.length > 0 && (
        <details class={`group/more border-t border-line pt-2 ${compact ? 'sm:col-span-2' : ''}`} open={moreActive}>
          <summary class="flex cursor-pointer list-none items-center justify-between py-2 text-[14px] font-bold [&::-webkit-details-marker]:hidden">
            Další parametry ({more.length})
            <I n="chevron-down" size={16} class="transition-transform group-open/more:rotate-180" />
          </summary>
          <div class={compact ? 'grid items-start gap-x-6 sm:grid-cols-2' : ''}>
            {more.map((d) => (
              <Facet def={d} info={info[d.key]!} st={st} set={set} compact={compact} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

const useful = (d: FacetDef, i: FacetInfo | undefined) => !!i && (d.type === 'range' ? i.min != null && i.max != null && i.max > i.min : i.options.length > 1);
const isActive = (d: FacetDef, st: FilterState) =>
  d.type === 'multi' ? !!st.multi[d.key]?.length : d.type === 'range' ? !!st.range[d.key] && (st.range[d.key]![0] != null || st.range[d.key]![1] != null) : st.bool[d.key] !== undefined;

function Group({ title, open, children, active }: { title: string; open?: boolean; active?: boolean; children: ComponentChildren }) {
  return (
    <details class="group border-t border-line py-1 first:border-t-0" open={open || active}>
      <summary class="flex cursor-pointer list-none items-center justify-between gap-2 py-2 text-[14px] font-bold [&::-webkit-details-marker]:hidden">
        <span class="flex items-center gap-1.5">
          {title}
          {active && <span class="h-2 w-2 rounded-full bg-accent" aria-label="aktivní" />}
        </span>
        <I n="chevron-down" size={16} class="transition-transform group-open:rotate-180" />
      </summary>
      <div class="pb-3">{children}</div>
    </details>
  );
}

function Facet({ def, info, st, set, compact }: { def: FacetDef; info: FacetInfo; st: FilterState; set: (s: FilterState) => void; compact?: boolean }) {
  const active = isActive(def, st);
  return (
    <Group title={def.label} open={!def.more && (def.type !== 'multi' || info.options.length <= 8)} active={active}>
      {def.type === 'multi' ? <MultiFacet def={def} info={info} st={st} set={set} compact={compact} /> : def.type === 'range' ? <RangeFacet def={def} info={info} st={st} set={set} /> : <BoolFacet def={def} info={info} st={st} set={set} />}
    </Group>
  );
}

function MultiFacet({ def, info, st, set, compact }: { def: FacetDef; info: FacetInfo; st: FilterState; set: (s: FilterState) => void; compact?: boolean }) {
  const [all, setAll] = useState(false);
  const [q, setQ] = useState('');
  const chosen = st.multi[def.key] ?? [];
  const opts = info.options.filter(([v]) => !q || fold(def.fmt ? def.fmt(v) : v).includes(fold(q)));
  // Chosen and non-empty options first, so the short list shows what matters.
  const ordered = def.key === 'brand' || def.key === 'shop' ? [...opts].sort((a, b) => Number(chosen.includes(b[0])) - Number(chosen.includes(a[0])) || b[1] - a[1]) : opts;
  const shown = all || q ? ordered : ordered.slice(0, SHOW);
  const toggle = (v: string, on: boolean) => set({ ...st, page: 1, multi: { ...st.multi, [def.key]: on ? [...chosen, v] : chosen.filter((x) => x !== v) } });
  return (
    <div class="grid gap-1">
      {def.search && info.options.length > 10 && (
        <input class="field !py-1.5 text-[14px]" type="search" placeholder={`Hledat: ${def.label.toLowerCase()}`} value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value.slice(0, 40))} />
      )}
      <ul class="grid gap-0.5">
        {shown.map(([v, n]) => {
          const on = chosen.includes(v);
          const dead = n === 0 && !on;
          return (
            <li>
              <label class={`flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-[14px] hover:bg-bg-2 ${dead ? 'opacity-45' : ''}`}>
                <input type="checkbox" checked={on} disabled={dead} onChange={(e) => toggle(v, (e.target as HTMLInputElement).checked)} />
                <span class="min-w-0 flex-1 truncate">{def.key === 'shop' && !compact ? <ShopLogo id={v} size="sm" /> : def.key === 'shop' ? merchantName(v) : def.fmt ? def.fmt(v) : v}</span>
                <span class="num text-[12px] text-muted">{n}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {!q && ordered.length > SHOW && (
        <button type="button" class="justify-self-start text-[13px] font-bold text-accent-ink hover:underline" onClick={() => setAll(!all)}>
          {all ? 'Méně' : `Zobrazit další (${ordered.length - SHOW})`}
        </button>
      )}
    </div>
  );
}

function RangeFacet({ def, info, st, set }: { def: FacetDef; info: FacetInfo; st: FilterState; set: (s: FilterState) => void }) {
  const lo = info.min!;
  const hi = info.max!;
  const cur = st.range[def.key] ?? [null, null];
  const [a, setA] = useState(cur[0] != null ? String(cur[0]) : '');
  const [b, setB] = useState(cur[1] != null ? String(cur[1]) : '');
  useEffect(() => {
    setA(cur[0] != null ? String(cur[0]) : '');
    setB(cur[1] != null ? String(cur[1]) : '');
  }, [cur[0], cur[1]]);
  const step = def.step ?? 1;
  const commit = (x: number | null, y: number | null) => {
    // Values at the data bounds mean "no limit", so new products outside today's range aren't hidden by accident.
    const nx = x == null || x <= lo ? null : Math.min(x, hi);
    const ny = y == null || y >= hi ? null : Math.max(y, lo);
    set({ ...st, page: 1, range: { ...st.range, [def.key]: nx != null && ny != null && nx > ny ? [ny, nx] : [nx, ny] } });
  };
  const parse = (s: string) => (s.trim() === '' ? null : Number(s.replace(/\s/g, '').replace(',', '.')));
  const va = cur[0] ?? lo;
  const vb = cur[1] ?? hi;
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const u = def.unit ? ` ${def.unit}` : '';
  return (
    <div class="grid gap-2">
      <div class="relative h-6">
        <div class="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-bg-3" />
        <div class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent" style={{ left: `${pct(va)}%`, right: `${100 - pct(vb)}%` }} />
        <input
          type="range"
          class="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
          min={lo}
          max={hi}
          step={step}
          value={va}
          aria-label={`${def.label} od`}
          onInput={(e) => commit(Math.min(Number((e.target as HTMLInputElement).value), vb), cur[1])}
        />
        <input
          type="range"
          class="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
          min={lo}
          max={hi}
          step={step}
          value={vb}
          aria-label={`${def.label} do`}
          onInput={(e) => commit(cur[0], Math.max(Number((e.target as HTMLInputElement).value), va))}
        />
      </div>
      <div class="flex items-center gap-2">
        <label class="flex-1">
          <span class="sr-only">{def.label} od</span>
          <input class="field !py-1.5 text-[14px]" inputMode="decimal" placeholder={`od ${fmtN(lo)}`} value={a} onInput={(e) => setA((e.target as HTMLInputElement).value.slice(0, 9))} onChange={() => commit(parse(a), cur[1])} />
        </label>
        <span class="text-muted">–</span>
        <label class="flex-1">
          <span class="sr-only">{def.label} do</span>
          <input class="field !py-1.5 text-[14px]" inputMode="decimal" placeholder={`do ${fmtN(hi)}`} value={b} onInput={(e) => setB((e.target as HTMLInputElement).value.slice(0, 9))} onChange={() => commit(cur[0], parse(b))} />
        </label>
      </div>
      <p class="text-[12px] text-muted">
        Rozsah {fmtN(lo)} až {fmtN(hi)}
        {u}
        {info.missing > 0 && ` · ${info.missing} bez údaje (při omezení se skryjí)`}
      </p>
    </div>
  );
}
const fmtN = (n: number) => n.toLocaleString('cs-CZ', { maximumFractionDigits: 1 });

function BoolFacet({ def, info, st, set }: { def: FacetDef; info: FacetInfo; st: FilterState; set: (s: FilterState) => void }) {
  const cur = st.bool[def.key];
  const count = (v: string) => info.options.find(([x]) => x === v)?.[1] ?? 0;
  const pick = (v: boolean | undefined) => {
    const bool = { ...st.bool };
    if (v === undefined) delete bool[def.key];
    else bool[def.key] = v;
    set({ ...st, page: 1, bool });
  };
  return (
    <div class="flex flex-wrap gap-1.5" role="group" aria-label={def.label}>
      <button type="button" aria-pressed={cur === undefined} class={`btn btn-sm ${cur === undefined ? 'btn-primary' : ''}`} onClick={() => pick(undefined)}>
        Vše
      </button>
      <button type="button" aria-pressed={cur === true} class={`btn btn-sm ${cur === true ? 'btn-primary' : ''}`} onClick={() => pick(true)}>
        Ano <span class="num text-[11.5px] opacity-70">{count('true')}</span>
      </button>
      <button type="button" aria-pressed={cur === false} class={`btn btn-sm ${cur === false ? 'btn-primary' : ''}`} onClick={() => pick(false)}>
        Ne <span class="num text-[11.5px] opacity-70">{count('false')}</span>
      </button>
    </div>
  );
}

/** Removable chips of the active filters, above the results. */
export function ActiveChips({ defs, st, set, locked = [], onClear }: { defs: FacetDef[]; st: FilterState; set: (s: FilterState) => void; locked?: string[]; onClear: () => void }) {
  const chips = activeChips(st, defs.filter((d) => !locked.includes(d.key)));
  if (!chips.length) return null;
  return (
    <ul class="mb-3 flex flex-wrap items-center gap-1.5" aria-label="Aktivní filtry">
      {chips.map((c) => (
        <li>
          <button type="button" class="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-[13px] font-bold text-accent-ink hover:bg-accent hover:text-white" onClick={() => set({ ...c.remove(st), page: 1 })} aria-label={`Zrušit filtr ${c.label}`}>
            {c.label === `„${st.q}“` ? c.label : shopLabel(c.label)}
            <I n="x" size={13} />
          </button>
        </li>
      ))}
      <li>
        <button type="button" class="text-[13px] font-bold text-muted underline hover:text-ink" onClick={onClear}>
          Zrušit vše
        </button>
      </li>
    </ul>
  );
}
const shopLabel = (l: string) => (l.startsWith('Obchod: ') ? `Obchod: ${merchantName(l.slice(8))}` : l);
