// Build guide: purpose + budget → proposal → one part per step with "why", alternatives and a full compatible list → summary.
// Shares the build with the expert configurator (buildStore). Runs entirely in the browser over static JSON.
import { asset } from '@/lib/asset';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import { CAT, SLOT, CATEGORY_KEYS, type CategoryKey, type SlotKey } from '@/lib/catalog/categories';
import { checkBuild, candidateStatus, type Build, type Part } from '@/lib/compatibility';
import { estimatePower } from '@/lib/compatibility/power';
import { cheapestOffer, buildPrice, formatCzk, type Line } from '@/lib/pricing';
import { PURPOSES, type Cand, type Purpose, type Request } from '@/lib/recommendation';
import { alternativesFor, modelKey, type Alt } from '@/lib/recommendation/alternatives';
import { GUIDE_STEPS, EXTRA_SLOTS, PURPOSE_INFO, type GuideStep } from '@/lib/guide/steps';
import { specSummary } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { merchantName } from '@/lib/merchants';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import type { CatalogRow } from '@/types/catalog';
import { $store, currentBuild, initStore, newBuild, setBudget as setBudgetStore, setItems } from '../buildStore';
import { loadCategory, rowOffers, toPart } from '../data';
import { Picker } from '../Picker';
import { I, Img, StatusChip, StatusExplain } from '../ui';
import { IssuesList, PartShop, PlansCard } from '../build/BuildCards';
import { allowedOffers, applyPrefs, usePrefs } from '../shopPrefs';
import { Publish } from '../build/Community';
import { PriceWatch } from '../build/PriceWatch';
import { GameFields, type Goal } from './GameFields';
import { fitToBudget } from '@/lib/recommendation/fit';
import { stepHeadroom } from '@/lib/recommendation/headroom';
import { defaultResolution, defaultsFor, PRESETS } from '@/lib/recommendation/presets';
import { targets, measuredGames, measurement } from '@/lib/recommendation/targets';
import { BuildExtras } from '../build/BuildExtras';

type Phase = 'start' | 'step' | 'summary';
const CORE: CategoryKey[] = ['cpu', 'motherboard', 'ram', 'gpu', 'ssd', 'hdd', 'cooler', 'aio', 'psu', 'case', 'fan'];
const BUDGETS = [15000, 20000, 25000, 30000, 40000, 50000, 60000, 80000];
const REQUIRED: SlotKey[] = GUIDE_STEPS.filter((x) => !x.optional).map((x) => x.slot);
const WHY_KEY = 'slozpc:guide:why:v1';

const readWhy = (): Record<string, string> => {
  try {
    return JSON.parse(sessionStorage.getItem(WHY_KEY) ?? '{}') as Record<string, string>;
  } catch {
    return {};
  }
};
const writeWhy = (w: Record<string, string>) => {
  try {
    sessionStorage.setItem(WHY_KEY, JSON.stringify(w));
  } catch {
    /* ignore */
  }
};

export default function Guide({ compact = false }: { compact?: boolean }) {
  // The header can initialize the shared store before this island hydrates.
  // Match server markup on the first render, then enable the form.
  const [ready,setReady] = useState(false);
  const localStore = useStore($store);
  const store = ready ? localStore : null;
  const [rows, setRows] = useState<Map<string, { row: CatalogRow; cat: CategoryKey }> | null>(null);
  const [phase, setPhase] = useState<Phase>('start');
  const [stepIdx, setStepIdx] = useState(0);
  const [purpose, setPurpose] = useState<Purpose>('gaming');
  const [budget, setBudgetRaw] = useState(30000);
  const [budgetTouched, setBudgetTouched] = useState(false);
  const [customRes, setCustomRes] = useState<Request['resolution']>();
  const [game, setGame] = useState('');
  const [fps, setFps] = useState(0);
  const [upgrade, setUpgrade] = useState(false);
  const res = customRes ?? defaultResolution(budget);
  const setBudget = (n: number) => {
    if (game || fps) setCustomRes(res);
    setBudgetTouched(true);
    setBudgetRaw(n);
  };
  const choosePurpose = (p: Purpose) => {
    setPurpose(p);
    const defaults = defaultsFor(p);
    if (!budgetTouched) setBudgetRaw(defaults.budget / 100);
    setSize(defaults.size ?? 'any');
    setWifi(!!defaults.wifi);
    setUpgrade(!!defaults.upgrade);
    setQuiet(false);
    setCpuBrand('');
    setGpuVendor('');
    if (!game && !fps) setCustomRes(undefined);
  };
  const setRes = (r: Goal['res']) => setCustomRes(r);
  const [cpuBrand, setCpuBrand] = useState<Request['cpuBrand']>('');
  const [gpuVendor, setGpuVendor] = useState<Request['gpuVendor']>('');
  const [size, setSize] = useState<Request['size']>('any');
  const [wifi, setWifi] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [budgetOn, setBudgetOn] = useState(true);
  const [picker, setPicker] = useState<SlotKey | null>(null);
  const [why, setWhy] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');

  const [loaded, setLoaded] = useState(!compact);
  const [loadError, setLoadError] = useState(false);
  const gaming = purpose === 'gaming' || purpose === 'streaming';
  const goal = { game: gaming ? game : '', minFps: gaming ? fps : 0, resolution: res };

  // Init: build store, ?ucel= preset from the homepage, #krok-<slot> deep link, data.
  useEffect(() => {
    initStore();
    setReady(true);
    setWhy(readWhy());
    const u = new URL(location.href);
    const p = u.searchParams.get('ucel');
    if (p && Object.hasOwn(PURPOSES,p)) choosePurpose(p as Purpose);
    const b = Number(u.searchParams.get('rozpocet'));
    if (b >= 10000 && b <= 200000) setBudget(Math.round(b / 1000) * 1000);
    if (!compact && (p === 'gaming' || p === 'streaming')) {
      const mode = u.searchParams.get('rozliseni');
      const slug = u.searchParams.get('hra');
      const limit = Number(u.searchParams.get('fps'));
      const resolution = mode === '4k' || mode === 'fhd' || mode === 'qhd' ? mode : defaultResolution(b || 30000);
      setCustomRes(resolution);
      if (slug && measuredGames(resolution).some(g=>g.slug===slug)) setGame(slug);
      if (targets.includes(limit)) setFps(limit);
    }
    // A shared build (?b=) opens as a new build directly in the summary.
    const shared = compact ? [] : decodeBuild(u.searchParams.get('b'));
    const preset = PRESETS.find(x => x.slug === u.searchParams.get('preset'));
    if (shared.length) {
      if (encodeBuild(currentBuild().items) !== encodeBuild(shared) || preset)
        newBuild(shared, preset?.name ?? 'Sdílená sestava', preset?.req);
      setWhy({});
      writeWhy({});
      u.searchParams.delete('preset');
      u.searchParams.delete('b');
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + '#krok-souhrn');
      setPhase('summary');
    }
    const m = location.hash.match(/^#krok-([a-z]+)$/);
    if (!shared.length && m && currentBuild().items.length) {
      const i = GUIDE_STEPS.findIndex((s) => s.slot === m[1]);
      if (i >= 0) {
        setStepIdx(i);
        setPhase('step');
      } else if (m[1] === 'souhrn') setPhase('summary');
    }
    if (shared.length || m) {
      setLoaded(true);
      const saved = currentBuild().request;
      if (saved && Object.hasOwn(PURPOSES,saved.purpose) && Number.isFinite(saved.budget)) {
        setPurpose(saved.purpose);
        setBudget(saved.budget / 100);
        setCustomRes(saved.resolution);
        setCpuBrand(saved.cpuBrand ?? '');
        setGpuVendor(saved.gpuVendor ?? '');
        setSize(saved.size ?? 'any');
        setWifi(!!saved.wifi);
        setQuiet(!!saved.quiet);
        setUpgrade(!!saved.upgrade);
        setGame(saved.game ?? '');
        setFps(saved.minFps ?? 0);
      }
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    let active = true;
    const cats = new Set([...CORE,...currentBuild().items.flatMap(it => SLOT[it.slot].cats)]);
    Promise.all(CATEGORY_KEYS.filter(c=>cats.has(c)).map(async (c) => [c, await loadCategory(c)] as const)).then((loaded) => {
      const map = new Map<string, { row: CatalogRow; cat: CategoryKey }>();
      for (const [cat, list] of loaded) for (const r of list) map.set(r.id, { row: r, cat });
      if (!active) return;
      if (!map.size) {
        setLoadError(true);
        setLoaded(false);
      } else setRows(map);
    });
    return () => {active = false;};
  }, [loaded]);

  useEffect(() => {
    const h = phase === 'start' ? '' : phase === 'summary' ? '#krok-souhrn' : `#krok-${GUIDE_STEPS[stepIdx]!.slot}`;
    if ((h || location.hash.startsWith('#krok-')) && location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
    if (phase !== 'start') {
      document.getElementById('pruvodce')?.scrollIntoView({ block: 'start' });
      document.querySelector<HTMLElement>('#pruvodce h2')?.focus({preventScroll:true});
    }
  }, [phase, stepIdx]);

  const items = store ? (store.builds[store.current]?.items ?? []) : [];
  const prefs = usePrefs();
  const pool: Cand[] = useMemo(
    () => (rows ? [...rows.values()].filter((x) => x.row.p).map(({ row, cat }) => ({ id: row.id, cat, n: row.n, b: row.b, p: cheapestOffer(allowedOffers(row.id,rowOffers(row),prefs))?.price ?? 0, sp: row.sp, slug: row.slug })) : []),
    [rows, prefs],
  );
  const partsBuild: Build = useMemo(() => {
    const b: Build = {};
    if (!rows) return b;
    for (const it of items) {
      const hit = rows.get(it.id);
      if (hit && CAT[hit.cat].slot === it.slot) (b[it.slot] ??= []).push(toPart(hit.row, hit.cat, it.qty, merchantName));
    }
    return b;
  }, [rows, encodeBuild(items)]);
  const report = useMemo(() => checkBuild(partsBuild), [partsBuild]);
  const allLines: Line[] = items.flatMap((it) => {
    const hit = rows?.get(it.id);
    return hit && CAT[hit.cat].slot === it.slot ? [{ id: it.id, name: hit.row.n, qty: it.qty, offers: rowOffers(hit.row) }] : [];
  });
  const lines = applyPrefs(allLines, prefs);
  const total = buildPrice(lines).total;

  const flash = (m: string) => {
    setNotice(m);
    window.setTimeout(() => setNotice(''), 3000);
  };
  const setSlot = (slot: SlotKey, id: string | null, reason?: string) => {
    const rest = items.filter((x) => x.slot !== slot);
    setItems(id ? [...rest, { slot, id, qty: 1 }] : rest);
    if (id && reason) {
      const w = { ...why, [id]: reason };
      setWhy(w);
      writeWhy(w);
    }
  };

  const [fromSummary, setFromSummary] = useState(false);
  const goNext = () => (stepIdx < GUIDE_STEPS.length - 1 ? setStepIdx(stepIdx + 1) : setPhase('summary'));
  // One click on a part saves it and moves on (back to the summary when the step was opened from there).
  const chooseAndNext = (slot: SlotKey, id: string, reason: string) => {
    setSlot(slot, id, reason);
    const name = rows?.get(id)?.row.n;
    if (name) flash(`${GUIDE_STEPS.find((s) => s.slot === slot)?.title ?? 'Díl'} vybrán: ${name}`);
    if (fromSummary) {
      setFromSummary(false);
      setPhase('summary');
    } else goNext();
  };
  const startOver = () => {
    setStepIdx(0);
    setPhase('start');
  };
  const startManual = () => {
    newBuild([], budgetOn ? `Moje sestava do ${budget.toLocaleString('cs-CZ')} Kč` : 'Moje sestava');
    if (budgetOn) setBudgetStore(budget);
    setWhy({});
    writeWhy({});
    setStepIdx(0);
    setPhase('step');
  };

  // No early 'loading' screen: the start step (purpose, budget) renders on the server too, so the page shows the real tool
  // before the data arrives; the buttons stay disabled until the store and prices are loaded.
  const storeBudget = store?.builds[store.current]?.budget;
  const budgetH = storeBudget ? storeBudget * 100 : null;
  const onFit = () => {
    if (budgetH == null) return;
    const r = fitToBudget(items, pool, budgetH);
    if (r.steps.length) setItems(r.items);
    flash(r.fits ? 'Sestava se vešla do rozpočtu.' : r.steps.length ? 'Levnější díly už bez ztráty nejdou, ještě chybí ' + formatCzk(r.total - budgetH) + '.' : 'Levnější kompatibilní varianty nejsou.');
  };
  return (
    <div id="pruvodce" class="scroll-mt-40">
      {loadError && <p class="card mb-4 p-4 text-warn" role="alert">Ceny se nepodařilo načíst. <button class="link" onClick={()=>location.reload()}>Načíst znovu</button></p>}
      {phase !== 'start' && !rows && !loadError && <p role="status">Načítám sestavu…</p>}
      {phase === 'start' && (
        <fieldset disabled={!ready} class="min-w-0">
        <StartScreen
          {...{ purpose, setPurpose: choosePurpose, budget, setBudget, res, setRes, cpuBrand, setCpuBrand, gpuVendor, setGpuVendor, size, setSize, wifi, setWifi, quiet, setQuiet, game, setGame, fps, setFps, upgrade, setUpgrade, compact }}
          busy={!ready || (!compact && !rows)}
          budgetOn={budgetOn}
          setBudgetOn={setBudgetOn}
          onManual={startManual}
          hasBuild={items.length > 0}
          onContinue={() => {setLoaded(true);setPhase('summary');}}
        /></fieldset>
      )}

      {phase === 'step' && rows && (
        <StepScreen
          step={GUIDE_STEPS[stepIdx]!}
          idx={stepIdx}
          build={partsBuild}
          items={items}
          rows={rows}
          pool={pool}
          budget={budgetH}
          why={why}
          onSet={setSlot}
          onChoose={chooseAndNext}
          onPick={(s) => setPicker(s)}
        />
      )}

      {phase === 'summary' && rows && <Summary build={partsBuild} items={items} rows={rows} lines={lines} allLines={allLines} why={why} flash={flash} res={res} purpose={purpose} budget={budgetH} goal={goal} onFit={onFit} onScratch={startOver} onEdit={slot => {
        const i = GUIDE_STEPS.findIndex(s=>s.slot === slot);
        if (i>=0) { setFromSummary(true); setStepIdx(i);setPhase('step'); }
      }} />}

      {phase === 'step' && (
        <BottomBar
          idx={stepIdx}
          phase={phase}
          total={total}
          budget={budgetH}
          status={items.length ? report.status : null}
          filled={(slot) => items.some((x) => x.slot === slot)}
          onGo={(i) => {
            setFromSummary(false);
            setStepIdx(i);
            setPhase('step');
          }}
          onBack={() => {
            setFromSummary(false);
            if (stepIdx > 0) setStepIdx(stepIdx - 1);
            else setPhase('start');
          }}
          onNext={() => {
            setFromSummary(false);
            goNext();
          }}
          onSummary={() => {
            setFromSummary(false);
            setPhase('summary');
          }}
        />
      )}

      {picker && (
        <Picker
          slot={picker}
          onClose={() => setPicker(null)}
          onChoose={(id) => {
            chooseAndNext(picker, id, 'Vybral jsi ručně.');
            setPicker(null);
          }}
          statusFor={(row, cat) => candidateStatus({ ...partsBuild, [picker]: [] }, picker, toPart(row, cat, 1, merchantName))}
          selected={new Set(items.filter((x) => x.slot === picker).map((x) => x.id))}
          budgetMax={budgetH != null ? stepHeadroom({ budget: budgetH, items, pool, slot: picker, requiredSlots: REQUIRED }).maxForSlot : undefined}
        />
      )}
      <div role="status" aria-live="polite" class="fixed bottom-24 left-1/2 z-50 -translate-x-1/2">
        {notice && <p class="rounded-full border-2 border-frame bg-sun px-4 py-2 text-[14px] font-bold text-[#14181f] shadow-[var(--sh)]">{notice}</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- start screen
interface StartProps extends Goal {
  compact: boolean;
  upgrade: boolean;
  setUpgrade: (v:boolean) => void;
  purpose: Purpose;
  setPurpose: (p: Purpose) => void;
  budget: number;
  setBudget: (n: number) => void;
  cpuBrand: Request['cpuBrand'];
  setCpuBrand: (v: Request['cpuBrand']) => void;
  gpuVendor: Request['gpuVendor'];
  setGpuVendor: (v: Request['gpuVendor']) => void;
  size: Request['size'];
  setSize: (v: Request['size']) => void;
  wifi: boolean;
  setWifi: (v: boolean) => void;
  quiet: boolean;
  setQuiet: (v: boolean) => void;
  busy: boolean;
  budgetOn: boolean;
  setBudgetOn: (v: boolean) => void;
  onManual: () => void;
  hasBuild: boolean;
  onContinue: () => void;
}

function StartScreen(p: StartProps) {
  const gamesLike = p.purpose === 'gaming' || p.purpose === 'streaming';
  return (
    <div class={p.compact ? 'card grid min-w-0 gap-4 p-4 sm:p-6' : 'grid gap-8'}>
      {p.hasBuild && (
        <div class="card flex flex-wrap items-center justify-between gap-3 bg-accent-soft p-4">
          <p class="text-[15px]">Máš rozpracovanou sestavu.</p>
          <button type="button" class="btn btn-primary btn-sm" onClick={p.onContinue}>
            Pokračovat v ní
            <I n="arrow-right" size={16} />
          </button>
        </div>
      )}
      {p.compact ? <>
        <div class="grid gap-3 sm:grid-cols-[1fr_2fr] sm:items-end">
          <label class="grid min-w-0 gap-1 text-[14px] font-bold">Využití počítače
            <select class="field w-full" value={p.purpose} onChange={e=>p.setPurpose(e.currentTarget.value as Purpose)}>
              {Object.entries(PURPOSES).map(([v,l])=><option value={v}>{l}</option>)}
            </select>
          </label>
          <label class="grid gap-2 font-bold">
            <span class="flex flex-wrap items-baseline justify-between gap-1">Rozpočet na počítač <strong class="num text-[22px]">{formatCzk(p.budget * 100)}</strong></span>
            <input type="range" min={10000} max={120000} step={1000} value={p.budget} onInput={e=>p.setBudget(Number(e.currentTarget.value))} class="h-6 w-full accent-[var(--accent)]" />
          </label>
        </div>
        {gamesLike && <GameFields {...p} />}
      </> : <>
      <section aria-labelledby="g-ucel">
        <p class="eyebrow">Krok 1 ze 2</p>
        <h2 id="g-ucel" class="mt-1 text-[24px] sm:text-[28px]">
          Na co bude mašina?
        </h2>
        <p class="mt-1 min-h-[22px] text-[14.5px] text-ink-2" aria-live="polite">
          {p.purpose ? (
            <>
              Vybráno: <strong class="text-accent-ink">{PURPOSE_INFO[p.purpose]?.label}</strong>
            </>
          ) : (
            'Vyber jednu možnost.'
          )}
        </p>
        <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(PURPOSES) as Purpose[]).map((k) => {
            const info = PURPOSE_INFO[k]!;
            const on = p.purpose === k;
            return (
              <button
                type="button"
                aria-pressed={on}
                onClick={() => {
                  p.setPurpose(k);
                  const next = document.getElementById('g-rozpocet');
                  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  if (next && next.getBoundingClientRect().top > window.innerHeight * 0.75) next.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                }}
                class={`card relative flex flex-col items-center gap-1 p-3 text-center transition ${on ? 'purpose-on' : 'card-hover !bg-bg-2'}`}
              >
                {on && (
                  <span class="pop absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border-2 border-frame bg-sun text-[#14181f]">
                    <I n="check" size={16} />
                  </span>
                )}
                <img src={asset(`/images/purposes/${info.img}.webp`)} alt="" width="96" height="96" class="h-20 w-20" loading="lazy" />
                <span class="font-bold">{info.label}</span>
                <span class={`text-[12.5px] leading-snug ${on ? 'opacity-90' : 'text-muted'}`}>{info.text}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="g-rozpocet">
        <p class="eyebrow">Krok 2 ze 2</p>
        <h2 id="g-rozpocet" class="mt-1 text-[24px] sm:text-[28px]">
          Kolik do toho chceš pustit?
        </h2>
        <div class="card mt-4 p-5">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <label for="g-budget" class="font-bold">
              Rozpočet na počítač
            </label>
            <span class="num text-[28px] font-extrabold">{p.budget.toLocaleString('cs-CZ')} Kč</span>
          </div>
          <input
            id="g-budget"
            type="range"
            min={10000}
            max={120000}
            step={1000}
            value={p.budget}
            onInput={(e) => p.setBudget(Number((e.target as HTMLInputElement).value))}
            class="mt-3 w-full accent-[var(--accent)]"
          />
          <div class="mt-3 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button type="button" class={`btn btn-sm ${p.budget === b ? 'btn-primary' : ''}`} onClick={() => p.setBudget(b)}>
                {b / 1000} tis.
              </button>
            ))}
          </div>
          {gamesLike && <div class="mt-5"><GameFields {...p} /></div>}
          <details class="mt-5">
            <summary class="cursor-pointer font-bold text-accent-ink">Další přání (nepovinné)</summary>
            <div class="mt-3 grid gap-3 sm:grid-cols-3">
              <label class="grid gap-1 text-[14px]">
                Procesor
                <select class="field" value={p.cpuBrand} onChange={(e) => p.setCpuBrand((e.target as HTMLSelectElement).value as Request['cpuBrand'])}>
                  <option value="">Je mi to jedno</option>
                  <option value="amd">AMD</option>
                  <option value="intel">Intel</option>
                </select>
              </label>
              <label class="grid gap-1 text-[14px]">
                Grafika
                <select class="field" value={p.gpuVendor} onChange={(e) => p.setGpuVendor((e.target as HTMLSelectElement).value as Request['gpuVendor'])}>
                  <option value="">Je mi to jedno</option>
                  <option value="nvidia">NVIDIA</option>
                  <option value="amd">AMD</option>
                  <option value="intel">Intel</option>
                </select>
              </label>
              <label class="grid gap-1 text-[14px]">
                Velikost skříně
                <select class="field" value={p.size} onChange={(e) => p.setSize((e.target as HTMLSelectElement).value as Request['size'])}>
                  <option value="any">Je mi to jedno</option>
                  <option value="compact">Menší (Micro-ATX)</option>
                  <option value="itx">Co nejmenší (Mini-ITX)</option>
                </select>
              </label>
              <label class="flex items-center gap-2 text-[14px]">
                <input type="checkbox" checked={p.wifi} onChange={(e) => p.setWifi((e.target as HTMLInputElement).checked)} /> Wi-Fi na desce
              </label>
              <label class="flex items-center gap-2 text-[14px]">
                <input type="checkbox" checked={p.quiet} onChange={(e) => p.setQuiet((e.target as HTMLInputElement).checked)} /> Co nejtišší
              </label>
              <label class="flex items-center gap-2 text-[14px]">
                <input type="checkbox" checked={p.upgrade} onChange={e=>p.setUpgrade(e.currentTarget.checked)} /> Rezerva pro rozšíření RAM
              </label>
            </div>
          </details>
        </div>
      </section></>}

      <div class="flex flex-wrap items-center gap-3">
        {p.compact ? (
          <a class="btn btn-primary h-12 px-6 text-[16px]" href={`/konfigurator/?ucel=${p.purpose}${p.budgetOn ? `&rozpocet=${p.budget}` : ''}`}>
            Začít skládat
            <I n="arrow-right" size={18} />
          </a>
        ) : (
          <button type="button" class="btn btn-primary h-12 px-6 text-[16px]" disabled={p.busy} onClick={p.onManual}>
            {p.busy ? 'Načítám ceny…' : 'Začít skládat'}
            <I n="arrow-right" size={18} />
          </button>
        )}
        <label class="flex items-center gap-2 text-[14px]">
          <input type="checkbox" checked={!p.budgetOn} onChange={(e) => p.setBudgetOn(!(e.target as HTMLInputElement).checked)} /> Bez rozpočtu
        </label>
      </div>
      <p class="text-[13px] text-muted">
        Díly vybíráš sám, krok po kroku. U každého uvidíš, kolik ti zbývá z rozpočtu a co se ještě vejde, a kontrolu kompatibility.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- one step
interface StepProps {
  step: GuideStep;
  idx: number;
  build: Build;
  items: ShareItem[];
  rows: Map<string, { row: CatalogRow; cat: CategoryKey }>;
  pool: Cand[];
  budget: number | null;
  why: Record<string, string>;
  onSet: (slot: SlotKey, id: string | null, reason?: string) => void;
  onChoose: (slot: SlotKey, id: string, reason: string) => void;
  onPick: (slot: SlotKey) => void;
}

const asCand = (row: CatalogRow, cat: CategoryKey): Cand => ({ id: row.id, cat, n: row.n, b: row.b, p: row.p ?? 0, sp: row.sp, slug: row.slug });

function StepScreen({ step, idx, build, items, rows, pool, budget, why, onSet, onChoose, onPick }: StepProps) {
  const head = budget != null ? stepHeadroom({ budget, items, pool, slot: step.slot, requiredSlots: REQUIRED }) : null;
  const cur = items.find((x) => x.slot === step.slot);
  const hit = cur ? rows.get(cur.id) : undefined;
  const cand = hit ? asCand(hit.row, hit.cat) : null;
  const alts = useMemo(() => (cand ? alternativesFor(build, step.slot, cand, pool) : null), [cand?.id, encodeBuild(items)]);
  // Without a choice: compatible models by price only (cheapest, and the priciest that still fits the headroom).
  const compatible = useMemo(() => {
    if (cand) return [];
    const rest: Build = { ...build, [step.slot]: [] };
    const seen = new Set<string>();
    return pool
      .filter((c) => SLOT[step.slot].cats.includes(c.cat))
      .sort((a, b) => a.p - b.p)
      .filter((c) => {
        const k = modelKey(c);
        if (seen.has(k)) return false;
        const r = candidateStatus(rest, step.slot, { id: c.id, cat: c.cat, name: c.n, specs: c.sp, qty: 1 } as Part);
        if (r.status !== 'COMPATIBLE') return false;
        seen.add(k);
        return true;
      });
  }, [cand?.id, encodeBuild(items), step.slot]);
  const cheapest = compatible.slice(0, 3);
  const fits = head ? compatible.filter((c) => c.p <= head.maxForSlot && !cheapest.includes(c)).slice(-3).reverse() : [];
  const results = checkBuild(build).results.filter((r) => cur && r.parts.includes(cur.id) && r.status !== 'COMPATIBLE');

  return (
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div class="min-w-0">
        <div class="flex items-center gap-4">
          <img src={asset(`/images/categories/${step.icon}.webp`)} alt="" width="72" height="72" class="h-16 w-16 rounded-2xl bg-bg-3 p-1" />
          <div>
            <p class="eyebrow">
              Krok {idx + 1} z {GUIDE_STEPS.length}
              {step.optional ? ' · nepovinný' : ''}
            </p>
            <h2 class="text-[26px] sm:text-[30px]">{step.title}</h2>
          </div>
        </div>

        {head && (
          <div class={`card mt-5 p-4 ${head.over ? 'border-bad' : 'bg-accent-soft'}`} role="status">
            <p class="text-[14px]">
              Rozpočet <strong class="num">{formatCzk(budget!)}</strong> · utraceno <strong class="num">{formatCzk(head.spent)}</strong> · zbývá <strong class="num">{formatCzk(head.remaining)}</strong>
            </p>
            <p class={`mt-1 text-[14px] ${head.over ? 'font-bold text-bad' : ''}`}>
              {head.over
                ? `Na zbylé díly už by ani při nejlevnějších nabídkách nezbylo (chybí ${formatCzk(head.reserve - head.remaining)}).`
                : `Na ${cand ? 'tenhle díl' : step.title.toLowerCase()} můžeš až ${formatCzk(head.maxForSlot)}, aby na zbylé povinné díly při nejlevnějších nabídkách ještě zbylo ${formatCzk(head.reserve)}.`}
              {head.unpriced.length ? ' Pro některé díly teď nemáme cenu, do rezervy se nepočítají.' : ''}
            </p>
          </div>
        )}

        {cand && hit ? (
          <div class="card mt-5 p-5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="tag-sun">
                <I n="check" size={14} />
                Vybráno
              </span>
              {results.length ? <StatusChip status={results[0]!.status} /> : <StatusChip status="COMPATIBLE" />}
            </div>
            <div class="mt-3 flex gap-4">
              <Img src={imgAt(hit.row.img, 200)} alt="" size={104} />
              <div class="min-w-0">
                <a href={`/komponenty/${CAT[hit.cat].slug}/${hit.row.slug}/`} class="text-[18px] font-bold leading-snug text-ink hover:underline">
                  {hit.row.n}
                </a>
                <p class="mt-1 text-[14px] text-muted">{specSummary(hit.cat, hit.row.sp)}</p>
                <p class="mt-2 flex flex-wrap items-baseline gap-x-3">
                  <span class="num text-[22px] font-extrabold">{formatCzk(hit.row.p)}</span>
                  <span class="text-[13px] text-muted">
                    {hit.row.o[0] ? merchantName(hit.row.o[0][0]) : ''}
                    {hit.row.s > 1 ? ` · ${hit.row.s} obchody` : ''}
                  </span>
                </p>
              </div>
            </div>
            {why[cand.id] && (
              <p class="mt-4 rounded-xl bg-bg-2 p-3 text-[14px] text-ink-2">
                <strong class="text-ink">Proč tenhle: </strong>
                {why[cand.id]}
              </p>
            )}
            {results.map((r) => (
              <p class="mt-2 text-[14px] text-warn">
                {r.title}: {r.message} {r.advice}
              </p>
            ))}
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm" onClick={() => onPick(step.slot)}>
                <I n="list" size={15} />
                Vybrat jiný
              </button>
              {step.optional && (
                <button type="button" class="btn btn-sm btn-ghost" onClick={() => onSet(step.slot, null)}>
                  <I n="trash-2" size={15} />
                  Odebrat
                </button>
              )}
            </div>
          </div>
        ) : (
          <div class="card mt-5 p-5">
            <p class="font-bold">Vyber {step.title.toLowerCase()}</p>
            <p class="mt-1 text-[14px] text-muted">Nabízíme jen díly, které podle parametrů pasují k tomu, co už v sestavě máš. Řadíme jen podle ceny.</p>
            {([['Nejlevnější', cheapest], ...(head && fits.length ? [['Nejdražší, co se ještě vejde', fits]] : [])] as Array<[string, Cand[]]>).map(([label, list]) => (
              <div class="mt-4">
                <p class="text-[13px] font-bold uppercase tracking-wide text-muted">{label}</p>
                <ul class="mt-2 grid gap-2">
                  {list.map((c) => {
                    const r = rows.get(c.id)!.row;
                    const over = head && c.p > head.maxForSlot ? c.p - head.maxForSlot : 0;
                    return (
                      <li class="flex items-center gap-3 rounded-xl border border-line p-3">
                        <Img src={imgAt(r.img, 100)} alt="" size={56} />
                        <div class="min-w-0 flex-1">
                          <p class="line-clamp-2 font-semibold leading-snug">{c.n}</p>
                          <p class="text-[12.5px] text-muted">{specSummary(c.cat, c.sp, 3)}</p>
                          {head && <p class={`text-[12.5px] font-bold ${over ? 'text-bad' : 'text-ok'}`}>{over ? `nad rozpočet o ${formatCzk(over)}` : 'vejde se do rozpočtu'}</p>}
                        </div>
                        <div class="text-right">
                          <p class="num font-extrabold">{formatCzk(c.p)}</p>
                          <button type="button" class="btn btn-primary btn-sm mt-1" onClick={() => onChoose(step.slot, c.id, 'Vybral jsi sám.')}>
                            Vybrat
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {!compatible.length && <p class="mt-3 text-[14px] text-muted">Žádný kompatibilní díl teď nenabízíme. Zkus změnit předchozí kroky.</p>}
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm" onClick={() => onPick(step.slot)}>
                <I n="search" size={15} />
                Procházet všechny
              </button>
            </div>
          </div>
        )}

        {alts && (alts.cheaper || alts.better) && (
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            {alts.cheaper && <AltCard kind="cheaper" alt={alts.cheaper} rows={rows} onUse={() => onSet(step.slot, alts.cheaper!.cand.id, `Levnější varianta: ${alts.cheaper!.diffs.join(', ')}.`)} />}
            {alts.better && <AltCard kind="better" alt={alts.better} rows={rows} onUse={() => onSet(step.slot, alts.better!.cand.id, `Za příplatek: ${alts.better!.diffs.join(', ')}.`)} />}
          </div>
        )}
      </div>

      <aside class="grid content-start gap-4">
        <div class="card p-5">
          <h3 class="flex items-center gap-2 text-[17px]">
            <I n="info" size={18} class="text-accent" />
            Proč na tom záleží
          </h3>
          <p class="mt-2 text-[14.5px] text-ink-2">{step.why}</p>
          <h4 class="mt-4 text-[14px] font-bold">Na co se dívat</h4>
          <ul class="mt-2 grid gap-2 text-[14px] text-ink-2">
            {step.lookAt.map((l) => (
              <li class="flex gap-2">
                <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                {l}
              </li>
            ))}
          </ul>
          {step.tip && (
            <p class="mt-4 flex gap-2 rounded-xl bg-sun-soft p-3 text-[13.5px] text-ink">
              <I n="zap" size={16} class="mt-0.5 shrink-0" />
              {step.tip}
            </p>
          )}
          {step.article && (
            <a class="link mt-3 inline-block text-[14px]" href={step.article.href}>
              {step.article.label}
            </a>
          )}
        </div>
      </aside>
    </div>
  );
}

function AltCard({ kind, alt, rows, onUse }: { kind: 'cheaper' | 'better'; alt: Alt; rows: StepProps['rows']; onUse: () => void }) {
  const r = rows.get(alt.cand.id)?.row;
  return (
    <div class={`card flex flex-col p-4 ${kind === 'cheaper' ? '' : ''}`}>
      <p class={`text-[13px] font-extrabold ${kind === 'cheaper' ? 'text-ok' : 'text-accent-ink'}`}>
        {kind === 'cheaper' ? `Ušetřit ${formatCzk(-alt.delta)}` : `Za +${formatCzk(alt.delta)}`}
      </p>
      <div class="mt-2 flex gap-3">
        <Img src={imgAt(r?.img, 100)} alt="" size={52} />
        <p class="line-clamp-2 text-[14px] font-semibold leading-snug">{alt.cand.n}</p>
      </div>
      <ul class="mt-2 flex flex-wrap gap-1.5">
        {alt.diffs.map((d) => (
          <li class="chip">{d}</li>
        ))}
      </ul>
      <button type="button" class="btn btn-sm mt-auto self-start" style={{ marginTop: '12px' }} onClick={onUse}>
        Použít místo současného
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- bottom bar
interface BarProps {
  idx: number;
  phase: Phase;
  total: number;
  budget: number | null;
  status: ReturnType<typeof checkBuild>['status'] | null;
  filled: (slot: SlotKey) => boolean;
  onGo: (i: number) => void;
  onBack: () => void;
  onNext: () => void;
  onSummary: () => void;
}

function BottomBar(p: BarProps) {
  const pct = p.budget ? Math.min(100, Math.round((p.total / p.budget) * 100)) : 0;
  const over = p.budget != null && p.total > p.budget;
  return (
    <div class="sticky bottom-0 z-30 mt-8 -mx-4 border-t-2 border-frame bg-bg px-4 py-3 sm:mx-0 sm:mb-3 sm:rounded-3xl sm:border-2 sm:shadow-[var(--sh)]">
      <p class="pb-2 text-[13px] font-bold text-muted sm:hidden">
        {p.phase === 'summary' ? 'Souhrn sestavy' : `Krok ${p.idx + 1} z ${GUIDE_STEPS.length}: ${GUIDE_STEPS[p.idx]!.title}`}
      </p>
      <ol class="hidden items-center gap-1 overflow-x-auto pb-2 sm:flex" aria-label="Kroky průvodce">
        {GUIDE_STEPS.map((s, i) => (
          <li>
            <button
              type="button"
              onClick={() => p.onGo(i)}
              aria-current={p.phase === 'step' && i === p.idx ? 'step' : undefined}
              class={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-bold ${p.phase === 'step' && i === p.idx ? 'bg-ink text-bg' : p.filled(s.slot) ? 'bg-accent-soft text-accent-ink' : 'bg-bg-3 text-muted'}`}
            >
              {p.filled(s.slot) && <I n="check" size={12} />}
              {s.title}
            </button>
          </li>
        ))}
        <li>
          <button type="button" onClick={p.onSummary} class={`whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-bold ${p.phase === 'summary' ? 'bg-ink text-bg' : 'bg-sun text-[#17201b]'}`}>
            Souhrn
          </button>
        </li>
      </ol>
      <div class="flex flex-wrap items-center gap-3">
        <div class="min-w-[150px] flex-1">
          <p class="flex items-baseline gap-2">
            <span class="num text-[20px] font-extrabold">{formatCzk(p.total)}</span>
            {p.budget != null && <span class={`text-[12.5px] ${over ? 'font-bold text-bad' : 'text-muted'}`}>{over ? `o ${formatCzk(p.total - p.budget)} nad rozpočet` : `z ${formatCzk(p.budget)}`}</span>}
          </p>
          {p.budget != null && (
            <div class="mt-1 h-2 w-full max-w-[280px] overflow-hidden rounded-full bg-bg-3" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Čerpání rozpočtu">
              <div class={`h-full rounded-full ${over ? 'bg-bad' : 'bg-sun'}`} style={{ width: `${pct}%` }} />
            </div>
          )}
        </div>
        {p.status && <StatusChip status={p.status} />}
        <div class="ml-auto flex flex-wrap gap-2">
          <button type="button" class="btn" onClick={p.onBack}>
            Zpět
          </button>
          {p.phase === 'step' && p.idx < GUIDE_STEPS.length - 1 && <button class="btn btn-sm sm:hidden" type="button" onClick={p.onSummary}>Souhrn</button>}
          {p.phase === 'step' && (
            <button type="button" class="btn btn-primary" onClick={p.onNext}>
              {p.idx < GUIDE_STEPS.length - 1 ? 'Další krok' : 'Souhrn'}
              <I n="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- summary
interface SummaryProps {
  budget: number | null;
  goal: Pick<Request, 'resolution'|'game'|'minFps'>;
  onEdit: (slot: SlotKey) => void;
  build: Build;
  items: ShareItem[];
  rows: StepProps['rows'];
  lines: Line[];
  allLines: Line[];
  why: Record<string, string>;
  flash: (m: string) => void;
  res: Request['resolution'];
  purpose: Purpose;
  onFit: () => void;
  onScratch: () => void;
}
function Summary({ build, items, rows, lines, allLines, why, flash, res, purpose, onFit, onScratch, onEdit, goal, budget }: SummaryProps) {
  const report = checkBuild(build);
  const power = estimatePower(build);
  const price = buildPrice(lines);
  const unavailable = items.length !== lines.length || !!price.unpriced.length;
  const measured = build.gpu?.[0] && measurement(build.gpu[0].specs,goal);
  const share = `${location.origin}/konfigurator/?b=${encodeBuild(items)}`;
  const order: SlotKey[] = [...GUIDE_STEPS.map((s) => s.slot), ...EXTRA_SLOTS];
  const sorted = [...items].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      flash('Odkaz na sestavu je zkopírovaný.');
    } catch {
      flash('Kopírování se nepovedlo.');
    }
  };
  const nonOk = report.results.filter((r) => r.status !== 'COMPATIBLE');
  return (
    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div class="min-w-0">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p class="eyebrow">{report.missing.length || unavailable || report.counts.INCOMPATIBLE ? 'Rozpracováno' : 'Souhrn'}</p>
            <h2 tabIndex={-1} class="text-[28px] sm:text-[32px]">Tvoje sestava</h2>
          </div>
          <button type="button" class="btn btn-sm" onClick={onScratch}>
            <I n="rotate-ccw" size={14} />
            Začít znovu
          </button>
        </div>
        <div class="card mt-4 flex flex-wrap items-center justify-between gap-3 bg-accent-soft p-4">
          <div>
            <p class="num text-[25px] font-extrabold">{unavailable ? 'Cena není úplná' : formatCzk(price.total)}</p>
            {budget && !unavailable && <p class={price.total>budget?'font-bold text-bad text-[14px]':'text-[14px]'}>{price.total>budget?'Nad rozpočet o '+formatCzk(price.total-budget):'Zbývá '+formatCzk(budget-price.total)+' z rozpočtu'}</p>}
            {budget && !unavailable && price.total>budget && <button type="button" class="btn btn-sm mt-2" onClick={onFit}>Vejít se do rozpočtu (levnější díly)</button>}
            <p class="text-[13px]">{unavailable ? 'Některé díly nebo jejich ceny už nejsou dostupné.' : 'Celkem bez dopravy'}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            {!!items.length && <a class="btn btn-primary" href={'/nakup/?b='+encodeBuild(items)}>Nákup podle obchodů</a>}
            <button type="button" class="btn" onClick={()=>onEdit('cpu')}>Projít po dílech</button>
            <button type="button" class="link" onClick={onScratch}>Upravit zadání</button>
          </div>
          {(goal.game || goal.minFps) ? <p class="basis-full text-[14px]" role="status">
            {measured ? <><strong>{measured.label} · {measured.resolution} · {measured.value.toLocaleString('cs-CZ')} FPS</strong>
            {goal.minFps ? (measured.value >= goal.minFps ? ' (cíl splněn v testu)' : ' (pod cílem)') : ''}. <a class="link" href={measured.url}>{measured.test.source}, {measured.test.date}</a>. {measured.test.settings} Skutečný výkon se může lišit.</> : 'Pro aktuální grafiku nemáme odpovídající měření.'}
          </p> : null}
        </div>
        <ol class="mt-4 grid gap-3">
          {sorted.map((it) => {
            const hit = rows.get(it.id);
            if (!hit || CAT[hit.cat].slot !== it.slot) return <li class="card p-4 text-warn">{SLOT[it.slot].name} už není v nabídce. <a class="link" href="/konfigurator/expert/">Upravit sestavu</a></li>;
            return (
              <li class="card flex flex-wrap gap-x-4 gap-y-3 p-4">
                <Img src={imgAt(hit.row.img, 100)} alt="" size={64} />
                <div class="min-w-0 flex-1">
                  <p class="eyebrow">{SLOT[it.slot].name}</p>
                  <a class="font-bold leading-snug hover:underline" href={`/komponenty/${CAT[hit.cat].slug}/${hit.row.slug}/`}>
                    {hit.row.n}
                  </a>
                  {it.qty > 1 && <p>Počet kusů {it.qty}</p>}
                  {GUIDE_STEPS.some(s=>s.slot===it.slot) && <button class="link ml-2 text-[13px]" type="button" onClick={()=>onEdit(it.slot)}>Vyměnit</button>}
                  {why[it.id] && <p class="mt-1 text-[13px] text-muted">{why[it.id]}</p>}
                </div>
                <PartShop id={it.id} name={hit.row.n} qty={it.qty} offers={rowOffers(hit.row)} />
              </li>
            );
          })}
        </ol>
        {nonOk.length > 0 && (
          <div id="pozor" class="card mt-4 scroll-mt-24 p-4">
            <h3 class="text-[17px]">Na co dát pozor</h3>
            <div class="mt-2">
              <IssuesList report={report} />
            </div>
          </div>
        )}
        <div class="card mt-4 flex flex-wrap items-center gap-4 bg-accent-soft p-5">
          <img src={asset('/images/categories/case.webp')} alt="" width="72" height="72" class="h-16 w-16 rounded-2xl bg-bg-3 p-1" />
          <div class="min-w-0 flex-1">
            <p class="text-[17px] font-bold">Máš díly? Slož je podle návodu</p>
            <p class="text-[14px] text-ink-2">12 kroků od procesoru po instalaci systému, s tipy a nejčastějšími chybami.</p>
          </div>
          <a class="btn btn-primary" href="/navod/jak-slozit-pc/">
            Návod na složení
            <I n="arrow-right" size={16} />
          </a>
        </div>
      </div>
      <aside class="grid content-start gap-4">
        <div class="card p-5">
          <h3 class="text-[17px]">Kontrola sestavy</h3>
          <div class="mt-3">
            {items.length ? <StatusExplain status={report.status} results={report.results} missing={report.missing} more="pozor" /> : <StatusChip status="UNKNOWN" label="Sestava je prázdná" />}
          </div>
          {report.missing.length > 0 && <p class="mt-2 text-[13px] text-warn">Ještě chybí: {report.missing.join(', ').toLowerCase()}</p>}
          <dl class="mt-4 grid grid-cols-[1fr_auto] gap-y-1 text-[14px]">
            <dt class="text-muted">Odhad spotřeby</dt>
            <dd class="num text-right">{power.watts ? `~${power.watts} W` : '–'}</dd>
            <dt class="text-muted">Doporučený zdroj</dt>
            <dd class="num text-right">{power.recommendedPsuW ? `${power.recommendedPsuW} W` : '–'}</dd>
          </dl>
        </div>
        {!unavailable && !report.missing.length && !report.counts.UNKNOWN && !report.counts.INCOMPATIBLE &&
          (build.ssd || build.hdd) && (build.cooler || build.cpu?.[0]?.specs.coolerIncluded) && <Publish items={items}/>}
        <PriceWatch key={encodeBuild(items)} items={items} all={allLines} />
        <PlansCard lines={lines} all={allLines} />
        <BuildExtras build={build} total={price.total} complete={!report.missing.length} resolution={res} games={purpose === 'gaming' || purpose === 'streaming' || !!build.gpu?.length} />
        <div class="card grid gap-2 p-5">
          <button type="button" class="btn btn-primary" onClick={() => void copy()}>
            <I n="share-2" size={16} />
            Sdílet sestavu
          </button>
          <a class="btn" href="/konfigurator/expert/">
            Upravit v tabulce (expert)
          </a>
          <button type="button" class="btn" onClick={onScratch}>
            <I n="rotate-ccw" size={16} />
            Poskládat znovu
          </button>
          <button type="button" class="btn" onClick={() => window.print()}>
            <I n="printer" size={16} />
            Vytisknout
          </button>
        </div>
      </aside>
    </div>
  );
}
