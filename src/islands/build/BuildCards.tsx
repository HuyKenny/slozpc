// Summary cards shared by the guide summary and the free configurator.
import type { BuildReport } from '@/lib/compatibility';
import { useState } from 'preact/hooks';
import { formatCzk, optimize, type Line } from '@/lib/pricing';
import { merchantName, MERCHANT } from '@/lib/merchants';
import type { Offer } from '@/types/catalog';
import { I, ShopLogo, StatusChip } from '../ui';
import { allowedOffers, onlyAvoided, pickShop, toggleAvoid, usePrefs } from '../shopPrefs';

const dispatchText = (d: number | null) => (d == null ? 'dodání neuvedeno' : d === 0 ? 'skladem' : `do ${d} dnů`);

/** Chosen shop of one part in the build summary + a list to switch to another shop. */
export function PartShop({ id, name, qty, offers }: { id: string; name: string; qty: number; offers: Offer[] }) {
  const prefs = usePrefs();
  const [open, setOpen] = useState(false);
  const allowed = allowedOffers(id, offers, prefs);
  const chosen = allowed.reduce<Offer | undefined>((b, o) => (!b || o.price < b.price ? o : b), undefined);
  // Cheapest offer per shop, cheapest shop first.
  const shops = [...offers].sort((a, b) => a.price - b.price).filter((o, i, a) => a.findIndex((x) => x.shop === o.shop) === i);
  if (!chosen) return <p class="price shrink-0 text-right text-[18px] sm:w-[200px]">–</p>;
  const picked = prefs.pick[id];
  // Fragment: the price column sits at the right of the part row (flex-wrap), the shop list wraps below the whole row.
  return (
    <>
      <div class="flex basis-full flex-wrap items-center justify-end gap-x-3 gap-y-1 text-right sm:block sm:w-[200px] sm:shrink-0 sm:basis-auto">
      <p class="price mr-auto text-[18px] sm:mr-0">{formatCzk(chosen.price * qty)}</p>
      <a
        class="inline-flex items-center gap-2 no-underline sm:mt-2"
        href={chosen.url}
        rel="sponsored nofollow noopener"
        target="_blank"
        title={`Do obchodu ${merchantName(chosen.shop)}`}
      >
        <ShopLogo id={chosen.shop} size="sm" />
        <span class="btn btn-primary btn-sm">
          Koupit
          <I n="external-link" size={13} />
        </span>
      </a>
      {onlyAvoided(offers, prefs) && <p class="basis-full text-[12px] text-warn sm:mt-1">Jinde tento díl nemáme.</p>}
      {shops.length > 1 && (
        <button
          type="button"
          class="text-right text-[12.5px] sm:mt-1 sm:block sm:w-full font-semibold text-accent-ink underline-offset-2 hover:underline"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Zavřít' : `Jiný obchod (${shops.length - 1})`}
        </button>
      )}
      </div>
      {open && (
        <ul class="grid basis-full gap-1.5 border-t border-line pt-3 sm:grid-cols-2" aria-label={`Obchody pro ${name}`}>
          {shops.map((o) => {
            const cur = o.shop === chosen.shop;
            const avoided = prefs.avoid.includes(o.shop);
            return (
              <li>
                <button
                  type="button"
                  class={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left ${cur ? 'border-accent bg-accent-soft' : 'border-line bg-white hover:border-ink'}`}
                  aria-pressed={cur}
                  onClick={() => pickShop(id, cur && picked ? null : o.shop)}
                >
                  <ShopLogo id={o.shop} size="sm" />
                  <span class="min-w-0 flex-1 text-[12px] leading-tight text-muted">
                    {dispatchText(o.dispatchDays)}
                    {avoided && <span class="block text-warn">vynecháváte</span>}
                  </span>
                  <span class="num text-[14px] font-bold">{formatCzk(o.price * qty)}</span>
                  {cur && <I n="check" size={14} class="text-accent-ink" />}
                </button>
              </li>
            );
          })}
          {picked && (
            <li>
              <button type="button" class="text-[12px] text-muted underline" onClick={() => pickShop(id, null)}>
                Zpět na nejlevnější
              </button>
            </li>
          )}
        </ul>
      )}
    </>
  );
}

/** "Do not buy from" toggles for every shop present in the build. */
export function AvoidShops({ lines }: { lines: Line[] }) {
  const prefs = usePrefs();
  const shops = [...new Set(lines.flatMap((l) => l.offers.map((o) => o.shop)).concat(prefs.avoid))].filter((s) => MERCHANT[s]).sort();
  if (shops.length < 2) return null;
  return (
    <div class="mt-3 border-t border-line pt-3">
      <p class="text-[13px] font-semibold">Nechci nakupovat u:</p>
      <div class="mt-1.5 flex flex-wrap gap-1.5">
        {shops.map((s) => {
          const on = prefs.avoid.includes(s);
          return (
            <button
              type="button"
              class={`chip ${on ? 'line-through opacity-70' : ''}`}
              aria-pressed={on}
              onClick={() => toggleAvoid(s)}
              title={on ? `Znovu povolit ${merchantName(s)}` : `Vynechat ${merchantName(s)}`}
            >
              {on ? <I n="x" size={12} /> : null}
              {merchantName(s)}
            </button>
          );
        })}
      </div>
      {prefs.avoid.length > 0 && (
        <p class="mt-1.5 text-[12px] text-muted">Díly z vynechaných obchodů nahradíme nabídkou z jiného obchodu, pokud ji máme.</p>
      )}
    </div>
  );
}

/** lines = price lines with the visitor's shop choices applied; all = the same lines with every offer (for the avoid toggles). */
export function PlansCard({ lines, all }: { lines: Line[]; all?: Line[] }) {
  if (lines.length < 2) return null;
  const plans = optimize(lines,10);
  return (
    <div class="card p-5">
      <h3 class="text-[17px]">Kde nakoupit</h3>
      <dl class="mt-2 grid gap-2 text-[14px]">
        {(
          [
            ['Každý díl nejlevněji', plans.cheapestParts],
            ['Nejméně zásilek', plans.fewestShipments],
          ] as const
        ).map(([l, a]) =>
          a ? (
            <div class="flex justify-between gap-2">
              <dt>
                {l}
                <span class="block text-[12.5px] text-muted">{a.shops.map(merchantName).join(' + ')}</span>
              </dt>
              <dd class="num text-right font-bold">{formatCzk(a.total ?? a.items)}<small class="block font-normal">{a.total == null ? 'bez dopravy' : 'včetně dopravy'}</small></dd>
            </div>
          ) : null,
        )}
      </dl>
      <p class="mt-2 text-[12px] text-muted">
        Konečnou cenu ověř v košíku.
      </p>
      <AvoidShops lines={all ?? lines} />
    </div>
  );
}

export function IssuesList({ report }: { report: BuildReport }) {
  const nonOk = report.results.filter((r) => r.status !== 'COMPATIBLE');
  if (!nonOk.length) return null;
  return (
    <ul class="grid gap-2">
      {nonOk.map((r) => (
        <li class="flex flex-wrap items-start gap-2 text-[14px]">
          <StatusChip status={r.status} />
          <span>
            <strong>{r.title}:</strong> {r.message} {r.advice}
          </span>
        </li>
      ))}
    </ul>
  );
}
