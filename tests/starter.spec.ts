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

test('theme follows OS, remembers explicit choice and stays independent of Expressive', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', contrast: 'no-preference' });
  await page.goto('/');
  const root = page.locator('html');
  const heading = page.getByRole('heading', { name: 'Home' });
  const body = page.locator('body');
  await expect(heading).toHaveCSS('font-weight', '500');
  const light = await body.evaluate((el) => getComputedStyle(el).backgroundColor);

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(body).not.toHaveCSS('background-color', light);
  const dark = await body.evaluate((el) => getComputedStyle(el).backgroundColor);

  const theme = page.getByRole('combobox', { name: 'Theme' });
  await theme.selectOption('light');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(body).toHaveCSS('background-color', light);
  await page.reload();
  await expect(theme).toHaveValue('light');
  await expect(body).toHaveCSS('background-color', light);

  await theme.selectOption('dark');
  await expect(body).toHaveCSS('background-color', dark);

  await root.evaluate((el) => el.removeAttribute('data-design'));
  await expect(heading).toHaveCSS('font-weight', '400');
  await expect(body).toHaveCSS('background-color', dark);

  await theme.selectOption('system');
  await expect(root).not.toHaveAttribute('data-theme', /.+/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(body).toHaveCSS('background-color', light);

  const action = page.getByRole('button', { name: 'Validate' });
  const normal = await action.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.emulateMedia({ contrast: 'more' });
  await expect(action).not.toHaveCSS('background-color', normal);
});

test('theme preference stays synchronized across tabs without reloading', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const other = await context.newPage();
  await other.goto('/');
  const theme = page.getByRole('combobox', { name: 'Theme' });
  const otherTheme = other.getByRole('combobox', { name: 'Theme' });

  await theme.selectOption('dark');
  await expect(otherTheme).toHaveValue('dark');
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark');

  await otherTheme.selectOption('light');
  await expect(theme).toHaveValue('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await other.evaluate(() => sessionStorage.setItem('color-scheme', 'dark'));
  await other.evaluate(() => localStorage.setItem('unrelated', 'dark'));
  await expect(theme).toHaveValue('light');

  await other.evaluate(() => localStorage.removeItem('color-scheme'));
  await expect(theme).toHaveValue('system');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
  await other.close();
});

test('Signal Forms validates without backend calls', async ({ page }) => {
  const apiCalls: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiCalls.push(request.url());
  });
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Project name' });
  const submit = page.getByRole('button', { name: 'Validate' });

  await submit.click();
  await expect(page.getByText('Enter a project name.')).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveAccessibleDescription('Enter a project name.');
  expect(await input.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);

  await input.fill('   ');
  await submit.click();
  await expect(page.getByText('Enter a non-blank project name.')).toBeVisible();
  await expect(input).toBeFocused();

  await input.fill('  New starter  ');
  await expect(page.getByText('Enter a project name.')).not.toBeVisible();
  await submit.click();
  await expect(page.getByRole('status')).toHaveText('Validated locally: New starter');
  await input.fill('Changed name');
  await expect(page.getByRole('status')).toHaveText('');
  expect(apiCalls).toEqual([]);
});

test('M3 breakpoint and default Tailwind token lockout', async ({ page }) => {
  await page.setViewportSize({ width: 599, height: 700 });
  await page.goto('/');
  const form = page.locator('form');
  await expect(form).toHaveCSS('flex-direction', 'column');
  await page.setViewportSize({ width: 600, height: 700 });
  await expect(form).toHaveCSS('flex-direction', 'row');
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.evaluate(() => {
    const el = document.createElement('div');
    el.id = 'token-lockout';
    el.className = 'bg-gray-200 text-red-500 text-3xl rounded-3xl';
    document.querySelector('main')!.append(el);
  });
  const sample = page.locator('#token-lockout');
  await expect(sample).toHaveCSS('border-radius', '0px');
  await expect(sample).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect(await sample.evaluate((el) => getComputedStyle(el).color)).toBe(
    await page.getByRole('main').evaluate((el) => getComputedStyle(el).color),
  );
  expect(await sample.evaluate((el) => getComputedStyle(el).fontSize)).toBe(
    await page.getByRole('main').evaluate((el) => getComputedStyle(el).fontSize),
  );
});

test('theme works when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Storage disabled', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await expect(theme).toHaveValue('system');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(theme).toHaveValue('system');
});
