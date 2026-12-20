import { measuredGames, resolutions, targets } from '@/lib/recommendation/targets';
import type { Resolution } from '@/lib/recommendation';

export interface Goal {
  res: Resolution;
  setRes: (r: Resolution) => void;
  game: string;
  setGame: (value: string) => void;
  fps: number;
  setFps: (value: number) => void;
}

export function GameFields(p: Goal) {
  const games = measuredGames(p.res);
  return (
    <div class="min-w-0">
      <div class="grid gap-3 sm:grid-cols-[1fr_1.5fr_1fr]">
        <label class="grid min-w-0 gap-1 text-[14px] font-bold">
          Rozlišení monitoru
          <select class="field w-full min-w-0" value={p.res} onChange={(e) => p.setRes(e.currentTarget.value as Resolution)}>
            {Object.entries(resolutions).map(([v, l]) => (
              <option value={v}>{l}</option>
            ))}
          </select>
        </label>
        <label class="grid min-w-0 gap-1 text-[14px] font-bold">
          Hra
          <select class="field w-full min-w-0" value={p.game} onChange={(e) => p.setGame(e.currentTarget.value)}>
            <option value="">Bez konkrétní hry</option>
            {games.map((g) => (
              <option value={g.slug}>{g.name}</option>
            ))}
            {p.game && !games.some((g) => g.slug === p.game) && <option value={p.game}>Chybí měření v tomto rozlišení</option>}
          </select>
        </label>
        <label class="grid min-w-0 gap-1 text-[14px] font-bold">
          Cílové FPS
          <select class="field w-full min-w-0" value={p.fps} onChange={(e) => p.setFps(Number(e.currentTarget.value))}>
            <option value="0">Bez minima</option>
            {targets.map((v) => (
              <option value={v}>Alespoň {v} FPS</option>
            ))}
          </select>
        </label>
      </div>
      <p class="mt-2 text-[13px] text-muted">
        {p.game ? 'Počítáme s měřením grafiky ve vybrané hře.' : 'Bez výběru hry platí cíl pro průměr z her ve stejném testu.'} FPS závisí
        také na procesoru a nastavení.{' '}
        <a class="link" href="/metodika-fps/">
          Jak číst výsledky
        </a>
      </p>
    </div>
  );
}
