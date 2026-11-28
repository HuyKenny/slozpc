// Side-by-side comparison of up to 4 products of one category. Differences are highlighted; no automatic "winner".
import { useEffect, useState } from 'preact/hooks';
import { CAT } from '@/lib/catalog/categories';
import { NA, specRows } from '@/lib/catalog/specLabels';
import { imgAt } from '@/lib/catalog/images';
import { formatCzk } from '@/lib/pricing';
import { merchantName } from '@/lib/merchants';
import type { CatalogRow } from '@/types/catalog';
import { readCompare, writeCompare, type CompareList } from './compareStore';
import { loadCategory } from './data';
import { I, Img } from './ui';

export default function CompareView() {
  const [list, setList] = useState<CompareList>({ cat: null, ids: [] });
  const [rows, setRows] = useState<CatalogRow[] | null>(null);
  useEffect(() => {
    const c = readCompare();
    setList(c);
    if (c.cat) loadCategory(c.cat).then((all) => setRows(c.ids.map((id) => all.find((r) => r.id === id)).filter((r): r is CatalogRow => !!r)));
    else setRows([]);
  }, []);
  const remove = (id: string) => {
    const next = { ...list, ids: list.ids.filter((x) => x !== id) };
    writeCompare(next);
    setList(next);
    setRows((rows ?? []).filter((r) => r.id !== id));
  };
  if (!rows) return <p class="text-muted">Načítám…</p>;
  if (!list.cat || !rows.length)
    return (
      <div class="card p-8 text-center">
        <p class="text-[15px]">Porovnání je zatím prázdné.</p>
        <p class="mt-1 text-[14px] text-muted">U produktu v katalogu klikněte na „Porovnat“. Porovnat lze až 4 produkty ze stejné kategorie.</p>
        <a class="btn mt-4" href="/komponenty/">
          Procházet komponenty
        </a>
      </div>
    );
  const cat = list.cat;
  const specs = rows.map((r) => specRows(cat, r.sp));
  const labels = specs[0]?.map(([l]) => l) ?? [];
  return (
    <div class="overflow-x-auto">
      <table class="tbl min-w-[640px] table-fixed">
        <caption class="sr-only">Porovnání: {CAT[cat].name}</caption>
        <thead>
          <tr>
            <th class="w-[180px]">
              <span class="sr-only">Parametr</span>
            </th>
            {rows.map((r) => (
              <th scope="col" class="align-top !text-[13px] !font-normal !text-ink !whitespace-normal">
                <div class="flex flex-col gap-2">
                  <Img src={imgAt(r.img, 200)} alt="" size={96} />
                  <a class="font-medium hover:underline" href={`/komponenty/${CAT[cat].slug}/${r.slug}/`}>
                    {r.n}
                  </a>
                  <button type="button" class="btn btn-sm btn-ghost self-start !px-1 text-muted" onClick={() => remove(r.id)}>
                    <I n="x" size={14} />
                    Odebrat
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Nejnižší cena</th>
            {rows.map((r) => (
              <td class="num font-semibold">{formatCzk(r.p)}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Obchody</th>
            {rows.map((r) => (
              <td class="text-[13px]">{r.o.map((o) => `${merchantName(o[0])} ${formatCzk(o[1])}`).join(', ') || '–'}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">Dostupnost</th>
            {rows.map((r) => (
              <td class="text-[13px]">{r.d == null ? 'neuvedeno' : r.d === 0 ? 'skladem' : `do ${r.d} dnů`}</td>
            ))}
          </tr>
          {labels.map((l, i) => {
            const vals = specs.map((s) => s[i]![1]);
            const differ = new Set(vals.filter((v) => v !== NA)).size > 1;
            return (
              <tr>
                <th scope="row">{l}</th>
                {vals.map((v) => (
                  <td class={`text-[13px] ${v === NA ? 'text-muted' : differ ? 'bg-accent-soft font-medium' : ''}`}>{v}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p class="mt-3 text-[12px] text-muted">Zvýrazněné řádky se mezi produkty liší. Vítěze neurčujeme — záleží na tom, k čemu počítač potřebujete.</p>
    </div>
  );
}
