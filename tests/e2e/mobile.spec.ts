import { expect, test } from '@playwright/test';
import { pickAllSteps } from './helpers';

for (const path of ['/', '/poradna/', '/poradna/klonovani-disku-na-ssd/', '/poradna/jak-vybrat-monitor/', '/herni-pc/144-fps/', '/herni-pc/kingdom-come-deliverance-2/', '/kompatibilita/ram-a-deska/', '/sestavy/herni-pc-do-25000/', '/nakup/', '/hlidani/', '/komunita/', '/konfigurator/', '/konfigurator/expert/', '/konfigurator/volny/', '/metodika-fps/', '/komponenty/procesory/', '/sestavy/', '/navod/jak-slozit-pc/', '/metodika-kompatibility/']) {
  test(`no horizontal scroll at 320 px: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('mobile menu opens and links work', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Menu').click();
  await page.locator('[data-menu]').getByRole('link', { name: 'Komponenty', exact: true }).click();
  await expect(page).toHaveURL(/\/komponenty\/$/);
});

test('mobile filter dialog shows the result count', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await page.getByRole('button', { name: /^Filtry/ }).click();
  const dlg = page.getByRole('dialog', { name: 'Filtry' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('button', { name: /Zobrazit \d+ produkt/ })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('mobile result and shopping groups fit a 320px screen',async({page})=>{
  await page.goto('/konfigurator/');
  await page.getByRole('button',{name:'25 tis.'}).click();
  await page.getByRole('button',{name:'Začít skládat'}).click();
  await pickAllSteps(page);
  const link=page.getByRole('link',{name:'Nákup podle obchodů'});
  await expect(link).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await link.click();
  await expect(page.getByRole('button',{name:'Hlídat zlevnění'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('wide guide tables scroll independently of the page', async ({ page }) => {
  await page.goto('/poradna/je-ryzen-5-5600-stale-dobra-volba/');
  const region = page.getByRole('region', { name: 'Tabulka v článku' });
  await expect(region.getByRole('table')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await region.focus();
  await region.press('ArrowRight');
  await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
});
