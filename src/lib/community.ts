import { existsSync, readFileSync } from 'node:fs';
import { CAT } from '@/lib/catalog/categories';
import { checkBuild, type Build } from '@/lib/compatibility';
import { productById } from '@/lib/data';
import { presetResults } from '@/lib/recommendation/fromCatalog';
import { decodeBuild, encodeBuild, type ShareItem } from '@/lib/validation/share';

const unique = (items: ShareItem[]) => {
  const qty = new Map<string, number>();
  for (const item of items) {
    const p = productById(item.id);
    if (p && CAT[p.cat].core) qty.set(p.id, (qty.get(p.id) ?? 0) + item.qty);
  }
  return [...qty]
    .map(([id, q]) => id + '.' + q)
    .sort()
    .join('~');
};

export function curated(rows: unknown[], now = Date.now() / 1000) {
  const known = new Set(
    presetResults()
      .filter((x) => x.result.ok)
      .map((x) => unique(x.result.picks.map((p) => ({ slot: p.slot, id: p.cand.id, qty: 1 })))),
  );
  const output = [];
  const ids = new Set<string>();
  const titles = new Set<string>();
  for (const raw of rows.slice(0, 24)) {
    if (!raw || typeof raw !== 'object') continue;
    const { id, created, rating, count, parts } = raw as Record<string, unknown>;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id) || ids.has(id))
      continue;
    if (
      typeof created !== 'number' ||
      created < now - 2592000 ||
      created > now + 60 ||
      typeof count !== 'number' ||
      !Number.isInteger(count) ||
      count < 3 ||
      typeof rating !== 'number' ||
      rating < 4 ||
      rating > 5 ||
      typeof parts !== 'string'
    )
      continue;
    const items = decodeBuild(parts);
    if (encodeBuild(items) !== parts || !items.some((x) => x.slot === 'ssd' || x.slot === 'hdd')) continue;
    const lines = items.flatMap((item) => {
      const p = productById(item.id);
      return p && p.offers.length && CAT[p.cat].slot === item.slot
        ? [{ p, qty: item.qty, slot: item.slot, price: p.offers[0]!.price * item.qty }]
        : [];
    });
    if (lines.length !== items.length) continue;
    const key = unique(items);
    if (known.has(key)) continue;
    const build: Build = {};
    for (const { p, qty, slot } of lines) (build[slot] ??= []).push({ cat: p.cat, name: p.name, id: p.id, specs: p.specs, qty });
    const report = checkBuild(build);
    if (report.status !== 'COMPATIBLE' || report.missing.length || !report.results.length) continue;
    const cpu = build.cpu![0]!.name;
    const gpu = build.gpu?.[0]?.specs.gpuChip ?? build.gpu?.[0]?.name ?? 'integrovaná grafika';
    const name = cpu + ' + ' + gpu;
    const total = lines.reduce((n, l) => n + l.price, 0);
    const title = titles.has(name) ? name + ' · ' + id.slice(0, 8) : name;
    known.add(key);
    ids.add(id);
    titles.add(name);
    output.push({
      id,
      title,
      created,
      count,
      rating: rating.toLocaleString('cs-CZ', { maximumFractionDigits: 1 }),
      parts,
      lines,
      total,
      href: '/komunita/sestavy/' + id + '/',
      checks: report.results,
      picks: lines.map(({ p, slot }) => ({ slot, cand: { id: p.id } })),
    });
  }
  return output;
}
let cache: ReturnType<typeof curated> | undefined;
export function publicBuilds() {
  if (cache) return cache;
  const file = 'src/data/gen/community.json';
  const data = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  return (cache = curated(Array.isArray(data) ? data : []));
}
