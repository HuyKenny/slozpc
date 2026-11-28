// "Navrhni mi počítač": the rule engine in the browser over the static catalog. Result opens in the configurator.
import { useState } from 'preact/hooks';
import { CATEGORIES, CAT, SLOT, type SlotKey } from '@/lib/catalog/categories';
import { PURPOSES, recommend, type Cand, type Purpose, type Request, type Result } from '@/lib/recommendation';
import { encodeBuild } from '@/lib/validation/share';
import { formatCzk } from '@/lib/pricing';
import { loadCategory } from './data';
import { newBuild } from './buildStore';
import { I } from './ui';

const OWNABLE: SlotKey[] = ['gpu', 'ssd', 'case', 'psu', 'ram'];

export default function BudgetWizard() {
  const [budget, setBudget] = useState('25000');
  const [purpose, setPurpose] = useState<Purpose>('gaming');
  const [res, setRes] = useState<Request['resolution']>('fhd');
  const [cpuBrand, setCpuBrand] = useState<Request['cpuBrand']>('');
  const [gpuVendor, setGpuVendor] = useState<Request['gpuVendor']>('');
  const [size, setSize] = useState<Request['size']>('any');
  const [wifi, setWifi] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [upgrade, setUpgrade] = useState(false);
  const [owned, setOwned] = useState<SlotKey[]>([]);
  const [out, setOut] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const gpuPurpose = !['office', 'study', 'dev', 'server'].includes(purpose);

  const run = async () => {
    setBusy(true);
    const cats = CATEGORIES.filter((c) => c.core && c.key !== 'fan' && c.key !== 'aio');
    const pool: Cand[] = (await Promise.all(cats.map(async (c) => (await loadCategory(c.key)).filter((r) => r.p).map((r) => ({ id: r.id, cat: c.key, n: r.n, b: r.b, p: r.p!, sp: r.sp, slug: r.slug }))))).flat();
    const b = Math.max(5000, Math.min(500000, Number(budget.replace(/\D/g, '')) || 0)) * 100;
    setOut(recommend({ budget: b, purpose, resolution: res, cpuBrand, gpuVendor, size, wifi, quiet, upgrade, owned }, pool));
    setBusy(false);
  };
  const open = () => {
    if (!out) return;
    const items = out.picks.map((p) => ({ slot: p.slot, id: p.cand.id, qty: 1 }));
    newBuild(items, `Návrh: ${PURPOSES[purpose]} do ${Number(budget).toLocaleString('cs-CZ')} Kč`);
    location.href = `/konfigurator/`;
  };

  return (
    <div class="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <form
        class="card grid content-start gap-3 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
      >
        <label class="grid gap-1 text-[14px]">
          Rozpočet (Kč)
          <input class="field num" inputMode="numeric" value={budget} onInput={(e) => setBudget((e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6))} required />
        </label>
        <label class="grid gap-1 text-[14px]">
          K čemu počítač bude
          <select class="field" value={purpose} onChange={(e) => setPurpose((e.target as HTMLSelectElement).value as Purpose)}>
            {Object.entries(PURPOSES).map(([k, v]) => (
              <option value={k}>{v}</option>
            ))}
          </select>
        </label>
        {(purpose === 'gaming' || purpose === 'streaming') && (
          <label class="grid gap-1 text-[14px]">
            Rozlišení monitoru
            <select class="field" value={res} onChange={(e) => setRes((e.target as HTMLSelectElement).value as Request['resolution'])}>
              <option value="fhd">Full HD (1920 × 1080)</option>
              <option value="qhd">QHD (2560 × 1440)</option>
              <option value="4k">4K (3840 × 2160)</option>
            </select>
          </label>
        )}
        <div class="grid grid-cols-2 gap-3">
          <label class="grid gap-1 text-[14px]">
            Procesor
            <select class="field" value={cpuBrand} onChange={(e) => setCpuBrand((e.target as HTMLSelectElement).value as Request['cpuBrand'])}>
              <option value="">Je mi to jedno</option>
              <option value="amd">AMD</option>
              <option value="intel">Intel</option>
            </select>
          </label>
          {gpuPurpose && (
            <label class="grid gap-1 text-[14px]">
              Grafika
              <select class="field" value={gpuVendor} onChange={(e) => setGpuVendor((e.target as HTMLSelectElement).value as Request['gpuVendor'])}>
                <option value="">Je mi to jedno</option>
                <option value="nvidia">NVIDIA</option>
                <option value="amd">AMD</option>
                <option value="intel">Intel</option>
              </select>
            </label>
          )}
        </div>
        <label class="grid gap-1 text-[14px]">
          Velikost skříně
          <select class="field" value={size} onChange={(e) => setSize((e.target as HTMLSelectElement).value as Request['size'])}>
            <option value="any">Je mi to jedno</option>
            <option value="compact">Menší (Micro-ATX nebo Mini-ITX)</option>
            <option value="itx">Co nejmenší (Mini-ITX)</option>
          </select>
        </label>
        <fieldset class="grid gap-1.5 text-[14px]">
          <legend class="mb-1">Požadavky</legend>
          <label class="flex items-center gap-2">
            <input type="checkbox" checked={wifi} onChange={(e) => setWifi((e.target as HTMLInputElement).checked)} /> Wi-Fi na základní desce
          </label>
          <label class="flex items-center gap-2">
            <input type="checkbox" checked={quiet} onChange={(e) => setQuiet((e.target as HTMLInputElement).checked)} /> Tichý provoz
          </label>
          <label class="flex items-center gap-2">
            <input type="checkbox" checked={upgrade} onChange={(e) => setUpgrade((e.target as HTMLInputElement).checked)} /> Možnost pozdějšího rozšíření paměti
          </label>
        </fieldset>
        <fieldset class="grid gap-1.5 text-[14px]">
          <legend class="mb-1">Už mám</legend>
          <div class="flex flex-wrap gap-x-4 gap-y-1">
            {OWNABLE.map((s) => (
              <label class="flex items-center gap-2">
                <input type="checkbox" checked={owned.includes(s)} onChange={(e) => setOwned((e.target as HTMLInputElement).checked ? [...owned, s] : owned.filter((x) => x !== s))} />
                {SLOT[s].name}
              </label>
            ))}
          </div>
        </fieldset>
        <button class="btn btn-primary mt-1" type="submit" disabled={busy}>
          {busy ? 'Skládám…' : 'Navrhnout sestavu'}
        </button>
        <p class="text-[11px] text-muted">Návrh skládá pravidlový algoritmus z aktuálních nabídek, ne umělá inteligence. Výkon ve hrách neodhadujeme.</p>
      </form>

      <div aria-live="polite">
        {!out && <p class="card p-6 text-[14px] text-muted">Zadejte rozpočet a účel. Návrh vždy vysvětlí, proč jsme kterou komponentu vybrali.</p>}
        {out && !out.ok && (
          <div class="card border-warn p-5">
            <p class="font-medium">Sestavu se nepodařilo složit</p>
            <p class="mt-1 text-[14px] text-ink-2">{out.reason}</p>
          </div>
        )}
        {out && out.ok && (
          <div class="card p-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <p class="num text-[26px] font-semibold">{formatCzk(out.total)}</p>
              <button type="button" class="btn btn-primary" onClick={open}>
                Otevřít v konfigurátoru
                <I n="arrow-right" size={16} />
              </button>
            </div>
            <ol class="mt-3 grid gap-3">
              {out.picks.map((p) => (
                <li class="border-t border-line pt-3">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="eyebrow">{SLOT[p.slot].name}</p>
                      <a class="font-medium hover:underline" href={`/komponenty/${CAT[p.cand.cat].slug}/${p.cand.slug ? `${p.cand.slug}/` : ''}`}>
                        {p.cand.n}
                      </a>
                    </div>
                    <span class="num shrink-0 font-medium">{formatCzk(p.cand.p)}</span>
                  </div>
                  <p class="mt-1 text-[13px] text-ink-2">{p.why}</p>
                </li>
              ))}
            </ol>
            {out.notes.length > 0 && (
              <ul class="mt-3 grid gap-1 border-t border-line pt-3 text-[13px] text-muted">
                {out.notes.map((n) => (
                  <li>{n}</li>
                ))}
              </ul>
            )}
            <p class="mt-3 text-[12px]">
              <a class="link" href={`/konfigurator/?b=${encodeBuild(out.picks.map((p) => ({ slot: p.slot, id: p.cand.id, qty: 1 })))}`}>
                Odkaz na tento návrh
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
