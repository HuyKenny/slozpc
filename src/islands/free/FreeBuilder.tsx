// Free configurator: pick parts in any order from inline lists that hide incompatible parts; running summary on the side.
// Shares the build with the guide and the expert table (buildStore). Runs entirely in the browser over static JSON.
import { asset } from '@/lib/asset';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { CAT, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { candidateStatus, worst, type Status } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import { formatCzk } from '@/lib/pricing';
import { GUIDE_STEPS, EXTRA_SLOTS } from '@/lib/guide/steps';
import { imgAt } from '@/lib/catalog/images';
import { merchantName } from '@/lib/merchants';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import type { CatalogRow } from '@/types/catalog';
import { newBuild, setItems } from '../buildStore';
import { rowOffers, toPart } from '../data';
import { PartList } from '../PartList';
import { I, Img, StatusChip, StatusExplain, useBump } from '../ui';
import { useBuild } from '../build/useBuild';
import { IssuesList, PartShop, PlansCard } from '../build/BuildCards';
import { BuildExtras } from '../build/BuildExtras';

const ALL_CATS: CategoryKey[] = ['cpu', 'motherboard', 'ram', 'gpu', 'ssd', 'hdd', 'cooler', 'aio', 'psu', 'case', 'fan', 'os', 'monitor', 'keyboard', 'mouse', 'headset'];
const MAIN: SlotKey[] = GUIDE_STEPS.map((s) => s.slot);
const ORDER: SlotKey[] = [...MAIN, ...EXTRA_SLOTS];
const ICON: Partial<Record<SlotKey, string>> = Object.fromEntries(GUIDE_STEPS.map((s) => [s.slot, s.icon]));
const iconOf = (s: SlotKey) => asset(`/images/categories/${ICON[s] ?? SLOT[s].cats[0]}.webp`);
const STEP = Object.fromEntries(GUIDE_STEPS.map((s) => [s.slot, s]));

export default function FreeBuilder() {
  const { store, rows, items, build, lines, allLines, report, total } = useBuild(ALL_CATS);
  const totalBump = useBump<HTMLParagraphElement>(total);
  const [slot, setSlot] = useState<SlotKey>('cpu');
  const [undo, setUndo] = useState<ShareItem[][]>([]);
  const [notice, setNotice] = useState('');
  const listTop = useRef<HTMLDivElement>(null);

  // Init: shared build (?b=) and deep link #slot-<key>.
  useEffect(() => {
    const u = new URL(location.href);
    const shared = decodeBuild(u.searchParams.get('b'));
    if (shared.length) {
      newBuild(shared, 'Sdílená sestava');
      u.searchParams.delete('b');
      history.replaceState(null, '', u.pathname + u.search + location.hash);
    }
    const m = location.hash.match(/^#slot-([a-z]+)$/);
    if (m && m[1]! in SLOT) setSlot(m[1] as SlotKey);
  }, []);
  useEffect(() => {
    const h = `#slot-${slot}`;
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
  }, [slot]);

  const flash = (m: string) => {
    setNotice(m);
    window.setTimeout(() => setNotice(''), 3000);
  };
  const commit = (next: ShareItem[]) => {
    setUndo((u) => [...u.slice(-9), items]);
    setItems(next);
  };
  const go = (s: SlotKey) => {
    setSlot(s);
    if (listTop.current && listTop.current.getBoundingClientRect().top < 0) listTop.current.scrollIntoView({ block: 'start' });
  };

  const choose = (id: string) => {
    const s = SLOT[slot];
    const next = s.multi ? [...items.filter((x) => !(x.slot === slot && x.id === id)), { slot, id, qty: 1 }] : [...items.filter((x) => x.slot !== slot), { slot, id, qty: 1 }];
    commit(next);
    if (s.multi) return flash(`Přidáno: ${rows?.get(id)?.row.n ?? ''}`);
    const has = (k: SlotKey) => k === slot || next.some((x) => x.slot === k);
    const nextSlot = MAIN.find((k) => !has(k) && (SLOT[k].required || k === 'gpu' || k === 'ssd'));
    if (nextSlot) go(nextSlot);
    else flash('Hlavní díly máš vybrané. Zkontroluj souhrn.');
  };
  const remove = (id: string, s: SlotKey) => commit(items.filter((x) => !(x.slot === s && x.id === id)));
  const setQty = (id: string, s: SlotKey, qty: number) => commit(items.map((x) => (x.slot === s && x.id === id ? { ...x, qty: Math.max(1, Math.min(SLOT[s].maxQty, qty)) } : x)));
  const clear = () => {
    if (!items.length) return;
    commit([]);
    go('cpu');
    flash('Sestava je prázdná. Původní vrátíš tlačítkem Vrátit.');
  };
  const back = () => {
    const prev = undo[undo.length - 1];
    if (!prev) return;
    setUndo(undo.slice(0, -1));
    setItems(prev);
  };

  // Parts in a slot, with a per-slot status (worst result that involves one of its parts).
  const slotState = useMemo(() => {
    const out = {} as Record<SlotKey, { ids: string[]; status: Status }>;
    for (const k of ORDER) {
      const ids = items.filter((x) => x.slot === k).map((x) => x.id);
      out[k] = { ids, status: report.results.filter((r) => r.parts.some((p) => ids.includes(p))).reduce<Status>((a, r) => worst(a, r.status), 'COMPATIBLE') };
    }
    return out;
  }, [report, encodeBuild(items)]);

  const statusFor = useMemo(() => {
    const s = SLOT[slot];
    const base = s.multi ? build : { ...build, [slot]: [] };
    return (row: CatalogRow, cat: CategoryKey) => candidateStatus(base, slot, toPart(row, cat, 1, merchantName), s.multi);
  }, [build, slot]);

  if (!store) return <p class="py-10 text-center text-muted">Načítám konfigurátor…</p>;
  const power = estimatePower(build);
  const step = STEP[slot];
  const selected = items.filter((x) => x.slot === slot);
  const share = typeof location !== 'undefined' ? `${location.origin}/konfigurator/volny/?b=${encodeBuild(items)}` : '';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      flash('Odkaz na sestavu je zkopírovaný.');
    } catch {
      flash('Kopírování se nepovedlo.');
    }
  };

  const SlotButton = ({ k }: { k: SlotKey }) => {
    const st = slotState[k];
    const on = k === slot;
    const first = st.ids[0] ? rows?.get(st.ids[0])?.row : undefined;
    return (
      <button
        type="button"
        onClick={() => go(k)}
        aria-current={on ? 'true' : undefined}
        class={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors ${on ? 'border-ink bg-bg shadow-sm' : 'border-transparent hover:bg-bg-2'}`}
      >
        <img src={iconOf(k)} alt="" width="40" height="40" class="h-10 w-10 shrink-0 rounded-xl bg-bg-2 p-0.5" />
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-1.5 text-[14px] font-bold">
            {SLOT[k].name}
            {!SLOT[k].required && !st.ids.length && <span class="text-[11px] font-medium text-muted">volitelné</span>}
          </span>
          <span class="block truncate text-[12.5px] text-muted">{first ? `${st.ids.length > 1 ? `${st.ids.length}× · ` : ''}${first.n}` : SLOT[k].required ? 'Vybrat' : '—'}</span>
        </span>
        {st.ids.length > 0 && (st.status === 'COMPATIBLE' ? <I n="circle-check" size={18} class="text-ok" /> : <StatusChip status={st.status} label=" " />)}
      </button>
    );
  };

  return (
    <div class="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_340px]">
      {/* slots: rail on desktop, scrollable pills on mobile */}
      <nav aria-label="Komponenty sestavy" class="min-w-0 lg:sticky lg:top-20 lg:self-start">
        <ol class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
          {ORDER.map((k) => (
            <li>
              <button
                type="button"
                onClick={() => go(k)}
                aria-current={k === slot ? 'true' : undefined}
                class={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-bold ${k === slot ? 'bg-ink text-bg' : slotState[k].ids.length ? 'bg-accent-soft text-accent-ink' : 'bg-bg-3 text-ink-2'}`}
              >
                {slotState[k].ids.length > 0 && <I n="check" size={12} />}
                {SLOT[k].name}
              </button>
            </li>
          ))}
        </ol>
        <div class="hidden lg:block">
          <p class="eyebrow px-3">Počítač</p>
          <ol class="mt-1 grid grid-cols-1 gap-1">
            {MAIN.map((k) => (
              <li>
                <SlotButton k={k} />
              </li>
            ))}
          </ol>
          <p class="eyebrow mt-4 px-3">Doplňky</p>
          <ol class="mt-1 grid grid-cols-1 gap-1">
            {EXTRA_SLOTS.map((k) => (
              <li>
                <SlotButton k={k} />
              </li>
            ))}
          </ol>
        </div>
      </nav>

      {/* active slot */}
      <section class="min-w-0" aria-labelledby="free-h">
        <div ref={listTop} class="scroll-mt-20" />
        <div class="flex flex-wrap items-start gap-4">
          <img src={iconOf(slot)} alt="" width="72" height="72" class="h-16 w-16 shrink-0 rounded-2xl bg-bg-2 p-1" />
          <div class="min-w-0 flex-1">
            <h2 id="free-h" class="text-[24px] sm:text-[28px]">
              {SLOT[slot].name}
            </h2>
            {step ? <p class="mt-1 max-w-[70ch] text-[15px] text-ink-2">{step.why}</p> : <p class="mt-1 text-[15px] text-ink-2">Volitelný doplněk. Do kontroly kompatibility nevstupuje.</p>}
          </div>
        </div>
        {step && step.lookAt.length > 0 && (
          <details class="mt-3 rounded-2xl bg-bg-2 px-4 py-3 text-[14px]">
            <summary class="cursor-pointer font-bold">Na co se dívat</summary>
            <ul class="mt-2 grid gap-1 pl-4 [list-style:disc]">
              {step.lookAt.map((x) => (
                <li>{x}</li>
              ))}
            </ul>
            {step.tip && <p class="mt-2 text-ink-2">{step.tip}</p>}
          </details>
        )}

        {selected.length > 0 && rows && (
          <ul class="mt-4 grid gap-2" aria-label="Vybráno">
            {selected.map((it) => {
              const hit = rows.get(it.id);
              if (!hit) return null;
              return (
                <li key={it.id} class="slot-in card flex flex-wrap items-center gap-3 border-accent p-3">
                  <Img src={imgAt(hit.row.img, 100)} alt="" size={48} />
                  <div class="min-w-0 flex-1">
                    <p class="eyebrow text-accent-ink">Vybráno</p>
                    <a class="font-bold leading-snug hover:underline" href={`/komponenty/${CAT[hit.cat].slug}/${hit.row.slug}/`}>
                      {hit.row.n}
                    </a>
                  </div>
                  {SLOT[slot].maxQty > 1 && (
                    <span class="flex items-center gap-1" aria-label="Počet kusů">
                      <button type="button" class="btn btn-sm btn-ghost" onClick={() => setQty(it.id, slot, it.qty - 1)} disabled={it.qty <= 1} aria-label="Méně kusů">
                        <I n="minus" size={14} />
                      </button>
                      <span class="num w-6 text-center font-bold">{it.qty}</span>
                      <button type="button" class="btn btn-sm btn-ghost" onClick={() => setQty(it.id, slot, it.qty + 1)} disabled={it.qty >= SLOT[slot].maxQty} aria-label="Více kusů">
                        <I n="plus" size={14} />
                      </button>
                    </span>
                  )}
                <PartShop id={it.id} name={hit.row.n} qty={it.qty} offers={rowOffers(hit.row)} />
                  <button type="button" class="btn btn-sm btn-ghost" onClick={() => remove(it.id, slot)} aria-label={`Odebrat ${hit.row.n}`}>
                    <I n="trash-2" size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div class="card mt-4 overflow-hidden p-0">
          <PartList slot={slot} onChoose={choose} statusFor={statusFor} selected={new Set(selected.map((x) => x.id))} chooseLabel={SLOT[slot].multi ? 'Přidat' : 'Vybrat'} inline />
        </div>
      </section>

      {/* summary */}
      <aside id="souhrn" class="grid min-w-0 scroll-mt-20 content-start gap-4 lg:col-span-2 xl:col-span-1 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
        <div class="card p-5">
          <p class="eyebrow">Tvoje sestava</p>
          <p ref={totalBump} class="num origin-left text-[34px] font-extrabold leading-none">{formatCzk(total)}</p>
          <div class="mt-3">
            {items.length ? <StatusExplain status={report.status} results={report.results} missing={report.missing} more="pozor" /> : <StatusChip status="UNKNOWN" label="Zatím prázdná" />}
          </div>
          {report.missing.length > 0 && <p class="mt-2 text-[13px] text-warn">Ještě chybí: {report.missing.join(', ').toLowerCase()}</p>}
          <dl class="mt-4 grid grid-cols-[1fr_auto] gap-y-1 text-[14px]">
            <dt class="text-muted">Odhad spotřeby</dt>
            <dd class="num text-right">{power.watts ? `~${power.watts} W` : '–'}</dd>
            <dt class="text-muted">Doporučený zdroj</dt>
            <dd class="num text-right">{power.recommendedPsuW ? `${power.recommendedPsuW} W` : '–'}</dd>
          </dl>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <button type="button" class="btn btn-sm btn-primary col-span-2" onClick={() => void copy()} disabled={!items.length}>
              <I n="share-2" size={14} />
              Sdílet sestavu
            </button>
            <button type="button" class="btn btn-sm" onClick={clear} disabled={!items.length}>
              <I n="rotate-ccw" size={14} />
              Poskládat znovu
            </button>
            <button type="button" class="btn btn-sm" onClick={back} disabled={!undo.length}>
              <I n="undo-2" size={14} />
              Vrátit
            </button>
          </div>
        </div>
        {report.results.some((r) => r.status !== 'COMPATIBLE') && (
          <div id="pozor" class="card scroll-mt-24 p-5">
            <h3 class="text-[17px]">Na co dát pozor</h3>
            <div class="mt-2">
              <IssuesList report={report} />
            </div>
          </div>
        )}
        {items.length > 0 && <a class="btn btn-primary" href={'/nakup/?b='+encodeBuild(items)}>Nákup podle obchodů</a>}
        <PlansCard lines={lines} all={allLines} />
        <BuildExtras build={build} total={total} complete={!report.missing.length} />
        <div class="card grid gap-2 p-5 text-[14px]">
          <a class="btn btn-sm" href="/konfigurator/#krok-souhrn">
            Otevřít v průvodci
          </a>
          <a class="btn btn-sm" href="/konfigurator/expert/">
            Upravit v tabulce (expert)
          </a>
        </div>
      </aside>

      {/* mobile bottom bar */}
      <div class="sticky bottom-0 z-30 -mx-4 flex items-center gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur lg:col-span-2 xl:hidden">
        <span class="num text-[20px] font-extrabold">{formatCzk(total)}</span>
        {items.length > 0 && <StatusExplain status={report.status} results={report.results} missing={report.missing} more="pozor" />}
        <a class="btn btn-primary btn-sm ml-auto" href="#souhrn">
          Souhrn
          <I n="arrow-down" size={14} />
        </a>
      </div>
      <div role="status" aria-live="polite" class="fixed bottom-24 left-1/2 z-50 -translate-x-1/2">
        {notice && <p class="rounded-full border-2 border-frame bg-sun px-4 py-2 text-[14px] font-bold text-[#14181f] shadow-[var(--sh)]">{notice}</p>}
      </div>
    </div>
  );
}

