import { expect, test } from '@playwright/test';

const fixture = 'http://127.0.0.1:4201';

for (const colorScheme of ['light', 'dark'] as const) {
  for (const contrast of ['no-preference', 'more'] as const) {
    test(`Material controls: ${colorScheme}, ${contrast}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, contrast });
      await page.goto(fixture);
      const input = page
        .locator('mat-form-field')
        .first()
        .getByRole('textbox', { name: 'Project name' });
      await page.keyboard.press('Tab');
      await expect(page.getByRole('combobox', { name: 'Color scheme' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('combobox', { name: 'Design preset' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(input).toBeFocused();
      await input.fill('Example');
      const normal = page.getByRole('button', { name: 'Open dialog' });
      const menuTrigger = page.getByRole('button', { name: 'Open menu' });
      await expect(normal).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(normal).toBeFocused();
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: 'Confirm' });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(dialog.getByRole('button', { name: 'Continue' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(normal).toBeFocused();

      await page.keyboard.press('Tab');
      await expect(menuTrigger).toBeFocused();
      await page.keyboard.press('Enter');
      const menu = page.getByRole('menu');
      await expect(menu).toBeVisible();
      await expect(menu.getByRole('menuitem', { name: 'First action' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(menu.getByRole('menuitem', { name: 'Second action' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(menuTrigger).toBeFocused();
    });
  }
}

test('Signal Forms validates without backend calls', async ({ page }) => {
  const apiCalls: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiCalls.push(request.url());
  });
  await page.goto(fixture);
  const input = page.locator('app-signal-form').getByRole('textbox', { name: 'Project name' });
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
  await page.goto(fixture);
  const form = page.locator('app-signal-form form');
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

test('preview-only theme selector exercises the same Material tokens', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(fixture);
  const theme = page.getByRole('combobox', { name: 'Color scheme' });
  const body = page.locator('body');
  const dark = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
  await theme.selectOption('light');
  await expect(body).not.toHaveCSS('background-color', dark);
  await theme.selectOption('dark');
  await expect(body).toHaveCSS('background-color', dark);
  await theme.selectOption('system');
  await expect(body).toHaveCSS('background-color', dark);
});

test('Expressive-inspired preset toggles independently of color scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(fixture);
  const preset = page.getByRole('combobox', { name: 'Design preset' });
  const heading = page.getByRole('heading', { name: 'Design system preview' });
  const card = page.locator('mat-card');
  const body = page.locator('body');
  const dark = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(heading).toHaveCSS('font-weight', '500');
  await expect(card).toHaveCSS('border-radius', '20px');
  await preset.selectOption('material');
  await expect(heading).toHaveCSS('font-weight', '400');
  await expect(card).toHaveCSS('border-radius', '12px');
  await expect(body).toHaveCSS('background-color', dark);
  await preset.selectOption('expressive');
  await expect(card).toHaveCSS('border-radius', '20px');
});
