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

for (const colorScheme of ['light', 'dark'] as const) {
  for (const contrast of ['no-preference', 'more'] as const) {
    test(`distinct generated palettes and Material overrides in ${colorScheme}, ${contrast}`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme, contrast, reducedMotion: 'reduce' });
      await page.goto(demo);
      await page.getByRole('combobox', { name: 'Appearance' }).selectOption('standard');
      const picker = page.getByRole('combobox', { name: 'Application preset' });
      const root = page.locator('html');
      const button = page.getByRole('button', { name: 'New project' });
      const colors = new Set<string>();
      for (const [preset, buttonRadius, dialogRadius, fieldRadius] of [
        ['essential', '12px', '16px', '8px'],
        ['business', '8px', '12px', '4px'],
        ['product', '9999px', '28px', '12px'],
      ]) {
        await picker.selectOption(preset);
        await expect(root).toHaveAttribute('data-preset', preset);
        await expect(button).toHaveCSS('border-radius', buttonRadius);
        const color = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
        colors.add(color);
        const primary = await page.evaluate(() => {
          const sample = document.createElement('span');
          sample.style.backgroundColor = 'var(--mat-sys-primary)';
          document.body.append(sample);
          const value = getComputedStyle(sample).backgroundColor;
          sample.remove();
          return value;
        });
        expect(color).toBe(primary);
        const field = page
          .locator('mat-form-field')
          .filter({ has: page.getByRole('searchbox', { name: 'Search projects' }) });
        await expect
          .poll(() =>
            field.evaluate((el) =>
              getComputedStyle(el)
                .getPropertyValue('--mat-form-field-outlined-container-shape')
                .trim(),
            ),
          )
          .toBe(fieldRadius);
        await page.getByRole('searchbox', { name: 'Search projects' }).focus();
        const notch = await field.locator('label').evaluate((el) => {
          const style = getComputedStyle(el.parentElement!);
          const paints = (width: string, color: string, borderStyle: string) =>
            parseFloat(width) > 0 && color !== 'rgba(0, 0, 0, 0)' && borderStyle !== 'none';
          return [
            paints(
              style.borderInlineStartWidth,
              style.borderInlineStartColor,
              style.borderInlineStartStyle,
            ),
            paints(
              style.borderInlineEndWidth,
              style.borderInlineEndColor,
              style.borderInlineEndStyle,
            ),
          ];
        });
        expect(notch).toEqual([false, false]);
        await button.click();
        const editor = page.getByRole('dialog', { name: 'New project' });
        await expect(editor).toBeVisible();
        const surface = await page
          .locator('body')
          .evaluate((el) => getComputedStyle(el).backgroundColor);
        await expect
          .poll(() =>
            editor.evaluate(
              (el, expected) =>
                [el, ...el.querySelectorAll('*')].some(
                  (child) =>
                    getComputedStyle(child).backgroundColor === expected.surface &&
                    getComputedStyle(child).borderRadius === expected.dialogRadius,
                ),
              { surface, dialogRadius },
            ),
          )
          .toBe(true);
        await editor.getByRole('button', { name: 'Cancel' }).click();
        await expect(editor).toHaveCount(0);
        await page.getByRole('combobox', { name: 'Appearance' }).selectOption('expressive');
        await expect(button).toHaveCSS('height', '56px');
        await expect(button).toHaveCSS('border-radius', '28px');
        await expect(button).toHaveCSS('background-color', color);
        await page.getByRole('combobox', { name: 'Appearance' }).selectOption('standard');
        await expect(button).toHaveCSS('border-radius', buttonRadius);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.allSettled(
            document
              .getAnimations()
              .filter(
                (a) =>
                  a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity,
              )
              .map((a) => a.finished),
          );
        });
        const axe = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(axe.violations).toEqual([]);
      }
      expect(colors.size).toBe(3);
    });
  }
}

test('normal starter homepage exposes both selectors without enabling mock auth', async ({
  page,
}) => {
  const calls: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) calls.push(request.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const main = page.getByRole('main');
  const picker = main.getByRole('combobox', { name: 'Application preset' });
  const appearance = main.getByRole('combobox', { name: 'Appearance' });
  await expect(picker).toHaveValue('product');
  await picker.selectOption('business');
  await appearance.selectOption('compact');
  await expect(page.locator('html')).toHaveAttribute('data-preset', 'business');
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
  await expect(main.getByRole('table', { name: 'Projects' })).toBeVisible();
  await picker.selectOption('essential');
  await expect(page.locator('html')).toHaveAttribute('data-preset', 'essential');
  await expect(main.getByRole('table', { name: 'Projects' })).toHaveCount(0);
  await expect(main.getByRole('heading', { name: 'Website refresh' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);
  expect(calls).toEqual([]);
});
