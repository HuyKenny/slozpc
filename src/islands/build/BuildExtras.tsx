// Extra summary cards for a build: "build or buy?" against prebuilt PCs from shop feeds, and measured game FPS for the
// graphics card. Both show only published data (shop prices, review measurements) with the source.
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Build } from '@/lib/compatibility';
import type { Resolution } from '@/lib/recommendation';
import { comparePrebuilt } from '@/lib/prebuilt/compare';
import { BAND_LABEL, RES, band, fpsFor } from '@/lib/games/fps';
import { formatCzk } from '@/lib/pricing';
import type { CatalogRow, PrebuiltRow } from '@/types/catalog';
import { loadCategory, loadPrebuilt } from '../data';
import { I, ShopLogo } from '../ui';

interface Props {
  build: Build;
  total: number;
  complete: boolean;
  resolution?: Resolution;
  games?: boolean;
}

export function BuildExtras({ build, total, complete, resolution, games = true }: Props) {
  return (
    <>
      {games && build.gpu?.length ? <GamesCard build={build} resolution={resolution} /> : null}
      {complete && total > 0 ? <PrebuiltCard build={build} total={total} /> : null}
    </>
  );
}

// ---------------------------------------------------------------- build or buy

const gbText = (n: number | null) => (n == null ? '–' : n >= 1000 ? `${(n / 1000).toLocaleString('cs-CZ')} TB` : `${n} GB`);

export function PrebuiltCard({ build, total }: { build: Build; total: number }) {
  const [rows, setRows] = useState<PrebuiltRow[] | null>(null);
  const [win, setWin] = useState<CatalogRow | null>(null);
  useEffect(() => {
    loadPrebuilt().then(setRows);
    loadCategory('os').then((list) => setWin(list.filter((r) => r.p != null && /windows 11 home/i.test(r.n)).sort((a, b) => a.p! - b.p!)[0] ?? null));
  }, []);
  const cmp = useMemo(() => (rows ? comparePrebuilt(build, total, rows) : null), [rows, build, total]);
  if (!cmp || !cmp.matches.length || cmp.saving == null) return null;
  const best = cmp.matches[0]!;
  const save = cmp.saving > 0;
  const needWin = best.win === true && !cmp.ours.win;
  const withWin = needWin && win?.p ? cmp.saving - win.p : null;
  return (
    <section class="card overflow-hidden p-0" aria-labelledby="pb-h">
      <div class={`p-5 ${save ? 'bg-accent-soft' : 'bg-bg-2'}`}>
        <p class="eyebrow flex items-center gap-1.5">
          <I n="piggy-bank" size={14} />
          Složit, nebo koupit hotový?
        </p>
        <h3 id="pb-h" class="mt-1 text-[20px] leading-tight">
          {save ? (
            <>
              Složením ušetříte <span class="num text-accent-ink">{formatCzk(cmp.saving)}</span>
            </>
          ) : (
            <>
              Hotový počítač vyjde o <span class="num">{formatCzk(-cmp.saving)}</span> levněji
            </>
          )}
        </h3>
        <p class="mt-1 text-[13.5px] text-ink-2">
          Porovnáno s nejlevnějším hotovým počítačem {cmp.ours.gpu ? `se stejnou grafikou (${cmp.ours.gpu})` : 'bez samostatné grafiky'}
          {cmp.cpuUnchecked ? '' : ', podobnou třídou procesoru'} a aspoň srovnatelnou pamětí.
        </p>
        {withWin != null && <p class="mt-1 text-[13.5px] text-ink-2">Hotový má Windows. I s licencí Windows 11 Home za {formatCzk(win!.p)} {withWin > 0 ? `ušetříte ${formatCzk(withWin)}.` : `je hotový levnější o ${formatCzk(-withWin)}.`}</p>}
      </div>
      <table class="w-full text-[13.5px]">
        <thead>
          <tr class="text-left text-[12px] text-muted">
            <th class="px-5 pt-3 font-medium" scope="col" />
            <th class="pt-3 font-medium" scope="col">
              Vaše sestava
            </th>
            <th class="pr-5 pt-3 font-medium" scope="col">
              Hotový PC
            </th>
          </tr>
        </thead>
        <tbody class="[&_td]:py-1 [&_td]:align-top [&_th]:py-1">
          {(
            [
              ['Cena', formatCzk(total), formatCzk(best.p)],
              ['Procesor', cmp.ours.cpu ?? '–', best.cpu],
              ['Grafika', cmp.ours.gpu ?? 'integrovaná', best.gpu ?? 'integrovaná'],
              ['Paměť', gbText(cmp.ours.ram), gbText(best.ram)],
              ['Úložiště', gbText(cmp.ours.disk), gbText(best.disk)],
              ['Windows', cmp.ours.win ? 'ano' : 'ne', best.win == null ? 'neuvedeno' : best.win ? 'ano' : 'ne'],
            ] as const
          ).map(([l, a, b]) => (
            <tr class="border-t border-line">
              <th scope="row" class="px-5 text-left font-medium text-muted">
                {l}
              </th>
              <td class="pr-2 font-semibold">{a}</td>
              <td class="pr-5">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul class="mt-3 grid gap-2 border-t border-line px-5 py-4">
        {cmp.matches.map((m) => (
          <li class="grid gap-1.5 border-b border-line pb-2 last:border-0 last:pb-0">
            <span class="text-[13px] leading-snug">{m.n}</span>
            <span class="flex items-center justify-between gap-2">
              <ShopLogo id={m.s} size="sm" />
              <a class="btn btn-sm" href={m.u} rel="sponsored nofollow noopener" target="_blank">
                <span class="num">{formatCzk(m.p)}</span>
                <I n="external-link" size={13} />
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p class="border-t border-line px-5 py-3 text-[12px] text-muted">
        Hotový počítač má záruku na celek a je složený. U vlastní sestavy máte záruku na každý díl zvlášť a můžete ho kdykoli vyměnit. Procesory porovnáváme jen podle řady v názvu, ne podle testů. Ceny z
        feedů obchodů.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------- games

const BAND_CLASS = { low: 'bg-bad-soft text-bad', ok: 'bg-sun-soft text-warn', smooth: 'bg-ok-soft text-ok', fast: 'bg-cta text-on-cta' } as const;
const RES_IDX: Record<Resolution, number> = { fhd: 0, qhd: 1, '4k': 2 };

export function GamesCard({ build, resolution }: { build: Build; resolution?: Resolution }) {
  const gpu = build.gpu?.[0];
  const r = gpu ? fpsFor(gpu.specs.gpuChip ?? gpu.name, gpu.specs.vramGb) : null;
  const want = resolution ? RES_IDX[resolution] : null;
  const [res, setRes] = useState<number | null>(null);
  if (!gpu) return null;
  if (!r)
    return (
      <section class="card p-5" aria-labelledby="fps-h">
        <p class="eyebrow flex items-center gap-1.5">
          <I n="gamepad-2" size={14} />
          Hry
        </p>
        <h3 id="fps-h" class="mt-1 text-[17px]">
          Pro tuto grafiku zatím nemáme ověřené měření
        </h3>
        <p class="mt-1 text-[13.5px] text-ink-2">
          FPS ukazujeme jen z nezávislých testů, nikdy je neodhadujeme. <a class="link" href="/metodika-fps/">Jak to děláme</a>
        </p>
      </section>
    );
  const active = res != null && r.resolutions.includes(res) ? res : want != null && r.resolutions.includes(want) ? want : r.resolutions[r.resolutions.length - 1]!;
  const sameCpu = (build.cpu?.[0]?.name ?? '').toLowerCase().includes(r.test.cpu.toLowerCase().replace(/^amd\s+/, ''));
  return (
    <section class="card p-5" aria-labelledby="fps-h">
      <p class="eyebrow flex items-center gap-1.5">
        <I n="gamepad-2" size={14} />
        Jak poběží hry
      </p>
      <h3 id="fps-h" class="mt-1 text-[19px] leading-tight">
        Naměřená FPS s kartou {r.gpu.chip} {r.gpu.vramGb} GB
      </h3>
      <div class="mt-3 flex flex-wrap items-center gap-1" role="tablist" aria-label="Rozlišení">
        {r.resolutions.map((i) => (
          <button type="button" role="tab" aria-selected={i === active} onClick={() => setRes(i)} class={`rounded-full px-3 py-1 text-[13px] font-bold ${i === active ? 'bg-ink text-bg' : 'bg-bg-3 text-ink-2'}`}>
            {RES[i]}
          </button>
        ))}
        {want != null && !r.resolutions.includes(want) && <span class="ml-1 text-[12px] text-muted">{RES[want]} test této karty neměřil</span>}
      </div>
      <ul class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 2xl:grid-cols-2">
        {r.games.map((g) => {
          const v = g.fps[active];
          return (
            <li class="relative overflow-hidden rounded-2xl border-2 border-frame bg-ink" title={g.note ? `${g.name}: ${g.note}` : g.name}>
              {g.img ? <img src={g.img} alt="" width={300} height={140} loading="lazy" class="aspect-[300/140] w-full object-cover opacity-90" /> : <div class="aspect-[300/140] w-full bg-[#26322b]" />}
              <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-1 bg-black/70 px-2 py-1.5">
                <span class="line-clamp-2 text-[11.5px] font-bold leading-tight text-white">
                  {g.name}
                  {g.note && ' *'}
                </span>
                {v == null ? (
                  <span class="shrink-0 rounded-md bg-white/85 px-1.5 text-[11px] font-bold text-[#17201b]">neměřeno</span>
                ) : (
                  <span class={`num shrink-0 rounded-md px-1.5 py-0.5 text-[13px] font-extrabold ${BAND_CLASS[band(v)]}`} title={BAND_LABEL[band(v)]}>
                    {Math.round(v)}
                    <span class="text-[10px] font-bold"> FPS</span>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p class="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-muted">
        {(['low', 'ok', 'smooth', 'fast'] as const).map((b) => (
          <span class="inline-flex items-center gap-1">
            <span class={`inline-block h-2.5 w-2.5 rounded-full ${BAND_CLASS[b].split(' ')[0]}`} />
            {BAND_LABEL[b]}
          </span>
        ))}
      </p>
      <p class="mt-3 border-t border-line pt-3 text-[12px] leading-relaxed text-muted">
        Průměrná FPS naměřená redakcí{' '}
        <a class="link" href={r.test.url} target="_blank" rel="noopener">
          {r.test.source}
        </a>{' '}
        ({r.test.date.split('-').reverse().join('/')}) s procesorem {r.test.cpu}. {r.test.settings}
        {r.games.some((g) => g.note) && ' * U označených her test použil starší FSR 3.1 nebo nižší textury.'} Obrázky her: Steam, © vydavatelé.
        {!sameCpu && ` Se slabším procesorem může být FPS nižší, hlavně v 1080p.`} <a class="link" href="/metodika-fps/">Jak FPS ukazujeme</a>
      </p>
    </section>
  );
}
