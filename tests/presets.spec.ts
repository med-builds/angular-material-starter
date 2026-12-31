import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const demo = 'http://127.0.0.1:4203';

test('presets switch the same working project feature and keep appearance independent', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(demo);
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const appearance = page.getByRole('combobox', { name: 'Appearance' });
  const root = page.locator('html');
  const projects = page.getByRole('heading', { name: 'Projects', exact: true });
  const hero = page.locator('header').filter({ has: projects });

  await expect(preset).toHaveValue('product');
  await expect(appearance).toHaveValue('expressive');
  await expect(hero).toHaveCSS('border-radius', '48px');
  await appearance.selectOption('standard');
  await expect(root).not.toHaveAttribute('data-design');
  await expect(hero).toHaveCSS('border-radius', '28px');

  await preset.selectOption('business');
  await expect(page.getByRole('navigation', { name: 'Project navigation' })).toBeVisible();
  const table = page.getByRole('table', { name: 'Projects' });
  await expect(table).toBeVisible();
  await expect(root).not.toHaveAttribute('data-design');
  await expect(page.getByRole('button', { name: 'Edit Website refresh' })).toHaveCount(1);

  await appearance.selectOption('compact');
  await expect(root).toHaveAttribute('data-density', 'compact');
  await expect(table.getByRole('row').first()).toHaveCSS('height', '48px');
  const edit = page.getByRole('button', { name: 'Edit Website refresh' });
  expect((await edit.boundingBox())?.height).toBeGreaterThanOrEqual(48);
  await edit.click();
  const editor = page.getByRole('dialog', { name: 'Edit project' });
  await editor.getByRole('textbox', { name: 'Project name' }).fill('Updated project');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect(table.getByRole('heading', { name: 'Updated project' })).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();

  await preset.selectOption('essential');
  await expect(page.getByRole('navigation', { name: 'Project navigation' })).toHaveCount(0);
  await expect(table).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Updated project' })).toBeVisible();
  await expect(root).toHaveAttribute('data-density', 'compact');
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);
  await expect(page.locator('mat-card').first()).toHaveCSS('padding-top', '12px');
  await appearance.selectOption('expressive');
  await expect(root).toHaveAttribute('data-design', 'expressive');
  await expect(root).not.toHaveAttribute('data-density');
  await preset.selectOption('product');
  await expect(hero).toHaveCSS('border-radius', '48px');
  await expect(page.getByRole('heading', { name: 'Updated project' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
});

test('business preset adapts to mobile, touch, dark and high contrast without overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  await page.goto(demo);
  await page.getByRole('combobox', { name: 'Application preset' }).selectOption('business');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('compact');
  await expect(page.getByRole('table', { name: 'Projects' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Website refresh' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);

  await page.setViewportSize({ width: 840, height: 900 });
  await expect(page.getByRole('table', { name: 'Projects' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(840);
  const desktop = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(desktop.violations).toEqual([]);
});
