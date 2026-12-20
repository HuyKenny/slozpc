import { useEffect, useState } from 'preact/hooks';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';
import { formatCzk } from '@/lib/pricing';
import { watchTotal } from './watches';

const api = '/api/komunita/';
const visitorKey = 'slozpc:community:v1';
const ownerKey = 'slozpc:published:';
type PublicBuild = { id: string; parts: string; created: number; count: number; rating: number | null };
type Catalog = Map<string, string>;
function token() {
  let value = localStorage.getItem(visitorKey);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(visitorKey, value);
  }
  return value;
}
async function send(action: string, fields: Record<string, string | number>) {
  const response = await fetch(api + action + '/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fields, token: token() }),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}
function message(e: unknown) {
  switch ((e as Error).message) {
    case '409':
      return 'Stejná sestava už v přehledu je.';
    case '422':
      return 'Některá komponenta už není v nabídce.';
    case '429':
      return 'Příliš mnoho změn. Zkus to za minutu.';
    case '403':
      return 'Tuto sestavu nelze z tohoto prohlížeče hodnotit.';
    default:
      return 'Změnu se nepodařilo uložit. Zkus to za chvíli znovu a ověř, že máš zapnuté úložiště prohlížeče.';
  }
}

export function Publish({ items }: { items: ShareItem[] }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);
  const [indexable, setIndexable] = useState(false);
  const parts = encodeBuild(items);
  useEffect(() => {
    setMsg('');
    setPublished(false);
    setIndexable(false);
  }, [parts]);
  async function publish() {
    setBusy(true);
    try {
      const { id } = await send('publish', { parts, ...(indexable ? { indexable: 1 } : {}) });
      localStorage.setItem(ownerKey + id, '1');
      setPublished(true);
      setMsg('Sestava je teď veřejná. Odebrat ji můžeš v přehledu komunity.');
    } catch (e) {
      setMsg(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section class="card grid gap-2 p-4 no-print">
      <h3 class="text-[17px]">Sestavy komunity</h3>
      <p class="text-[14px]">
        Chceš získat hodnocení? Zveřejníme jen seznam dílů s množstvím a časem přidání, bez názvu a jména. Zveřejnění můžeš z tohoto
        prohlížeče zrušit.
      </p>
      {!published && (
        <label class="flex items-start gap-2 text-sm">
          <input type="checkbox" class="mt-1" checked={indexable} disabled={busy} onChange={(e) => setIndexable(e.currentTarget.checked)} />
          <span>
            Povoluji samostatnou stránku sestavy ve vyhledávačích. Vybrat ji lze po kontrole dílů a nejméně třech hlasech s průměrem alespoň
            4 z 5. Stránka může být dostupná až 30 dní od zveřejnění.
          </span>
        </label>
      )}
      {!published && (
        <button class="btn" type="button" disabled={busy} onClick={() => void publish()}>
          {busy ? 'Zveřejňuji…' : 'Zveřejnit sestavu'}
        </button>
      )}
      {msg && (
        <p role="status" class="text-[14px]">
          {msg}
        </p>
      )}
      <a class="link text-[14px]" href="/komunita/">
        Poslední sestavy a hodnocení
      </a>
    </section>
  );
}

export function RemovePage({ id }: { id: string }) {
  const [owner, setOwner] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    try {
      setOwner(!!localStorage.getItem(ownerKey + id));
    } catch {
      /* storage blocked */
    }
  }, [id]);
  if (!owner) return null;
  return (
    <div class="mt-4">
      <button
        class="btn"
        type="button"
        onClick={async () => {
          if (!confirm('Odebrat veřejnou sestavu i její stránku?')) return;
          try {
            await send('remove', { id });
            localStorage.removeItem(ownerKey + id);
            location.replace('/komunita/');
          } catch (e) {
            setMsg(message(e));
          }
        }}
      >
        Odebrat veřejnou sestavu
      </button>
      <p role="status">{msg}</p>
    </div>
  );
}

export default function Community({ preview = false }: { preview?: boolean }) {
  const [builds, setBuilds] = useState<PublicBuild[]>();
  const [catalog, setCatalog] = useState<Catalog>(new Map());
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setError(false);
        const r = await fetch(api);
        if (!r.ok) throw new Error();
        const list: PublicBuild[] = await r.json();
        if (!Array.isArray(list)) throw new Error();
        if (list.length) {
          const resp = await fetch('/data/search.json', { cache: 'no-cache' });
          if (!resp.ok) throw new Error();
          const products: [string, string, string, string, number][] = await resp.json();
          if (!active) return;
          setCatalog(new Map(products.map((x) => [x[0], x[1]])));
          setPrices(Object.fromEntries(products.map((x) => [x[0], x[4]])));
        }
        if (active) setBuilds(preview ? list.slice(0, 3) : list);
      } catch {
        if (active) setError(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [refresh, preview]);
  async function change(id: string, stars?: number) {
    setBusy(true);
    try {
      await send(stars ? 'vote' : 'remove', stars ? { id, stars } : { id });
      if (stars) localStorage.setItem('slozpc:vote:' + id, String(stars));
      else localStorage.removeItem(ownerKey + id);
      setMsg(stars ? 'Hodnocení uloženo. Dalším hlasem ho můžeš změnit.' : 'Sestava byla odebrána.');
      setRefresh((v) => v + 1);
    } catch (e) {
      setMsg(message(e));
    } finally {
      setBusy(false);
    }
  }
  if (preview && (error || !builds?.length)) return null;
  if (error)
    return (
      <p role="status">
        Sestavy se nepodařilo načíst.{' '}
        <button class="link" onClick={() => setRefresh((v) => v + 1)}>
          Zkusit znovu
        </button>
      </p>
    );
  if (!builds) return <p role="status">Načítám sestavy…</p>;
  if (!builds.length)
    return (
      <div class="card grid justify-items-start gap-3 p-6">
        <h2 class="text-[22px]">Zatím tu žádná sestava není</h2>
        <p>V souhrnu hotové sestavy vyber „Zveřejnit sestavu“.</p>
        <a class="btn btn-primary" href="/konfigurator/">
          Sestavit první PC
        </a>
      </div>
    );
  return (
    <section class={preview ? 'mt-8' : ''}>
      {preview && <h2 class="mb-4 text-[24px]">Poslední sestavy komunity</h2>}
      {msg && (
        <p class="mb-3 rounded-xl bg-accent-soft p-3" role="status">
          {msg}
        </p>
      )}
      <ul class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {builds.map((b) => {
          const parts = decodeBuild(b.parts);
          const name = (slot: string) => catalog.get(parts.find((i) => i.slot === slot)?.id ?? '');
          const price = watchTotal(parts, prices);
          let own = false;
          let vote = 0;
          try {
            own = !!localStorage.getItem(ownerKey + b.id);
            vote = Number(localStorage.getItem('slozpc:vote:' + b.id));
          } catch {
            /* read-only */
          }
          return (
            <li key={b.id} class="card flex min-w-0 flex-col gap-3 p-5">
              <div class="flex flex-wrap justify-between gap-2 text-[13px] text-muted">
                <time dateTime={new Date(b.created * 1000).toISOString()}>
                  {new Date(b.created * 1000).toLocaleString('cs-CZ', { dateStyle: 'short', timeStyle: 'short' })}
                </time>
                <span>{parts.length} položek</span>
              </div>
              <h3 class="break-words text-[18px]">{name('cpu') ?? 'Procesor mimo nabídku'}</h3>
              <p class="break-words text-[14px] text-ink-2">
                {name('gpu') ?? (parts.some((x) => x.slot === 'gpu') ? 'Grafika mimo nabídku' : 'Bez samostatné grafiky')}
              </p>
              <p class="num mt-auto text-[22px] font-bold">{price == null ? 'Cena není úplná' : formatCzk(price)}</p>
              <p class="text-[14px]">
                {b.count ? `★ ${b.rating?.toLocaleString('cs-CZ')} z 5 · počet hlasů ${b.count}` : 'Zatím bez hodnocení'}
              </p>
              <a class="btn btn-primary" href={'/konfigurator/?b=' + b.parts}>
                Zobrazit a upravit
              </a>
              {own ? (
                <button class="link" disabled={busy} onClick={() => void change(b.id)}>
                  Zrušit zveřejnění
                </button>
              ) : (
                <div role="group" aria-label="Ohodnotit sestavu">
                  <p class="text-[13px] font-semibold">{vote ? 'Tvoje hodnocení ' + vote + ' z 5' : 'Jak hodnotíš sestavu?'}</p>
                  <div class="mt-1 grid grid-cols-5 gap-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        type="button"
                        aria-label={v + ' z 5'}
                        aria-pressed={vote === v}
                        disabled={busy}
                        class={`min-h-11 rounded-xl text-xl hover:bg-sun-soft ${vote >= v ? 'bg-sun text-[#14181f]' : 'bg-bg-2'}`}
                        onClick={() => void change(b.id, v)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {preview && (
        <a class="link mt-3 inline-block" href="/komunita/">
          Všechny veřejné sestavy
        </a>
      )}
    </section>
  );
}
