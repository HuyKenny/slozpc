import { byCat } from '@/lib/data';
import type { Product } from '@/types/catalog';
import { slugify } from './facets';

const comparisons = [
  ['7800X3D', '9800X3D'],
  ['9800X3D', '9950X3D'],
  ['9700X', '9800X3D'],
  ['9600X', '9700X'],
  ['7600', '7600X'],
  ['7500F', '7600'],
  ['5600', '5700X'],
  ['5700X', '5800X'],
  ['12400F', '14400F'],
  ['9600X', '7600X'],
  ['7800X3D', '9700X'],
] as const;
function findModel(model: string, items: Product[]) {
  const code = new RegExp('(?:^|[ -])' + model + '(?:$|[^A-Z0-9])', 'i');
  return items
    .filter(
      (p) =>
        p.offers.length &&
        p.specs.socket &&
        p.specs.cores &&
        code.test(p.name) &&
        (/00F$/.test(model) && model.startsWith('1') ? /core/i : /ryzen/i).test(p.name),
    )
    .sort((a, b) => a.offers[0]!.price - b.offers[0]!.price)[0];
}
function pairs() {
  const cpus = byCat('cpu');
  return comparisons.flatMap(([l, r]) => {
    const a = findModel(l, cpus),
      b = findModel(r, cpus);
    if (!a || !b || a.id === b.id) return [];
    const label = (p: Product, code: string) => p.name.match(/(?:Ryzen [3579]|Core i[3579])[- ]\d+[A-Z0-9]*/i)?.[0] ?? code;
    const name = label(a, l) + ' vs ' + label(b, r);
    const slug = slugify(name);
    return [{ name, a, b, slug, href: '/porovnani/' + slug + '/' }];
  });
}
let cache: ReturnType<typeof pairs> | undefined;
export const cpuPairs = () => (cache ??= pairs());
