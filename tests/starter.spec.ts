import { expect, test } from '@playwright/test';

test('single page, keyboard skip link and old URLs redirect', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('Projects | Starter');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  for (const previousPage of ['/projects', '/design-system/', '/missing/deep-link']) {
    await page.goto(previousPage);
    await expect(page).toHaveURL(new URL('/', page.url()).href);
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
    await expect(page).toHaveTitle('Projects | Starter');
  }
});

test('stock Material follows OS light/dark and high contrast; fonts are local', async ({
  page,
}) => {
  const externalRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname !== '127.0.0.1') externalRequests.push(request.url());
  });
  await page.emulateMedia({ colorScheme: 'light', contrast: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const body = page.locator('body');
  await expect(body).toHaveCSS('font-family', /Roboto Variable/);
  expect(
    await page.evaluate(() =>
      [...document.fonts].some(
        (font) => font.family.includes('Roboto Variable') && font.status === 'loaded',
      ),
    ),
  ).toBe(true);
  const light = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(body).not.toHaveCSS('background-color', light);
  await expect(page.getByRole('combobox', { name: 'Theme' })).toHaveValue('system');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', light);
  const primary = () =>
    body.evaluate((el) => getComputedStyle(el).getPropertyValue('--mat-sys-primary').trim());
  const normal = await primary();
  await page.emulateMedia({ contrast: 'more' });
  await expect.poll(primary).not.toBe(normal);
  expect(externalRequests).toEqual([]);
});
