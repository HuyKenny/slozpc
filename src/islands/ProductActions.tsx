// "Přidat do sestavy" + "Porovnat" on a product page.
import { useEffect, useState } from 'preact/hooks';
import { CAT, SLOT, type CategoryKey } from '@/lib/catalog/categories';
import { $store, initStore, addToCurrent, currentBuild } from './buildStore';
import { addCompare, MAX_COMPARE } from './compareStore';
import { candidateStatus } from '@/lib/compatibility';
import { useStore } from '@nanostores/preact';
import { deriveBuild, useRows } from './build/useBuild';
import { toPart } from './data';
import { I, StatusChip } from './ui';

export default function ProductActions({ id, cat }: { id: string; cat: CategoryKey }) {
  const [msg, setMsg] = useState('');
  const slot = CAT[cat].slot;
  const localStore = useStore($store);
  const [ready, setReady] = useState(false);
  const store = ready ? localStore : null;
  useEffect(() => {
    initStore();
    setReady(true);
  }, []);
  const current = store?.builds[store.current];
  const items = current?.items ?? [];
  const previous = items.find((it) => it.slot === slot && (it.id === id || !SLOT[slot].multi));
  const others = items.filter((it) => it !== previous);
  const rows = useRows(items.length ? [...new Set([cat, ...items.flatMap((it) => SLOT[it.slot].cats)])] : []);
  const { build, lines } = deriveBuild(others, rows);
  const row = rows?.get(id)?.row;
  const already = previous?.id === id;
  const waiting = !store || (!!items.length && !rows);
  const check =
    row && lines.length === others.length
      ? candidateStatus(build, slot, toPart(row, cat, already ? previous.qty : 1), SLOT[slot].multi)
      : null;
  const conflict = check?.status === 'INCOMPATIBLE';
  const add = () => {
    if (waiting || already || conflict) return;
    addToCurrent({ slot, id, qty: 1 }, SLOT[slot].multi);
    setMsg(`Přidáno do sestavy „${currentBuild().name}“.`);
  };
  const cmp = () => {
    const c = addCompare(cat, id);
    setMsg(`V porovnání: ${c.ids.length} z ${MAX_COMPARE}.`);
  };
  return (
    <div>
      <div class="mb-3 rounded-xl bg-bg-2 p-3 text-[14px]" aria-live="polite">
        {waiting ? (
          'Kontroluji sestavu…'
        ) : !items.length ? (
          'Přidej první díl. Další komponenty s ním automaticky porovnáme.'
        ) : (
          <>
            <p class="mb-1 font-bold">{current?.name}</p>
            {check && (check.checked || check.reasons.length) ? (
              <>
                <StatusChip status={check.status} label={check.status === 'COMPATIBLE' ? 'Bez zjištěného konfliktu' : undefined} />
                {check.reasons.map((r) => (
                  <p class="mt-1">
                    {r.message} {r.advice}
                  </p>
                ))}
                {check.status === 'COMPATIBLE' && <p class="mt-1">Počet kontrol podle dostupných parametrů: {check.checked}.</p>}
              </>
            ) : (
              <p>{check ? 'Pro tuto kombinaci zatím nemáme dost dílů ke kontrole.' : 'Některé údaje chybí. Kompatibilitu nelze ověřit.'}</p>
            )}
            {previous && !already && <p class="mt-1">Nahradíš díl {rows?.get(previous.id)?.row.n ?? SLOT[slot].name}.</p>}
            <a class="link mt-1 inline-block" href="/konfigurator/#krok-souhrn">
              Zobrazit sestavu
            </a>
          </>
        )}
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary" disabled={waiting || already || conflict} onClick={add}>
          <I n="plus" size={16} />
          {already ? 'V sestavě' : conflict ? 'Díl nepasuje' : previous ? 'Nahradit v sestavě' : 'Přidat do sestavy'}
        </button>
        <button type="button" class="btn" onClick={cmp}>
          <I n="scale" size={16} />
          Porovnat
        </button>
      </div>
      <p class="mt-2 min-h-[20px] text-[13px] text-ink-2" role="status" aria-live="polite">
        {msg && (
          <>
            {msg}{' '}
            <a class="link" href={msg.startsWith('V porovnání') ? `/porovnani/` : '/konfigurator/#krok-souhrn'}>
              {msg.startsWith('V porovnání') ? 'Otevřít porovnání' : 'Otevřít konfigurátor'}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
