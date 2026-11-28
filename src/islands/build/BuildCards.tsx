// Summary cards shared by the guide summary and the free configurator.
import type { BuildReport } from '@/lib/compatibility';
import { formatCzk, optimize, type Line } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import { StatusChip } from '../ui';

export function PlansCard({ lines }: { lines: Line[] }) {
  if (lines.length < 2) return null;
  const plans = optimize(lines);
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
              <dd class="num font-bold">{formatCzk(a.total ?? a.items)}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <p class="mt-2 text-[12px] text-muted">{plans.shippingKnown ? 'Včetně dopravy uvedené obchody.' : 'Bez dopravy, pokud ji obchod neuvádí.'}</p>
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
