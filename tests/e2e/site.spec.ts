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
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sestav si PC a porovnej ceny dílů');
  await expect(page.getByRole('link', { name: 'Sestavit PC' }).first()).toBeVisible();
  await expect(page.getByText('Testovací sestavení')).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  expect(errs).toEqual([]);
});

test('expert configurator: pick CPU and an incompatible board, then fix it', async ({ page }) => {
  await page.goto('/konfigurator/expert/');
  const cpuRow = page.locator('main li', { hasText: 'Procesor' }).first();
  await cpuRow.getByRole('button', { name: 'Vybrat' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();

  // The LGA1700 board is hidden as incompatible until "show incompatible" is ticked.
  await page.locator('main li', { hasText: 'Základní deska' }).first().getByRole('button', { name: 'Vybrat' }).click();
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
  await page.locator('main li', { hasText: 'Procesor' }).first().getByRole('button', { name: 'Vybrat' }).click();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Vybrat' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();

  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('slozpc:builds:v1')!).builds && Object.values(JSON.parse(localStorage.getItem('slozpc:builds:v1')!).builds as Record<string, { items: Array<{ id: string }> }>)[0]!.items[0]!.id);
  const fresh = await context.newPage();
  await fresh.goto(`/konfigurator/?b=cpu.${id}`);
  await expect(fresh.getByRole('heading', { name: 'Tvoje sestava' })).toBeVisible();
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

test('shop links go through /go/ and the redirect page rebuilds the network link', async ({ page, baseURL }) => {
  await page.goto('/komponenty/procesory/ukazkovy-procesor-x6-am5/');
  const href = (await page.locator('a[rel~="sponsored"]').first().getAttribute('href'))!;
  expect(href).toMatch(/^\/go\/[a-z0-9-]+\/\?[ug]=/);
  // never load the shop: abort every external request and record where the page wanted to go
  let target = '';
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => {
    target ||= route.request().url();
    return route.abort();
  });
  await page.goto(href).catch(() => {});
  await expect.poll(() => target).toMatch(/^https:\/\/(ehub\.cz|tracking\.affiliateport\.eu|www\.[a-z]+\.(com|net))\//);
  // no open redirect
  target = '';
  await page.goto('/go/smarty/?g=' + encodeURIComponent('https://evil.example/')).catch(() => {});
  await page.waitForTimeout(300);
  expect(target).toBe('');
  expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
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

test('guide: purpose and budget open a complete proposal, editing steps remain optional', async ({ page }) => {
  await page.goto('/konfigurator/');
  await page.getByRole('button', { name: /^Hraní/ }).click();
  await page.getByRole('button', { name: '30 tis.' }).click();
  await page.getByLabel('Rozlišení monitoru').selectOption('fhd');
  await page.getByRole('button', { name: 'Navrhnout sestavu' }).click();
  await expect(page.getByRole('heading', { name: 'Tvoje sestava' })).toBeVisible();
  await page.getByRole('button', {name:'Projít po dílech'}).click();
  await expect(page.getByRole('heading', { name: 'Procesor', level: 2 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor X6 (AM5)' })).toBeVisible();
  await expect(page.getByText('Proč tenhle:')).toBeVisible();
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: /Další krok|Souhrn/ }).last().click();
  await expect(page.getByRole('heading', { name: 'Tvoje sestava' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /Návod na složení/ })).toBeVisible();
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

test('guide summary: measured FPS with source, build-vs-buy card, "Poskládat znovu"', async ({ page }) => {
  await page.goto('/konfigurator/?ucel=gaming');
  await page.getByRole('button', { name: '30 tis.' }).click();
  await page.getByLabel('Rozlišení monitoru').selectOption('fhd');
  await page.getByRole('button', { name: 'Navrhnout sestavu' }).click();
  await expect(page.getByRole('heading', { name: 'Tvoje sestava' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Naměřená FPS s kartou/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ComputerBase' })).toHaveAttribute('href', /computerbase\.de/);
  await expect(page.getByText('Složit, nebo koupit hotový?')).toBeVisible();
  await expect(page.locator('a[href*="test-pc"]').first()).toHaveAttribute('rel', /sponsored/);

  await page.getByRole('button', { name: 'Poskládat znovu' }).first().click();
  await page.getByRole('button', { name: /Začít úplně od nuly/ }).click();
  await expect(page.getByRole('button', { name: 'Navrhnout sestavu' })).toBeVisible();
});

test('free configurator: pick a CPU, boards filtered by socket, running summary', async ({ page }) => {
  await page.goto('/konfigurator/volny/');
  await expect(page.getByRole('heading', { name: 'Procesor', level: 2 })).toBeVisible();
  await page.getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Vybrat' }).click();
  // Auto-advance to the next empty slot; the LGA1700 board is hidden for an AM5 processor.
  await expect(page.getByRole('heading', { name: 'Základní deska', level: 2 })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukázková deska B650M' }).first()).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukázková deska B760 DDR4' })).toHaveCount(0);
  await page.getByRole('listitem').filter({ hasText: 'Ukázková deska B650M' }).getByRole('button', { name: 'Vybrat' }).click();
  await expect(page.locator('#souhrn')).toContainText('Ještě chybí');
  // Start over and undo.
  await page.getByRole('button', { name: 'Poskládat znovu' }).click();
  await expect(page.locator('#souhrn')).toContainText('Zatím prázdná');
  await page.getByRole('button', { name: 'Vrátit' }).click();
  await expect(page.getByRole('navigation', { name: 'Komponenty sestavy' })).toContainText('Ukázkový procesor X6');
});

test('FPS methodology page lists sources', async ({ page }) => {
  await page.goto('/metodika-fps/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FPS');
  await expect(page.locator('a[href*="computerbase.de"]').first()).toBeVisible();
});

test('category filters: multi-select, chips, hash survives reload', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  const aside = page.getByRole('complementary', { name: 'Filtry' });
  await aside.getByRole('checkbox', { name: /^AM5/ }).check();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor Y14 (LGA1700)' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Zrušit filtr Patice: AM5' })).toBeVisible();
  expect(page.url()).toContain('f.socket=AM5');
  await page.reload();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor Y14 (LGA1700)' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Zrušit filtr Patice: AM5' }).click();
  await expect(page.getByRole('link', { name: 'Ukázkový procesor Y14 (LGA1700)' })).toBeVisible();
});

test('category: "only compatible with my build" after adding a processor', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await page.getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' }).getByRole('button', { name: 'Do sestavy' }).click();
  await page.goto('/komponenty/zakladni-desky/');
  const aside = page.getByRole('complementary', { name: 'Filtry' });
  await aside.getByLabel('Jen kompatibilní s mou sestavou').check();
  await expect(page.getByRole('link', { name: /Ukázková deska B760/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Ukázková deska B650M/ }).first()).toBeVisible();
});

test('configurator picker: "Další filtry" with parameter facets', async ({ page }) => {
  await page.goto('/konfigurator/volny/');
  await page.getByRole('button', { name: /Další filtry/ }).click();
  await expect(page.locator('summary', { hasText: /^Patice/ }).first()).toBeVisible();
  await page.getByRole('checkbox', { name: /^LGA1700/ }).first().check();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukázkový procesor X6' })).toHaveCount(0);
});

test('homepage to measured game result, shopping list and a real local price drop',async({page})=>{
  await page.goto('/');
  const home = page.locator('#navrh');
  await home.getByLabel('Rozlišení monitoru').selectOption('fhd');
  await home.getByRole('combobox',{name:'Hra',exact:true}).selectOption('cyberpunk-2077');
  await home.getByLabel('Cílové FPS').selectOption('60');
  await home.getByRole('button',{name:'Navrhnout sestavu'}).click();
  await expect(home.getByText(/cíl splněn v testu/)).toBeVisible();
  await expect(home.getByText(/Cyberpunk 2077.*108,3 FPS/).first()).toBeVisible();
  await home.getByRole('link',{name:'Nákup podle obchodů'}).click();
  await expect(page).toHaveURL(/\/nakup\/\?b=/);
  await expect(page.locator('main a[rel~="sponsored"]')).toHaveCount(8);
  await page.getByRole('button',{name:'Hlídat zlevnění'}).click();
  await expect(page.getByText(/Hlídáš pokles/)).toBeVisible();
  await page.route('**/data/prices.json',async route=>{
    const data=await (await route.fetch()).json();
    for(const id of Object.keys(data)) data[id]-=100;
    await route.fulfill({json:data});
  });
  await page.goto('/hlidani/');
  await expect(page.getByText(/Hlídaná sestava zlevnila/)).toBeVisible();
  await expect(page.getByText(/Cíl splněn/)).toBeVisible();
  await page.getByRole('button',{name:'Zrušit hlídání'}).click();
  await expect(page.getByText(/Zatím nic nehlídáš/)).toBeVisible();
});

test('product detail detects incompatible motherboard before adding it',async({page})=>{
  await page.goto('/komponenty/procesory/ukazkovy-procesor-x6-am5/');
  await page.getByRole('button',{name:'Přidat do sestavy'}).click();
  await page.goto('/komponenty/zakladni-desky/');
  await page.goto('/komponenty/zakladni-desky/ukazkova-deska-b760-ddr4-lga1700/');
  await expect(page.getByText('Nekompatibilní',{exact:true}).first()).toBeVisible();
  await expect(page.getByRole('button',{name:'Díl nepasuje'})).toBeDisabled();
});

test('a recommended gaming build matches a fresh proposal with the same defaults',async({page})=>{
  await page.goto('/sestavy/herni-pc-do-25000/');
  const url = await page.getByRole('link',{name:'Nákup podle obchodů'}).getAttribute('href');
  await page.goto('/konfigurator/');
  await page.getByRole('button',{name:'25 tis.'}).click();
  await page.getByRole('button',{name:'Navrhnout sestavu'}).click();
  const result = await page.getByRole('link',{name:'Nákup podle obchodů'}).getAttribute('href');
  expect(new URL(result!,page.url()).searchParams.get('b')).toBe(new URL(url!,page.url()).searchParams.get('b'));
});

test('private by default, publish explicitly and retract in the same browser',async({page})=>{
  const id='00000000-0000-4000-8000-000000000001';
  let parts='';
  await page.route('**/api/komunita/**',async route=>{
    const request = route.request();
    if(request.method()==='GET') return route.fulfill({json:parts?[{id,parts,count:0,rating:null,created:Math.floor(Date.now()/1000)}]:[]});
    const body = request.postDataJSON();
    if(request.url().endsWith('/publish/')){
      expect(Object.keys(body).sort()).toEqual(['parts','token']);
      parts=body.parts;
    } else if(request.url().endsWith('/remove/'))parts='';
    else throw new Error('unexpected write');
    return route.fulfill({json:{id}});
  });
  await page.goto('/konfigurator/');
  await page.getByRole('button',{name:'25 tis.'}).click();
  await page.getByRole('button',{name:'Navrhnout sestavu'}).click();
  const publish=page.getByRole('button',{name:'Zveřejnit sestavu'});
  await expect(publish).toBeVisible();
  expect(parts).toBe('');
  await publish.click();
  await expect(page.getByText(/Sestava je teď veřejná/)).toBeVisible();
  await page.getByRole('link',{name:'Poslední sestavy a hodnocení'}).click();
  await expect(page.getByText('Zatím bez hodnocení')).toBeVisible();
  await page.getByRole('button',{name:'Zrušit zveřejnění'}).click();
  await expect(page.getByText(/Zatím tu žádná sestava není/)).toBeVisible();
});

test('FPS landing page opens the configurator with the measured game, target and resolution', async ({page})=>{
  await page.goto('/herni-pc/60-fps/');
  const link=page.locator('main a[href*="hra=cyberpunk-2077"][href*="rozliseni=fhd"]').first();
  await link.click();
  await expect(page.getByLabel('Rozlišení monitoru')).toHaveValue('fhd');
  await expect(page.getByRole('combobox',{name:'Hra',exact:true})).toHaveValue('cyberpunk-2077');
  await expect(page.getByLabel('Cílové FPS')).toHaveValue('60');
});

test('static game guide and compatibility examples work without JS',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false});
  await page.goto('/herni-pc/cyberpunk-2077/');
  await expect(page.locator('main h1')).toContainText('Cyberpunk 2077');
  await expect(page.locator('#fhd table')).toContainText('108,3');
  await expect(page.locator('#fhd a[href^="/nakup/?b="]')).toBeVisible();
  await page.goto('/kompatibilita/procesor-a-deska/');
  await expect(page.locator('main a[href^="/konfigurator/?b="]').first()).toBeVisible();
  await page.close();
});
