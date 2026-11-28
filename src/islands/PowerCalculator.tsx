// PSU calculator: the same estimate as the configurator, with CPU/GPU picked from the catalog.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { estimatePower, ALLOWANCE, HEADROOM } from '@/lib/compatibility/power';
import type { Build } from '@/lib/compatibility';
import type { CatalogRow } from '@/types/catalog';
import { loadCategory, toPart } from './data';

export default function PowerCalculator() {
  const [cpus, setCpus] = useState<CatalogRow[]>([]);
  const [gpus, setGpus] = useState<CatalogRow[]>([]);
  const [cpu, setCpu] = useState('');
  const [gpu, setGpu] = useState('');
  const [ram, setRam] = useState(2);
  const [ssd, setSsd] = useState(1);
  const [hdd, setHdd] = useState(0);
  const [fans, setFans] = useState(3);
  useEffect(() => {
    loadCategory('cpu').then((r) => setCpus(r.filter((x) => x.sp.tdpW).sort((a, b) => a.n.localeCompare(b.n, 'cs'))));
    loadCategory('gpu').then((r) => setGpus(r.filter((x) => x.sp.boardPowerW).sort((a, b) => a.n.localeCompare(b.n, 'cs'))));
  }, []);
  const res = useMemo(() => {
    const c = cpus.find((x) => x.id === cpu);
    const g = gpus.find((x) => x.id === gpu);
    if (!c) return null;
    const b: Build = {
      cpu: [toPart(c, 'cpu')],
      ...(g ? { gpu: [toPart(g, 'gpu')] } : {}),
      ram: [{ id: 'ram', cat: 'ram', name: '', qty: 1, specs: { ramModules: ram } }],
      ssd: ssd ? [{ id: 'ssd', cat: 'ssd', name: '', qty: ssd, specs: {} }] : [],
      hdd: hdd ? [{ id: 'hdd', cat: 'hdd', name: '', qty: hdd, specs: {} }] : [],
      fan: fans ? [{ id: 'fan', cat: 'fan', name: '', qty: fans, specs: { fanCount: 1 } }] : [],
    };
    return { est: estimatePower(b), g };
  }, [cpu, gpu, ram, ssd, hdd, fans, cpus, gpus]);
  const num = (v: string, max: number) => Math.max(0, Math.min(max, Number(v.replace(/\D/g, '')) || 0));
  return (
    <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
      <form class="card grid gap-3 p-4" onSubmit={(e) => e.preventDefault()}>
        <label class="grid gap-1 text-[14px]">
          Procesor
          <select class="field" value={cpu} onChange={(e) => setCpu((e.target as HTMLSelectElement).value)}>
            <option value="">Vyberte procesor</option>
            {cpus.map((c) => (
              <option value={c.id}>
                {c.n} ({c.sp.tdpW} W TDP)
              </option>
            ))}
          </select>
        </label>
        <label class="grid gap-1 text-[14px]">
          Grafická karta
          <select class="field" value={gpu} onChange={(e) => setGpu((e.target as HTMLSelectElement).value)}>
            <option value="">Bez grafické karty</option>
            {gpus.map((g) => (
              <option value={g.id}>
                {g.n} ({g.sp.boardPowerW} W)
              </option>
            ))}
          </select>
        </label>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ['Paměťové moduly', ram, setRam, 8],
              ['SSD disky', ssd, setSsd, 8],
              ['HDD disky', hdd, setHdd, 8],
              ['Ventilátory', fans, setFans, 12],
            ] as const
          ).map(([l, v, set, max]) => (
            <label class="grid gap-1 text-[14px]">
              {l}
              <input class="field" inputMode="numeric" value={String(v)} onInput={(e) => set(num((e.target as HTMLInputElement).value, max))} />
            </label>
          ))}
        </div>
      </form>
      <div class="card p-4" aria-live="polite">
        <p class="eyebrow">Odhad spotřeby při zátěži</p>
        <p class="num mt-1 text-[30px] font-semibold">{res?.est.watts ? `~${res.est.watts} W` : '–'}</p>
        <p class="eyebrow mt-4">Doporučený zdroj</p>
        <p class="num mt-1 text-[24px] font-semibold">{res?.est.recommendedPsuW ? `${res.est.recommendedPsuW} W` : '–'}</p>
        {res?.g?.sp.gpuRecommendedPsuW && <p class="mt-2 text-[13px] text-muted">Výrobce karty doporučuje zdroj alespoň {res.g.sp.gpuRecommendedPsuW} W.</p>}
        {res && (
          <ul class="mt-3 grid gap-1 border-t border-line pt-3 text-[13px]">
            {res.est.lines.map((l) => (
              <li class="flex justify-between gap-2">
                <span class="text-muted">{l.label}</span>
                <span class="num">{l.w == null ? '–' : `${l.w} W`}</span>
              </li>
            ))}
          </ul>
        )}
        <p class="mt-3 text-[11px] text-muted">
          Rezerva {Math.round((HEADROOM - 1) * 100)} %, zaokrouhleno nahoru na 50 W. Paušál: deska {ALLOWANCE.base} W, modul RAM {ALLOWANCE.ramPerModule} W, SSD {ALLOWANCE.ssd} W, HDD {ALLOWANCE.hdd} W, ventilátor {ALLOWANCE.fan} W.
        </p>
      </div>
    </div>
  );
}
