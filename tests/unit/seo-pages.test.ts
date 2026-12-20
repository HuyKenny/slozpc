import { test, expect } from 'vitest';
import { pageCount, pageHref, pageItems } from '../../src/lib/catalog/pagination';
import { completeDays } from '../../src/lib/pricing/history';
import { productTitles, productDescription } from '../../src/lib/catalog/productSeo';
import { gamePages, fpsGoals } from '../../src/lib/games/guides';
import { byGoal, tables } from '../../src/lib/games/selections';
import { pairSlug, PAIRS } from '../../src/lib/games/pairs';
import type { Product } from '../../src/types/catalog';

test('category and facet pagination gives every product a single position and reuses the first URL', () => {
  const base = '/komponenty/procesory/socket-am5/';
  const products = Array.from({ length: 53 }, (_, i) => i);
  expect(pageHref(base, 1)).toBe(base);
  expect(pageHref(base, 2)).toBe(base + 'strana/2/');
  expect(pageCount(24)).toBe(1);
  expect(pageCount(products.length)).toBe(3);
  expect([1, 2, 3].flatMap((n) => pageItems(products, n))).toEqual(products);
});
test('a missing daily offer never creates a false price drop', () => {
  expect(
    completeDays([
      [
        ['2026-01-01', 100],
        ['2026-01-02', 110],
      ],
      [
        ['2026-01-02', 130],
        ['2026-01-03', 120],
      ],
    ]),
  ).toEqual([['2026-01-02', 240]]);
  expect(completeDays([[['2026-02-01', 300]], []])).toEqual([]);
});
test('keep CPU model, prices, real parameters and disambiguate variants', () => {
  const a = {
    id: 'abcdef',
    cat: 'cpu',
    name: 'AMD Ryzen 7 9800X3D',
    specs: { socket: 'AM5', cores: 8 },
    offers: [{ shop: 'one', price: 1289000 }],
    params: [],
    eans: [],
  } as unknown as Product;
  const map = productTitles([a, { ...a, id: 'test01' }, { ...a, id: 'test02' }]);
  expect(new Set(map.values()).size).toBe(3);
  expect(map.get(a.id)).toContain('9800X3D');
  expect(productDescription(a)).toContain('AM5');
  expect(productDescription(a)).not.toContain('undefined');
  expect(productDescription(a).length).toBeLessThanOrEqual(160);
});
test('game and goal tables have cited, directly measured results from the matching test', () => {
  expect(gamePages.length).toBeGreaterThanOrEqual(12);
  for (const game of gamePages) {
    expect(game.source).toMatch(/^https:\/\/store.steampowered.com\/app\/\d+\/$/);
    for (const table of tables(game.slug)) {
      expect(table.rows.length).toBeGreaterThan(0);
      expect(table.rows.every((r) => r.gpu.test === table.test.id && !r.gpu.notes?.[game.slug])).toBe(true);
    }
  }
  for (const goal of fpsGoals) {
    const rows = byGoal(goal);
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.every((x) => x.card.value >= goal)).toBe(true);
  }
  expect(new Set(PAIRS.map(pairSlug)).size).toBe(PAIRS.length);
});
