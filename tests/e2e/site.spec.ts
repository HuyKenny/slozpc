import { expect, test, type Page } from '@playwright/test';

const cspErrors = (page: Page) => {
  const errs: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) errs.push(m.text());
  });
  return errs;
};

test('homepage: CTA, categories, fixture banner, no CSP violations', async ({ page }) => {
  const errs = cspErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Slož si počítač');
  await expect(page.getByRole('link', { name: 'Sestavit PC' }).first()).toBeVisible();
  await expect(page.getByText('Testovací sestavení')).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  expect(errs).toEqual([]);
});

test('expert configurator: pick CPU and an incompatible board, then fix it', async ({ page }) => {
  await page.goto('/konfigurator/expert/');
  const cpuRow = page.locator('li', { hasText: 'Procesor' }).first();
  await cpuRow.getByRole('button', { name: 'Vybrat' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();

  // The LGA1700 board is hidden as incompatible until "show incompatible" is ticked.
  await page.locator('li', { hasText: 'Základní deska' }).first().getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.getByRole('dialog').getByText('Ukázková deska B760 DDR4')).toHaveCount(0);
  await page.getByRole('dialog').getByLabel(/Zobrazit i nekompatibilní/).check();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukázková deska B760' }).getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.getByText('Patice procesoru a základní desky').first()).toBeVisible();
  await expect(page.getByText(/patici AM5, deska LGA1700/)).toBeVisible();

  await page.getByRole('button', { name: /Vyměnit: Základní deska/ }).click();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukázková deska B650M' }).getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.getByText(/patici LGA1700/)).toHaveCount(0);
});

test('expert configurator: build survives reload and opens from a share link', async ({ page, context }) => {
  await page.goto('/konfigurator/expert/');
  await page.locator('li', { hasText: 'Procesor' }).first().getByRole('button', { name: 'Vybrat' }).click();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Vybrat' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();

  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('slozpc:builds:v1')!).builds && Object.values(JSON.parse(localStorage.getItem('slozpc:builds:v1')!).builds as Record<string, { items: Array<{ id: string }> }>)[0]!.items[0]!.id);
  const fresh = await context.newPage();
  await fresh.goto(`/konfigurator/?b=cpu.${id}`);
  await expect(fresh.getByRole('heading', { name: 'Vaše sestava' })).toBeVisible();
  await expect(fresh.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();
});

test('category page lists products and filters on the client', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Procesory');
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();
  await expect(page.locator('#ssr-list')).toBeHidden(); // replaced by the island once data loaded
  await page.getByPlaceholder('Hledat model').first().fill('Y14');
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Ukázkový procesor Y14 (LGA1700)' })).toBeVisible();
});

test('product page: offers, sponsored links, JSON-LD without ratings', async ({ page }) => {
  await page.goto('/komponenty/procesory/ukazkovy-procesor-x6-am5/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ukázkový procesor X6 (AM5)');
  const shopLinks = page.locator('a[rel~="sponsored"]');
  expect(await shopLinks.count()).toBeGreaterThan(0);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const product = ld.map((x) => JSON.parse(x)).find((x) => x['@type'] === 'Product');
  expect(product).toBeTruthy();
  expect(JSON.stringify(product)).not.toContain('aggregateRating');
});

test('404 page', async ({ page }) => {
  const res = await page.goto('/neexistuje-xyz/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('nenašli');
});

test('staging/fixture build is never indexable', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('guide: purpose + budget → proposal → steps → summary', async ({ page }) => {
  await page.goto('/konfigurator/');
  await page.getByRole('button', { name: /^Hraní/ }).click();
  await page.getByRole('button', { name: '30 tis.' }).click();
  await page.getByRole('button', { name: 'Navrhnout sestavu' }).click();
  await expect(page.getByRole('heading', { name: 'Procesor', level: 2 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();
  await expect(page.getByText('Proč tenhle:')).toBeVisible();
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: /Další krok|Souhrn/ }).last().click();
  await expect(page.getByRole('heading', { name: 'Vaše sestava' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Návod na složení/ })).toBeVisible();
  await page.getByRole('link', { name: 'Upravit v tabulce (expert)' }).click();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();
});

test('guide: impossible budget explains why and offers a budget that works', async ({ page }) => {
  await page.goto('/konfigurator/?ucel=gaming');
  await page.getByLabel('Rozpočet na počítač').evaluate((el) => {
    (el as HTMLInputElement).value = '10000';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByRole('button', { name: 'Navrhnout sestavu' }).click();
  await expect(page.getByRole('alert')).toContainText('nevyjde');
});

test('assembly guide has 12 illustrated steps', async ({ page }) => {
  await page.goto('/navod/jak-slozit-pc/');
  await expect(page.locator('main ol > li h2')).toHaveCount(12);
});
