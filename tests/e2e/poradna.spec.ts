import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

const guides = readdirSync('src/content/poradna')
  .filter((name) => name.endsWith('.md'))
  .map((name) => '/poradna/' + name.slice(0, -3) + '/')
  .sort();

test('topic index exposes every guide once without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/poradna/');
  await expect(page.locator('#guide-filter')).toBeHidden();
  const links = await page.locator('[data-guides] li a').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(links.sort()).toEqual(guides);
  await page.close();
});

test('article filter handles Czech accents, hides empty topics and resets', async ({ page }) => {
  await page.goto('/poradna/');
  const search = page.getByRole('searchbox', { name: 'Hledat v poradně' });
  const cards = page.locator('[data-guides] li:visible');
  await search.fill('  KLONOVANI  disku ');
  await expect(cards).toHaveCount(1);
  await expect(cards.locator('a')).toHaveAttribute('href', '/poradna/klonovani-disku-na-ssd/');
  await expect(page.locator('[data-topic]:visible')).toHaveCount(1);
  await search.fill('xyz012345');
  await expect(cards).toHaveCount(0);
  await expect(page.locator('#guide-filter [role=status]')).toContainText('Žádný článek');
  await page.getByRole('button', { name: 'Vymazat', exact: true }).click();
  await expect(search).toBeFocused();
  await expect(cards).toHaveCount(guides.length);
  await search.fill('klonování');
  await cards.locator('a').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Klonování disku');
  await expect(page.getByRole('link', { name: 'SSD a pevné disky' })).toHaveAttribute('href', '/poradna/#disky-desky');
});

test('guide calculations use Czech decimal inputs and validate units', async ({ page }) => {
  const result = page.locator('[data-calculator] output');
  await page.goto('/poradna/jak-vybrat-monitor/');
  await expect(result).toContainText('59,77 × 33,62 cm');
  await page.getByLabel('Šířka (px)').fill('1920,5');
  await expect(result).toContainText('celé číslo');
  await page.goto('/poradna/pc-na-strih-videa/');
  await expect(result).toContainText('270 GB');
  await page.getByLabel('Hodin na kameru').fill('0,5');
  await expect(result).toContainText('67,5 GB');
  await page.goto('/poradna/zivotnost-ssd/');
  await expect(result).toContainText('18,25 TB');
  await page.getByLabel('Druhý odečet (TB)').fill('17');
  await expect(result).toContainText('Druhý odečet');
  await page.getByLabel('Počet dnů').fill('0');
  await expect(result).toContainText('kladné celé číslo');
});
