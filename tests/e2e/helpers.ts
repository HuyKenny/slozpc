import { expect, type Page } from '@playwright/test';

/** Walks the guide from the current step to the summary, taking the first offered compatible part in every step. */
export async function pickAllSteps(page: Page) {
  const summary = page.getByRole('heading', { name: 'Tvoje sestava' });
  for (let i = 0; i < 14 && !(await summary.isVisible()); i++) {
    const pick = page.getByRole('button', { name: 'Vybrat', exact: true }).first();
    if (await pick.count()) await pick.click();
    await page.getByRole('button', { name: /Další krok|Souhrn/ }).last().click();
  }
  await expect(summary).toBeVisible();
}
