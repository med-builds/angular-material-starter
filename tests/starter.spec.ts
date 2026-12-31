import { expect, test } from '@playwright/test';

test('keyboard skip link, unmatched route, page title and route focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await expect(page).toHaveTitle('Home | Starter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  await page.goto('/missing/deep-link');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page).toHaveTitle('Page not found | Starter');
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();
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
  await expect(page.getByRole('combobox', { name: 'Theme' })).toHaveCount(0);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', light);
  const primary = () =>
    body.evaluate((el) => getComputedStyle(el).getPropertyValue('--mat-sys-primary').trim());
  const normal = await primary();
  await page.emulateMedia({ contrast: 'more' });
  await expect.poll(primary).not.toBe(normal);
  expect(externalRequests).toEqual([]);
});
