import { useEffect, useMemo, useState } from 'preact/hooks';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import { SLOT } from '@/lib/catalog/categories';
import { checkBuild } from '@/lib/compatibility';
import { merchantName } from '@/lib/merchants';
import { formatCzk, optimize, type Assignment } from '@/lib/pricing';
import { currentBuild } from '../buildStore';
import { usePrefs, applyPrefs, onlyAvoided } from '../shopPrefs';
import { ShopLogo, I } from '../ui';
import { deriveBuild, useRows } from './useBuild';
import { IssuesList, AvoidShops } from './BuildCards';
import { PriceWatch } from './PriceWatch';
import { Publish } from './Community';

export default function Shopping() {
  const [items, setItems] = useState<ShareItem[] | null>(null);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    const b = new URLSearchParams(location.search).get('b');
    const parts = b == null ? currentBuild().items : decodeBuild(b);
    if (b != null && b !== encodeBuild(parts)) setInvalid(true);
    setItems(parts);
  }, []);
  if (!items) return <p role="status">Načítám seznam…</p>;
  if (invalid || !items.length)
    return (
      <p>
        {invalid ? 'Odkaz na nákupní seznam je neúplný.' : 'V sestavě ještě nejsou žádné díly.'}{' '}
        <a class="link" href="/konfigurator/">
          Otevřít konfigurátor
        </a>
      </p>
    );
  return <Plan items={items} />;
}

function Plan({ items }: { items: ShareItem[] }) {
  const cats = [...new Set(items.flatMap((i) => SLOT[i.slot].cats))];
  const rows = useRows(cats);
  const prefs = usePrefs();
  const [choice, setChoice] = useState('cheap');
  const [checked, setChecked] = useState<string[]>([]);
  const { build, lines: all } = useMemo(() => deriveBuild(items, rows), [items, rows]);
  const lines = useMemo(() => applyPrefs(all, prefs), [all, prefs]);
  const plans = useMemo(() => optimize(lines, 10), [lines]);
  if (!rows) return <p role="status">Načítám obchody a ceny…</p>;
  const report = checkBuild(build);
  const missing = items.filter((i) => !lines.some((l) => l.id === i.id && l.offers.length));
  const options: [string, string, Assignment | null][] = [
    ['cheap', 'Nejlevnější díly', plans.cheapestParts],
    ['few', 'Nejméně obchodů', plans.fewestShipments],
    ['two', 'Až dva obchody', plans.compromise],
    ['delivery', 'Se známou dopravou', plans.cheapestWithShipping],
  ];
  const unique = options.filter(
    (x, i) => x[2] && !options.slice(0, i).some((y) => y[2] && JSON.stringify(x[2]?.pick) === JSON.stringify(y[2].pick)),
  );
  const selected = unique.find((x) => x[0] === choice) ?? unique[0]!;
  const plan = selected[2]!;
  const valid =
    !missing.length &&
    !report.missing.length &&
    !report.counts.INCOMPATIBLE &&
    !report.counts.UNKNOWN &&
    !!(build.ssd || build.hdd) &&
    !!(build.cooler || build.cpu?.[0]?.specs.coolerIncluded);
  return (
    <div class="grid min-w-0 gap-5">
      <div class="flex flex-wrap items-center justify-between gap-3 no-print">
        <a class="link" href={'/konfigurator/?b=' + encodeBuild(items)}>
          Upravit sestavu
        </a>
        <button class="btn btn-sm" type="button" onClick={() => window.print()}>
          <I n="printer" size={16} />
          Vytisknout seznam
        </button>
      </div>
      {!valid && (
        <div role="alert" class="card grid gap-2 bg-warn-soft p-4">
          <strong>Před nákupem zkontroluj sestavu</strong>
          {missing.length > 0 && (
            <p>
              Bez nabídky nebo mimo katalog: {missing.map((x) => SLOT[x.slot].name).join(', ')}. Zobrazený součet je jen za dostupné díly.
            </p>
          )}
          {report.missing.length > 0 && <p>Chybí {report.missing.join(', ')}.</p>}
          {!build.ssd && !build.hdd && <p>V sestavě není disk.</p>}
          <IssuesList report={report} />
        </div>
      )}
      {valid && report.counts.WARNING > 0 && <IssuesList report={report} />}
      <div class="card min-w-0 p-4 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="eyebrow">{missing.length ? 'Dostupné díly' : 'Cena dílů'}</p>
            <p class="num text-[30px] font-extrabold">{formatCzk(plan.items)}</p>
          </div>
          <p class="text-right text-[15px]">
            Počet obchodů <strong>{plan.shops.length}</strong>
            <br />
            {plan.shipping == null ? (
              'Doprava není zahrnuta'
            ) : (
              <>
                Doprava {formatCzk(plan.shipping)} · celkem <strong>{formatCzk(plan.total)}</strong>
              </>
            )}
          </p>
        </div>
        {unique.length > 1 && (
          <div class="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label="Způsob nákupu">
            {unique.map(([key, label, plan]) => (
              <button
                type="button"
                aria-pressed={key === selected[0]}
                class={`rounded-xl border-2 p-3 text-left ${key === selected[0] ? 'border-frame bg-accent-soft' : 'border-line'}`}
                onClick={() => setChoice(key)}
              >
                <span class="block font-bold">{label}</span>
                {formatCzk(plan!.items)} za díly · počet obchodů {plan!.shops.length}
              </button>
            ))}
          </div>
        )}
        <AvoidShops lines={all} />
        <p class="mt-3 text-[13px] text-muted">
          Ceny se mohou změnit. Konečnou cenu včetně dopravy ověř v košíku. Z nákupu přes odkaz můžeme získat provizi.
        </p>
      </div>
      {plan.shops.map((shop) => {
        const list = lines.filter((l) => plan.pick[l.id]?.shop === shop);
        const subtotal = list.reduce((s, l) => s + plan.pick[l.id]!.price * l.qty, 0);
        const shipping = list.map((l) => plan.pick[l.id]!.shipping);
        const fee = shipping.some((n) => n == null) ? null : Math.max(...(shipping as number[]));
        return (
          <section class="card min-w-0 p-4 sm:p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 class="flex flex-wrap items-center gap-3 text-[20px]">
                <ShopLogo id={shop} size="sm" />
                {merchantName(shop)}
              </h2>
              <div class="text-right">
                <strong class="num text-[22px]">{formatCzk(subtotal)}</strong>
                <p class="text-[13px] text-muted">{fee == null ? 'Doprava neuvedena' : 'Doprava ' + formatCzk(fee)}</p>
              </div>
            </div>
            <ul class="divide-y divide-line">
              {list.map((l) => {
                const o = plan.pick[l.id]!;
                const key = shop + '/' + l.id;
                return (
                  <li class="flex min-w-0 flex-wrap items-center gap-3 py-4">
                    <label class="flex min-w-0 flex-[1_1_280px] items-center gap-3">
                      <input
                        type="checkbox"
                        class="h-5 w-5 shrink-0"
                        checked={checked.includes(key)}
                        onChange={() => setChecked(checked.includes(key) ? checked.filter((k) => k !== key) : [...checked, key])}
                      />
                      <span class="min-w-0 break-words">
                        <span class={checked.includes(key) ? 'line-through' : 'font-semibold'}>
                          {l.qty} × {l.name}
                        </span>
                        <span class="block text-[13px] text-muted">
                          {formatCzk(o.price)} za kus ·{' '}
                          {o.dispatchDays == null
                            ? 'dodání neuvedeno'
                            : o.dispatchDays === 0
                              ? 'skladem'
                              : 'dodání do ' + o.dispatchDays + ' dnů'}
                        </span>
                        {onlyAvoided(l.offers, prefs) && <span class="text-warn">Tento díl jinde nemáme.</span>}
                      </span>
                    </label>
                    <strong class="num ml-auto">{formatCzk(o.price * l.qty)}</strong>
                    <a
                      class="btn btn-primary btn-sm no-print"
                      href={o.url}
                      rel="sponsored nofollow noopener"
                      target="_blank"
                      aria-label={'Koupit ' + l.name + ' v obchodě ' + merchantName(shop)}
                    >
                      Do obchodu
                      <I n="external-link" size={14} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <PriceWatch items={items} all={all} />
      {valid && <Publish items={items} />}
    </div>
  );
}
