import { expect, test } from '@playwright/test';
import { appIdentity, brandName, pageTitle } from '../src/app/core/config/app-identity';
import { useProductPreview } from './support/product-preview';

test('single page, keyboard skip link and old URLs redirect', async ({ page }) => {
  await useProductPreview(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page).toHaveTitle(pageTitle('Projects'));
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  for (const previousPage of ['/projects', '/design-system/', '/missing/deep-link']) {
    await page.goto(previousPage);
    await expect(page).toHaveURL(new URL('/', page.url()).href);
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
    await expect(page).toHaveTitle(pageTitle('Projects'));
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
  await useProductPreview(page);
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

test('the initial identity and preset come from the app configuration', async ({ page }) => {
  await page.goto('/');
  const defaults = appIdentity.previewDefaults;
  await expect(page.getByRole('banner')).toContainText(brandName());
  await expect(page).toHaveTitle(pageTitle('Projects'));
  await expect(page.locator('head link[rel="icon"]')).toHaveAttribute(
    'href',
    appIdentity.faviconUrl,
  );
  const logo = page.getByRole('banner').locator('img');
  if (appIdentity.logoUrl) {
    await expect(logo).toHaveAttribute('src', appIdentity.logoUrl);
    await expect(logo).toHaveAttribute('alt', '');
  } else {
    await expect(logo).toHaveCount(0);
  }
  await expect(page.getByRole('combobox', { name: 'Application preset' })).toHaveValue(
    defaults.preset,
  );
  await expect(page.getByRole('combobox', { name: 'Appearance' })).toHaveValue(defaults.appearance);
  await expect(page.getByRole('combobox', { name: 'Theme' })).toHaveValue(defaults.theme);
  await expect(page.getByRole('combobox', { name: 'Energy' })).toHaveValue(
    defaults.energy ? 'on' : 'off',
  );
  await expect(page.locator('html')).toHaveAttribute('data-preset', defaults.preset);
});
