import { useStore } from '@nanostores/preact';
import { useEffect, useState } from 'preact/hooks';
import { buildPrice, formatCzk, type Line } from '@/lib/pricing';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import { $prices, $watches, $priceError, readWatches, refreshPrices, saveWatches, watchTotal } from './watches';

export function PriceWatch({ items, all }: { items: ShareItem[]; all: Line[] }) {
  const watches = useStore($watches);
  const [msg, setMsg] = useState('');
  const [target, setTarget] = useState('');
  useEffect(readWatches, []);
  const price = buildPrice(all);
  const key = encodeBuild(items);
  if (!items.length || price.priced !== items.length) return null;
  const watching = watches.find((w) => w.key === key);
  const max = Math.ceil(price.total / 100) - 1;
  return (
    <section class="card grid gap-2 p-4 no-print">
      <h3 class="text-[17px]">Hlídání ceny sestavy</h3>
      <p class="text-[14px]">
        Nejnižší ceny napříč obchody bez dopravy dnes dávají <strong>{formatCzk(price.total)}</strong>. Upozornění uvidíš při další návštěvě
        webu v tomto prohlížeči.
      </p>
      {watching ? (
        <p class="font-bold text-ok">Hlídáš pokles na {formatCzk(watching.target)} nebo méně.</p>
      ) : (
        <form
          class="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            readWatches();
            const value = target ? Number(target) * 100 : max * 100;
            if (!Number.isSafeInteger(value) || value <= 0 || value >= price.total) return;
            const ok = saveWatches([
              { key, initial: price.total, target: value, created: Date.now() },
              ...$watches.get().filter((w) => w.key !== key),
            ]);
            setMsg(ok ? 'Hlídání je zapnuté.' : 'Uložení selhalo. Zkontroluj úložiště nebo limit 30 sestav.');
            if (ok) void refreshPrices();
          }}
        >
          <label class="grid gap-1 text-[14px] font-semibold">
            Cílová cena v Kč
            <input
              class="field w-full"
              type="number"
              min="1"
              max={max}
              value={target}
              onInput={(e) => setTarget(e.currentTarget.value)}
              placeholder="Jakékoli zlevnění v Kč"
            />
          </label>
          <button class="btn" type="submit">
            Hlídat zlevnění
          </button>
        </form>
      )}
      <span role="status" class="text-[13px]">
        {msg}
      </span>
      <a class="link text-[14px]" href="/hlidani/">
        Moje hlídané sestavy ({watches.length})
      </a>
    </section>
  );
}

export function WatchBanner() {
  const watches = useStore($watches);
  const prices = useStore($prices);
  useEffect(() => {
    const sync = () => {
      readWatches();
      void refreshPrices();
    };
    sync();
    const timer = setInterval(() => {
      if (!document.hidden) void refreshPrices();
    }, 3600000);
    addEventListener('storage', sync);
    return () => {
      clearInterval(timer);
      removeEventListener('storage', sync);
    };
  }, []);
  const hits = prices && watches.filter((w) => (watchTotal(decodeBuild(w.key), prices) ?? Infinity) <= w.target);
  if (!hits?.length) return null;
  return (
    <div class="bg-sun-soft py-3 no-print" role="status">
      <div class="wrap flex flex-wrap items-center justify-between gap-2">
        <strong>Hlídaná sestava zlevnila. Počet splněných cílů: {hits.length}</strong>
        <a class="link" href="/hlidani/">
          Zobrazit úsporu
        </a>
      </div>
    </div>
  );
}

export default function WatchList() {
  const watches = useStore($watches);
  const prices = useStore($prices);
  const error = useStore($priceError);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    readWatches();
    void refreshPrices();
  }, []);
  return (
    <div class="grid gap-4">
      <p>
        Kontrolujeme nejnižší ceny vybraných dílů bez dopravy při návštěvě webu v tomto prohlížeči. Změny v konfigurátoru uložený seznam
        dílů nezmění.
      </p>
      {!watches.length && (
        <p>
          Zatím nic nehlídáš.{' '}
          <a class="link" href="/konfigurator/">
            Sestavit PC
          </a>
        </p>
      )}
      <span role="status">{msg}</span>
      {watches.map((w, i) => {
        const items = decodeBuild(w.key);
        const now = prices && watchTotal(items, prices);
        return (
          <section class="card grid gap-2 p-5">
            <h2 class="text-[19px]">
              Sestava za {formatCzk(w.initial)} z {new Date(w.created).toLocaleDateString('cs-CZ')} · {items.length} položek
            </h2>
            <p>Cílová cena {formatCzk(w.target)}</p>
            <p class="font-bold">
              {error ? (
                'Ceny se nepodařilo načíst.'
              ) : !prices ? (
                'Kontroluji ceny…'
              ) : now == null ? (
                'Některý díl chybí v nabídce.'
              ) : (
                <>
                  Nyní {formatCzk(now)} {now < w.initial && <span class="text-ok"> · úspora {formatCzk(w.initial - now)}</span>}{' '}
                  {now <= w.target && ' · Cíl splněn'}
                </>
              )}
            </p>
            <div class="flex flex-wrap gap-3">
              <a class="btn btn-primary" href={'/nakup/?b=' + w.key}>
                Zobrazit díly a obchody
              </a>
              <button
                type="button"
                class="link"
                onClick={() =>
                  setMsg(saveWatches(watches.filter((_, idx) => idx !== i)) ? 'Hlídání bylo zrušeno.' : 'Zrušení se nezdařilo.')
                }
              >
                Zrušit hlídání
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
