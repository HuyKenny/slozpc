// Component search over a compact static index (/data/search.json), loaded on first focus.
import { useId, useRef, useState } from 'preact/hooks';
import { CAT, isCategoryKey } from '@/lib/catalog/categories';
import { formatCzk } from '@/lib/pricing';
import { I } from './ui';

type Entry = [id: string, name: string, cat: string, slug: string, price: number | null];
let index: Promise<Entry[]> | null = null;
const load = () =>
  (index ??= fetch('/data/search.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      index = null;
      return [];
    }));
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export default function SearchBox({ big = false, placeholder }: { big?: boolean; placeholder?: string }) {
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Entry[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const listId = `search-list-${useId()}`;
  const run = async (v: string) => {
    setQ(v);
    const words = fold(v).split(/\s+/).filter(Boolean);
    if (!words.length) return setHits([]);
    const all: Entry[] = await load();
    setHits(all.filter((e) => words.every((w) => fold(e[1]).includes(w))).slice(0, 8));
    setActive(-1);
    setOpen(true);
  };
  const go = (e: Entry) => {
    if (isCategoryKey(e[2])) location.href = `/komponenty/${CAT[e[2]].slug}/${e[3]}/`;
  };
  return (
    <div ref={box} class="relative" onFocusOut={(e) => !box.current?.contains(e.relatedTarget as Node) && setOpen(false)}>
      <label class="relative block">
        <span class="sr-only">Hledat komponentu</span>
        {!big && (
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <I n="search" size={16} />
          </span>
        )}
        <input
          type="search"
          class={big ? 'field h-12 min-h-12 !rounded-full !border-frame pl-5 pr-16 text-[15.5px]' : 'field h-10 min-h-10 !rounded-full pl-9 text-[14px]'}
          placeholder={placeholder ?? (big ? 'Hledat komponentu, např. RTX 5070, Ryzen 7 9800X3D…' : 'Hledat komponentu…')}
          value={q}
          onFocus={() => void load()}
          onInput={(e) => void run((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => {
            const hit = hits[Math.max(active, 0)];
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive(Math.min(active + 1, hits.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive(Math.max(active - 1, 0));
            } else if (e.key === 'Enter' && hit) {
              e.preventDefault();
              go(hit);
            } else if (e.key === 'Escape') setOpen(false);
          }}
          role="combobox"
          aria-expanded={open && hits.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autocomplete="off"
        />
        {big && (
          <button
            type="button"
            class="absolute right-1.5 top-1/2 grid h-9 w-12 -translate-y-1/2 place-items-center rounded-full border-2 border-frame bg-sun text-[#14181f] transition-transform hover:-rotate-6"
            aria-label="Hledat"
            onClick={() => (hits[0] ? go(hits[0]) : void run(q))}
          >
            <I n="search" size={18} />
          </button>
        )}
      </label>
      {open && q && (
        <ul id={listId} role="listbox" class="card absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[60vh] overflow-auto p-1.5">
          {hits.map((e, i) => (
            <li role="option" aria-selected={i === active}>
              <a href={isCategoryKey(e[2]) ? `/komponenty/${CAT[e[2]].slug}/${e[3]}/` : '#'} class={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-[13px] no-underline hover:bg-bg-3 ${i === active ? 'bg-bg-3' : ''}`}>
                <span class="min-w-0">
                  <span class={`line-clamp-1 text-ink ${big ? 'text-[14px] font-semibold' : ''}`}>{e[1]}</span>
                  <span class="text-[11px] text-muted">{isCategoryKey(e[2]) ? CAT[e[2]].one : ''}</span>
                </span>
                <span class="num shrink-0 text-ink-2">{formatCzk(e[4])}</span>
              </a>
            </li>
          ))}
          {!hits.length && <li class="px-3 py-2 text-[13px] text-muted">Nic nenalezeno.</li>}
        </ul>
      )}
    </div>
  );
}
