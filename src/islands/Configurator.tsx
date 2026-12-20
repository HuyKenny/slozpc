// PC configurator. Runs entirely in the browser over static JSON: no account, no server, nothing stored outside localStorage.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { CAT, SLOTS, SLOT, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { checkBuild, candidateStatus, type Build, type CheckResult, type Status } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import { buildPrice, formatCzk, optimize, type Line } from '@/lib/pricing';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { merchantName } from '@/lib/merchants';
import type { CatalogRow } from '@/types/catalog';
import { alternativesFor, type Alt } from '@/lib/recommendation/alternatives';
import { fitToBudget, type FitResult } from '@/lib/recommendation/fit';
import type { Cand } from '@/lib/recommendation';
import { $store, currentBuild, deleteBuild, duplicateBuild, initStore, newBuild, renameBuild, selectBuild, setBudget, setItems } from './buildStore';
import { loadCategory, rowOffers, toPart } from './data';
import { I, Img, StatusChip, StatusExplain, useBump } from './ui';
import { usePrefs, allowedOffers } from './shopPrefs';
import { Picker } from './Picker';

interface Resolved {
  item: ShareItem;
  row: CatalogRow | null;
  cat: CategoryKey | null;
}

const productHref = (cat: CategoryKey, slug: string) => `/komponenty/${CAT[cat].slug}/${slug}/`;
const dispatchText = (d: number | null | undefined) => (d == null ? 'dostupnost neuvedena' : d === 0 ? 'skladem' : `do ${d} dnů`);

export default function Configurator() {
  const store = useStore($store);
  const [rows, setRows] = useState<Map<string, { row: CatalogRow; cat: CategoryKey }>>(new Map());
  const [picker, setPicker] = useState<SlotKey | null>(null);
  const [notice, setNotice] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const noticeTimer = useRef<number>(0);
  const [locked, setLocked] = useState<Set<SlotKey>>(new Set());
  const [fit, setFit] = useState<{ result: FitResult; before: ShareItem[] } | null>(null);

  // Init: localStorage + optional ?b= shared build (opened as a new build, the visitor's own builds stay untouched).
  useEffect(() => {
    initStore();
    const url = new URL(location.href);
    const shared = decodeBuild(url.searchParams.get('b'));
    if (shared.length) {
      const cur = currentBuild();
      if (encodeBuild(cur.items) !== encodeBuild(shared)) {
        if (cur.items.length) newBuild(shared, 'Sdílená sestava');
        else setItems(shared);
      }
      url.searchParams.delete('b');
      history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
    }
    const slot = url.searchParams.get('vybrat');
    if (slot && slot in SLOT) setPicker(slot as SlotKey);
  }, []);

  const build = store ? store.builds[store.current] : undefined;
  const items = build?.items ?? [];

  // Load the categories the build uses.
  useEffect(() => {
    if (!store) return;
    let alive = true;
    const cats = new Set<CategoryKey>(items.flatMap((x) => SLOT[x.slot].cats));
    setLoading(true);
    Promise.all([...cats].map(async (c) => [c, await loadCategory(c)] as const)).then((loaded) => {
      if (!alive) return;
      const m = new Map<string, { row: CatalogRow; cat: CategoryKey }>();
      for (const [cat, list] of loaded) for (const r of list) m.set(r.id, { row: r, cat });
      setRows(m);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [store, encodeBuild(items)]);

  const prefs = usePrefs();
  function preferred(row: CatalogRow) {
    if (!prefs.pick[row.id] && !prefs.avoid.length) return row;
    const shops = new Set(allowedOffers(row.id,rowOffers(row),prefs).map(o=>o.shop));
    const o = row.o.filter(x=>shops.has(x[0]));
    return {...row,o,p:o[0]?.[1] ?? null};
  }
  const resolved: Resolved[] = items.map((item) => {
    const hit = rows.get(item.id);
    return hit && CAT[hit.cat].slot === item.slot ? { item, row: preferred(hit.row), cat: hit.cat } : {item,row:null,cat:null};
  });

  const partsBuild: Build = useMemo(() => {
    const b: Build = {};
    for (const r of resolved) if (r.row && r.cat) (b[r.item.slot] ??= []).push(toPart(r.row, r.cat, r.item.qty, merchantName));
    return b;
  }, [resolved.map((r) => `${r.item.slot}.${r.item.id}.${r.item.qty}.${r.row ? 1 : 0}`).join('~')]);

  const report = useMemo(() => checkBuild(partsBuild), [partsBuild]);
  const power = useMemo(() => estimatePower(partsBuild), [partsBuild]);
  const lines: Line[] = resolved.filter((r) => r.row).map((r) => ({ id: r.item.id, name: r.row!.n, qty: r.item.qty, offers: rowOffers(r.row!) }));
  const price = buildPrice(lines);
  const totalBump = useBump<HTMLParagraphElement>(price.total);
  const plans = useMemo(() => (lines.length ? optimize(lines,10) : null), [prefs,lines.map((l) => `${l.id}.${l.qty}`).join()]);
  const pool: Cand[] = useMemo(() => [...rows.values()].filter((x) => x.row.p).map(({ row, cat }) => ({ id: row.id, cat, n: row.n, b: row.b, p: preferred(row).p!, sp: row.sp, slug: row.slug })), [rows,prefs]);
  // "same thing cheaper" and nearest cheaper/pricier alternatives for every part of the build (parameters only, never a performance claim)
  const alts = useMemo(() => {
    const m = new Map<string, ReturnType<typeof alternativesFor>>();
    if (loading || !pool.length) return m;
    for (const r of resolved) {
      if (!r.row?.p || resolved.filter((x) => x.item.slot === r.item.slot).length !== 1) continue;
      const cand = pool.find((c) => c.id === r.item.id);
      if (cand) m.set(r.item.id, alternativesFor(partsBuild, r.item.slot, cand, pool));
    }
    return m;
  }, [pool, partsBuild, loading]);
  const budgetH = build?.budget ? build.budget * 100 : null;
  const over = budgetH != null && price.total > budgetH;
  const swap = (slot: SlotKey, fromId: string, toId: string) => {
    setFit(null);
    setItems(items.map((x) => (x.slot === slot && x.id === fromId ? { ...x, id: toId } : x)));
  };
  const runFit = () => {
    if (budgetH == null) return;
    const result = fitToBudget(items, pool, budgetH, locked);
    if (result.steps.length) {
      setFit({ result, before: items });
      setItems(result.items);
    } else setFit({ result, before: items });
  };
  const statusOf = (id: string): Status | null => {
    const rs = report.results.filter((x) => x.parts.includes(id));
    if (!rs.length) return null;
    return rs.reduce<Status>((a, x) => (({ COMPATIBLE: 0, WARNING: 1, UNKNOWN: 2, INCOMPATIBLE: 3 })[x.status] > { COMPATIBLE: 0, WARNING: 1, UNKNOWN: 2, INCOMPATIBLE: 3 }[a] ? x.status : a), 'COMPATIBLE');
  };
  const missingRows = resolved.filter((r) => !r.row && !loading);

  const flash = (msg: string) => {
    setNotice(msg);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3500);
  };
  const shareUrl = () => `${location.origin}/konfigurator/?b=${encodeBuild(items)}`;
  const copy = async (text: string, ok: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash(ok);
    } catch {
      flash('Kopírování se nepovedlo. Označ text ručně.');
    }
  };
  const asText = () =>
    [
      `${build?.name ?? 'Sestava'} — SložPC`,
      ...resolved.filter((r) => r.row).map((r) => `${SLOT[r.item.slot].name}: ${r.row!.n}${r.item.qty > 1 ? ` (${r.item.qty} ks)` : ''} — ${formatCzk(r.row!.p ? r.row!.p * r.item.qty : null)}`),
      `Celkem: ${formatCzk(price.total)}`,
      shareUrl(),
    ].join('\n');
  const downloadCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const head = ['Typ', 'Komponenta', 'Kusů', 'Cena za kus (Kč)', 'Cena celkem (Kč)', 'Obchod'];
    const body = resolved
      .filter((r) => r.row)
      .map((r) => {
        const o = r.row!.o[0];
        return [SLOT[r.item.slot].name, r.row!.n, String(r.item.qty), o ? String(Math.round(o[1] / 100)) : '', o ? String(Math.round((o[1] * r.item.qty) / 100)) : '', o ? merchantName(o[0]) : ''];
      });
    const csv = '﻿' + [head, ...body].map((l) => l.map(esc).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${(build?.name ?? 'sestava').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const choose = (slot: SlotKey, id: string) => {
    const s = SLOT[slot];
    const rest = s.multi ? items.filter((x) => !(x.slot === slot && x.id === id)) : items.filter((x) => x.slot !== slot);
    setItems([...rest, { slot, id, qty: 1 }]);
    setPicker(null);
  };
  const remove = (slot: SlotKey, id: string) => setItems(items.filter((x) => !(x.slot === slot && x.id === id)));
  const setQty = (slot: SlotKey, id: string, qty: number) => setItems(items.map((x) => (x.slot === slot && x.id === id ? { ...x, qty: Math.max(1, Math.min(SLOT[slot].maxQty, qty)) } : x)));

  if (!store || !build) return <div class="py-16 text-center text-muted">Načítám konfigurátor…</div>;
  const nonOk = report.results.filter((x) => x.status !== 'COMPATIBLE');
  const builds = Object.values(store.builds).sort((a, b) => b.updated.localeCompare(a.updated));

  return (
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-label="Komponenty sestavy" class="min-w-0">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <label class="sr-only" for="bname">Název sestavy</label>
          <input id="bname" class="field max-w-[280px] font-medium" value={build.name} maxLength={60} onChange={(e) => renameBuild((e.target as HTMLInputElement).value)} />
          {builds.length > 1 && (
            <>
              <label class="sr-only" for="bsel">Uložené sestavy</label>
              <select id="bsel" class="field w-auto max-w-[220px]" value={store.current} onChange={(e) => selectBuild((e.target as HTMLSelectElement).value)}>
                {builds.map((b) => (
                  <option value={b.id}>{b.name}</option>
                ))}
              </select>
            </>
          )}
          <span class="ml-auto text-[12px] text-muted">Ukládá se jen ve tvém prohlížeči</span>
        </div>

        <div class="card overflow-hidden">
          <div class="hidden grid-cols-[140px_minmax(0,1fr)_100px_136px_auto] gap-3 border-b border-line bg-bg-2 px-4 py-2 text-[12px] text-muted md:grid">
            <span>Komponenta</span>
            <span>Výběr</span>
            <span class="text-right">Cena</span>
            <span>Kompatibilita</span>
            <span class="sr-only">Akce</span>
          </div>
          <ul>
            {SLOTS.map((s) => {
              const its = resolved.filter((r) => r.item.slot === s.key);
              return (
                <li key={s.key} class="border-b border-line last:border-b-0">
                  {its.map((r) => {
                    const st = statusOf(r.item.id);
                    const o = r.row?.o[0];
                    return (
                      <div key={r.item.id} class="slot-in grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[140px_minmax(0,1fr)_100px_136px_auto]">
                        <span class="col-span-2 flex items-center gap-2 text-[13px] font-medium text-ink-2 md:col-span-1">
                          <I n={CAT[SLOT[s.key].cats[0]!].icon} size={16} class="text-muted" />
                          {s.name}
                          {!s.required && <span class="sr-only">(volitelné)</span>}
                        </span>
                        {r.row && r.cat ? (
                          <div class="flex min-w-0 items-center gap-3">
                            <Img src={imgAt(r.row.img, 100)} alt="" size={44} />
                            <div class="min-w-0">
                              <a class="line-clamp-2 text-[14px] font-medium leading-snug text-ink hover:underline" href={productHref(r.cat, r.row.slug)}>
                                {r.row.n}
                              </a>
                              <p class="truncate text-[12px] text-muted">{specSummary(r.cat, r.row.sp, 3)}</p>
                              <p class="mt-0.5 text-[12px] text-muted">
                                {o ? (
                                  <>
                                    {merchantName(o[0])} · {dispatchText(o[2])}
                                    {r.row.s > 1 && ` · ${r.row.s} obchody`}
                                  </>
                                ) : (
                                  'Momentálně bez nabídky'
                                )}
                              </p>
                              <SaveHint a={alts.get(r.item.id)} onUse={(to) => swap(s.key, r.item.id, to.cand.id)} />
                              <label class="mt-1 inline-flex items-center gap-1.5 text-[12px] text-muted">
                                <input type="checkbox" checked={locked.has(s.key)} onChange={() => setLocked((l) => { const n = new Set(l); if (n.has(s.key)) n.delete(s.key); else n.add(s.key); return n; })} />
                                Nechat tento díl, nevyměňovat při úsporách
                              </label>
                            </div>
                          </div>
                        ) : (
                          <p class="text-[13px] text-muted">{loading ? 'Načítám…' : 'Produkt už v katalogu není.'}</p>
                        )}
                        <div class="text-right">
                          <span class="num text-[15px] font-semibold">{formatCzk(r.row?.p != null ? r.row.p * r.item.qty : null)}</span>
                          {s.maxQty > 1 && r.row && (
                            <div class="mt-1 inline-flex items-center rounded-md border border-line">
                              <button type="button" class="px-1.5 py-0.5 text-muted hover:text-ink" aria-label="Ubrat kus" onClick={() => setQty(s.key, r.item.id, r.item.qty - 1)}>
                                <I n="minus" size={14} />
                              </button>
                              <span class="num min-w-[2ch] text-center text-[12px]" aria-label="Počet kusů">{r.item.qty}</span>
                              <button type="button" class="px-1.5 py-0.5 text-muted hover:text-ink" aria-label="Přidat kus" onClick={() => setQty(s.key, r.item.id, r.item.qty + 1)}>
                                <I n="plus" size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                        <div>{st ? <StatusChip status={st} /> : <span class="text-[12px] text-muted">–</span>}</div>
                        <div class="col-span-2 flex justify-end gap-0.5 md:col-span-1">
                          {o && (
                            <a class="btn btn-sm btn-ghost !px-2" href={o[3]} rel="sponsored nofollow noopener" target="_blank" aria-label={`Přejít do obchodu ${merchantName(o[0])}`} title="Přejít do obchodu">
                              <I n="external-link" size={16} />
                            </a>
                          )}
                          <button type="button" class="btn btn-sm btn-ghost !px-2" onClick={() => setPicker(s.key)} title="Vyměnit" aria-label={`Vyměnit: ${s.name}`}>
                            <I n="refresh-cw" size={16} />
                          </button>
                          <button type="button" class="btn btn-sm btn-ghost !px-2" onClick={() => remove(s.key, r.item.id)} title="Odebrat" aria-label={`Odebrat: ${r.row?.n ?? s.name}`}>
                            <I n="trash-2" size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {(its.length === 0 || (s.multi && its.length < 6)) && (
                    <div class="flex items-center gap-3 px-4 py-2.5">
                      {its.length === 0 && (
                        <span class="flex w-[150px] shrink-0 items-center gap-2 text-[13px] font-medium text-ink-2">
                          <I n={CAT[s.cats[0]!].icon} size={16} class="text-muted" />
                          {s.name}
                        </span>
                      )}
                      <button type="button" class="btn btn-sm" onClick={() => setPicker(s.key)}>
                        <I n="plus" size={15} />
                        {its.length ? 'Přidat další' : `Vybrat`}
                      </button>
                      {its.length === 0 && s.required && <span class="hidden text-[12px] text-muted sm:inline">potřeba pro funkční počítač</span>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {missingRows.length > 0 && (
          <p class="mt-3 text-[13px] text-warn">
            {missingRows.length} {missingRows.length === 1 ? 'položka už v katalogu není' : 'položky už v katalogu nejsou'} (obchod je přestal nabízet).{' '}
            <button type="button" class="link" onClick={() => setItems(items.filter((x) => rows.has(x.id)))}>
              Odebrat chybějící
            </button>
          </p>
        )}

        {nonOk.length > 0 && (
          <section class="mt-6" aria-labelledby="compat-h">
            <h2 id="compat-h" class="mb-2 text-[16px] font-semibold">
              Kontrola kompatibility
            </h2>
            <ul class="grid gap-2">
              {nonOk.map((x) => (
                <ResultItem x={x} />
              ))}
            </ul>
          </section>
        )}
        {report.counts.COMPATIBLE > 0 && (
          <details class="mt-3 text-[14px]">
            <summary class="cursor-pointer text-muted">Splněné kontroly ({report.counts.COMPATIBLE})</summary>
            <ul class="mt-2 grid gap-2">
              {report.results
                .filter((x) => x.status === 'COMPATIBLE')
                .map((x) => (
                  <ResultItem x={x} />
                ))}
            </ul>
          </details>
        )}
      </section>

      <aside class="lg:sticky lg:top-[72px] lg:self-start" aria-label="Souhrn sestavy">
        <div class="card p-4">
          <p class="eyebrow">Celkem</p>
          <p ref={totalBump} class="num mt-1 origin-left text-[30px] font-semibold leading-none">{formatCzk(price.total)}</p>
          <p class="mt-1 text-[12px] text-muted">
            {price.priced} {price.priced === 1 ? 'komponenta' : price.priced >= 2 && price.priced <= 4 ? 'komponenty' : 'komponent'} · nejnižší ceny v zapojených obchodech, bez dopravy
          </p>
          <div class="mt-4 border-t border-line pt-3">
            <label class="text-[13px] font-medium" for="bud">Rozpočet (Kč)</label>
            <div class="mt-1 flex gap-2">
              <input id="bud" class="field num w-full" type="number" min={1000} max={1000000} step={500} inputMode="numeric" placeholder="např. 30 000" value={build.budget ?? ''} onChange={(e) => { setFit(null); setBudget((e.target as HTMLInputElement).value ? Number((e.target as HTMLInputElement).value) : null); }} />
            </div>
            {budgetH != null && (
              <>
                <p class={`mt-2 text-[13px] ${over ? 'font-bold text-bad' : 'text-ink-2'}`}>{over ? `O ${formatCzk(price.total - budgetH)} nad rozpočet` : `Zbývá ${formatCzk(budgetH - price.total)}`}</p>
                <div class="mt-1 h-2 w-full overflow-hidden rounded-full bg-bg-3" role="progressbar" aria-valuenow={Math.min(100, Math.round((price.total / budgetH) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Čerpání rozpočtu">
                  <div class={`h-full rounded-full ${over ? 'bg-bad' : 'bg-sun'}`} style={{ width: `${Math.min(100, Math.round((price.total / budgetH) * 100))}%` }} />
                </div>
                {over && !loading && (
                  <button type="button" class="btn btn-sm btn-primary mt-3" onClick={runFit}>
                    <I n="piggy-bank" size={15} />
                    Vejít se do rozpočtu
                  </button>
                )}
              </>
            )}
            {fit && (
              <div class="mt-3 rounded-xl bg-bg-2 p-3 text-[13px]" role="status">
                {fit.result.steps.length === 0 ? (
                  <p>Nenašli jsme bezpečnou úsporu: žádný levnější kompatibilní díl, který bychom směli vyměnit.</p>
                ) : (
                  <>
                    <p class="font-bold">{fit.result.fits ? 'Sestava se vešla do rozpočtu.' : `Ušetřili jsme ${formatCzk(fit.result.steps.reduce((a, x) => a + x.saving, 0))}, ale ${formatCzk(fit.result.total - (budgetH ?? 0))} chybí. Další díly už bez ztráty nejdou.`}</p>
                    <ul class="mt-2 grid gap-1.5">
                      {fit.result.steps.map((st) => (
                        <li>
                          <span class="font-medium">{SLOT[st.slot].name}:</span> {st.to.n} <span class="text-ok">−{formatCzk(st.saving)}</span>
                          <span class="block text-[12px] text-muted">{st.kind === 'equivalent' ? 'stejné parametry, nižší cena' : st.diffs.join(', ') || 'nejbližší levnější model'}</span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" class="btn btn-sm mt-2" onClick={() => { setItems(fit.before); setFit(null); }}>
                      <I n="undo-2" size={14} />
                      Vrátit původní sestavu
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          <div class="mt-4 flex items-center gap-2">
            {items.length ? <StatusExplain status={report.status} results={report.results} missing={report.missing} more="compat-h" /> : <StatusChip status="UNKNOWN" label="Zatím prázdné" />}
            {report.missing.length > 0 && items.length > 0 && <span class="text-[12px] text-muted">Chybí: {report.missing.join(', ').toLowerCase()}</span>}
          </div>
          <dl class="mt-4 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 border-t border-line pt-3 text-[13px]">
            <dt class="text-muted">Odhad spotřeby</dt>
            <dd class="num text-right">{power.watts ? `~${power.watts} W` : '–'}</dd>
            <dt class="text-muted">Doporučený zdroj</dt>
            <dd class="num text-right">{power.recommendedPsuW ? `${power.recommendedPsuW} W` : '–'}</dd>
            {partsBuild.psu?.[0]?.specs.psuW && (
              <>
                <dt class="text-muted">Vybraný zdroj</dt>
                <dd class="num text-right">{partsBuild.psu[0].specs.psuW} W</dd>
              </>
            )}
          </dl>
          {power.missing.length > 0 && partsBuild.cpu && <p class="mt-2 text-[12px] text-muted">Spotřebu nelze odhadnout: chybí {power.missing.join(', ')}.</p>}
          <p class="mt-2 text-[11px] text-muted">
            Orientační odhad z TDP procesoru, příkonu grafického čipu podle výrobce a paušálu za ostatní díly. <a class="link" href="/metodika-kompatibility/#spotreba">Jak počítáme</a>
          </p>
        </div>

        {plans && lines.length > 1 && (
          <div class="card mt-4 p-4">
            <a class="btn btn-primary w-full" href={'/nakup/?b='+encodeBuild(items)}>Nákup podle obchodů</a>
            <dl class="mt-2 grid gap-2 text-[13px]">
              <Plan label="Každá komponenta nejlevněji" a={plans.cheapestParts} />
              {plans.fewestShipments && <Plan label="Nejméně zásilek" a={plans.fewestShipments} />}
              {plans.compromise && plans.compromise !== plans.fewestShipments && <Plan label="Nejlepší kompromis (max. 2 obchody)" a={plans.compromise} />}
            </dl>
            <p class="mt-2 text-[11px] text-muted">
              Dopravu zahrnujeme jen tam, kde ji známe u všech dílů. Výši provize do výpočtu nezapočítáváme.
            </p>
          </div>
        )}

        <div class="card mt-4 grid gap-2 p-4 no-print">
          <button type="button" class="btn btn-primary w-full" disabled={!items.length} onClick={() => void copy(shareUrl(), 'Odkaz na sestavu je zkopírovaný.')}>
            <I n="share-2" size={16} />
            Sdílet odkaz na sestavu
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => void copy(asText(), 'Seznam komponent je zkopírovaný.')}>
              <I n="copy" size={15} />
              Kopírovat
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={downloadCsv}>
              <I n="download" size={15} />
              CSV
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => window.print()}>
              <I n="printer" size={15} />
              Tisk
            </button>
            <button type="button" class="btn btn-sm" disabled={!items.length} onClick={() => (duplicateBuild(), flash('Vytvořena kopie sestavy.'))}>
              <I n="copy" size={15} />
              Duplikovat
            </button>
            <button type="button" class="btn btn-sm" onClick={() => (newBuild(), flash('Založena nová prázdná sestava.'))}>
              <I n="plus" size={15} />
              Nová
            </button>
            <button
              type="button"
              class="btn btn-sm"
              disabled={!items.length && builds.length < 2}
              onClick={() => {
                if (confirm(items.length ? 'Vyprázdnit tuto sestavu?' : 'Smazat tuto prázdnou sestavu?')) {
                  if (items.length) setItems([]);
                  else deleteBuild(build.id);
                }
              }}
            >
              <I n="trash-2" size={15} />
              {items.length ? 'Vyprázdnit' : 'Smazat'}
            </button>
          </div>
          <p class="text-[11px] text-muted">{`Odkaz obsahuje jen kódy produktů; nic neukládáme na server.`}</p>
        </div>
        <p class="mt-3 text-[11px] text-muted">
          Ceny přebíráme z obchodů jednou denně. Před nákupem ověř cenu a dostupnost v obchodě. Odkazy do obchodů jsou partnerské. <a class="link" href="/affiliate/">Více</a>
        </p>
      </aside>

      <div role="status" aria-live="polite" class="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        {notice && <p class="rounded-full border-2 border-frame bg-sun px-4 py-2 text-[13.5px] font-bold text-[#14181f] shadow-[var(--sh)]">{notice}</p>}
      </div>

      {picker && (
        <Picker
          slot={picker}
          onClose={() => setPicker(null)}
          onChoose={(id) => choose(picker, id)}
          statusFor={(row, cat) => candidateStatus(partsBuild, picker, toPart(row, cat, 1, merchantName), SLOT[picker].multi)}
          selected={new Set(items.filter((x) => x.slot === picker).map((x) => x.id))}
        />
      )}
    </div>
  );
}

function ResultItem({ x }: { x: CheckResult }) {
  return (
    <li class={`rounded-md border-l-[3px] bg-bg-2 px-3 py-2 ${x.status === 'INCOMPATIBLE' ? 'border-bad' : x.status === 'WARNING' ? 'border-warn' : x.status === 'UNKNOWN' ? 'border-unk' : 'border-ok'}`}>
      <div class="flex flex-wrap items-center gap-2">
        <StatusChip status={x.status} />
        <span class="text-[14px] font-medium">{x.title}</span>
      </div>
      <p class="mt-1 text-[13px] text-ink-2">{x.message}</p>
      {x.advice && <p class="mt-0.5 text-[13px] text-muted">{x.advice}</p>}
      {x.sources.length > 0 && <p class="mt-0.5 text-[11px] text-muted">Zdroj: {x.sources.join('; ')}</p>}
    </li>
  );
}

function Plan({ label, a }: { label: string; a: { items: number; shops: string[]; total: number | null } }) {
  return (
    <div class="flex items-start justify-between gap-2">
      <dt>
        <span class="block">{label}</span>
        <span class="text-[12px] text-muted">{a.shops.map(merchantName).join(' + ')}</span>
      </dt>
      <dd class="num shrink-0 font-medium">{formatCzk(a.total ?? a.items)}</dd>
    </div>
  );
}


/** Under a part: the same thing for less (verified), or a cheaper twin whose fit we cannot fully verify (said openly). */
function SaveHint({ a, onUse }: { a: ReturnType<typeof alternativesFor> | undefined; onUse: (alt: Alt) => void }) {
  if (!a) return null;
  const alt = a.equivalent ?? a.equivalentUnverified;
  if (!alt) return null;
  const verified = !!a.equivalent;
  return (
    <p class={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg px-2 py-1 text-[12.5px] ${verified ? 'bg-accent-soft text-accent-ink' : 'bg-bg-2 text-ink-2'}`}>
      <span class="font-bold">{verified ? `Stejný díl o ${formatCzk(-alt.delta)} levněji` : `Levnější shoda o ${formatCzk(-alt.delta)}`}</span>
      <span class="min-w-0 truncate">{alt.cand.n}</span>
      {!verified && <span class="text-muted">· nelze ověřit: {alt.unverified?.join(', ')}</span>}
      <button type="button" class="link ml-auto" onClick={() => onUse(alt)}>
        Použít
      </button>
    </p>
  );
}
