// Electricity cost: watts × hours × price. The visitor enters their own tariff — we do not assume one.
import { useState } from 'preact/hooks';

const parse = (v: string) => {
  const n = Number(v.replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const kc = (n: number) => `${n.toLocaleString('cs-CZ', { maximumFractionDigits: n < 100 ? 1 : 0 })} Kč`;

export default function EnergyCalculator() {
  const [w, setW] = useState('300');
  const [h, setH] = useState('4');
  const [idleW, setIdleW] = useState('');
  const [idleH, setIdleH] = useState('');
  const [price, setPrice] = useState('');
  const kwhDay = (parse(w) * parse(h) + parse(idleW) * parse(idleH)) / 1000;
  const p = parse(price);
  return (
    <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
      <form class="card grid gap-3 p-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label class="grid gap-1 text-[14px]">
          Příkon při zátěži (W)
          <input class="field" inputMode="decimal" value={w} onInput={(e) => setW((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Hodin zátěže denně
          <input class="field" inputMode="decimal" value={h} onInput={(e) => setH((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Příkon v klidu (W, nepovinné)
          <input class="field" inputMode="decimal" value={idleW} onInput={(e) => setIdleW((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px]">
          Hodin v klidu denně
          <input class="field" inputMode="decimal" value={idleH} onInput={(e) => setIdleH((e.target as HTMLInputElement).value)} />
        </label>
        <label class="grid gap-1 text-[14px] sm:col-span-2">
          Cena elektřiny včetně distribuce (Kč za kWh)
          <input class="field" inputMode="decimal" placeholder="Najdete ji ve vyúčtování od dodavatele" value={price} onInput={(e) => setPrice((e.target as HTMLInputElement).value)} />
        </label>
      </form>
      <div class="card p-4" aria-live="polite">
        <p class="eyebrow">Spotřeba</p>
        <p class="num mt-1 text-[22px] font-semibold">{kwhDay.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} kWh/den</p>
        <p class="num text-[14px] text-muted">{(kwhDay * 365).toLocaleString('cs-CZ', { maximumFractionDigits: 0 })} kWh/rok</p>
        <p class="eyebrow mt-4">Náklady</p>
        {p > 0 ? (
          <dl class="mt-1 grid grid-cols-[1fr_auto] gap-1 text-[14px]">
            <dt class="text-muted">Měsíčně</dt>
            <dd class="num text-right font-semibold">{kc((kwhDay * 365 * p) / 12)}</dd>
            <dt class="text-muted">Ročně</dt>
            <dd class="num text-right font-semibold">{kc(kwhDay * 365 * p)}</dd>
          </dl>
        ) : (
          <p class="mt-1 text-[13px] text-muted">Zadejte cenu elektřiny ze svého vyúčtování.</p>
        )}
      </div>
    </div>
  );
}
