import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { appIdentity, brandName } from '../src/app/core/config/app-identity';
import { useProductPreview } from './support/product-preview';

const demo = 'http://127.0.0.1:4203';

test('presets switch the same working project feature and keep appearance independent', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await useProductPreview(page);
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
  await expect(edit).toBeVisible();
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
  await useProductPreview(page);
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
      await useProductPreview(page);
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
        ['content', '16px', '16px', '12px'],
        ['intelligence', '28px', '28px', '28px'],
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
      expect(colors.size).toBe(5);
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
  await expect(picker).toHaveValue(appIdentity.previewDefaults.preset);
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

test('preset identity changes the actual reading and work layouts, not only tokens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  const picker = page.getByRole('combobox', { name: 'Application preset' });
  const appearance = page.getByRole('combobox', { name: 'Appearance' });
  const projectList = page.getByRole('list', { name: 'Projects' });
  await expect(projectList).toHaveCSS(
    'grid-template-columns',
    /^\d+(?:\.\d+)?px \d+(?:\.\d+)?px \d+(?:\.\d+)?px$/,
  );
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toHaveCSS(
    'font-weight',
    '500',
  );
  const progress = page.locator('.design-tonal-progress');
  const progressColor = await progress.evaluate((el) => getComputedStyle(el).backgroundColor);
  const tertiary = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--mat-sys-tertiary-container)';
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });
  expect(progressColor).toBe(tertiary);

  await picker.selectOption('essential');
  await appearance.selectOption('standard');
  await expect(projectList).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px$/);
  const card = page.getByRole('listitem').first().locator('mat-card');
  const surface = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(card).toHaveCSS('background-color', surface);
  await expect(page.getByRole('listitem').first()).toHaveCSS('border-bottom-width', '1px');
  await expect(page.getByRole('button', { name: 'New project' })).toHaveCSS('height', '48px');

  await picker.selectOption('business');
  await appearance.selectOption('compact');
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  const create = page.getByRole('button', { name: 'New project' });
  const searchBox = await page.locator('mat-form-field').filter({ has: search }).boundingBox();
  const createBox = await create.boundingBox();
  expect(searchBox && createBox && Math.abs(searchBox.y - createBox.y)).toBeLessThanOrEqual(2);
  await expect(page.getByRole('table', { name: 'Projects' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Website refresh' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete project' }).click();
  await expect(create).toBeFocused();
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  const authHeading = page.getByRole('heading', { name: 'Sign in', exact: true });
  await expect(authHeading).toBeVisible();
  const authSection = page.locator('app-auth-form > section');
  await expect(authSection).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px$/);
  await page.getByRole('link', { name: brandName() + ' home' }).click();
  await picker.selectOption('product');
  await appearance.selectOption('expressive');
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(authHeading).toBeVisible();
  await expect(authSection).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px \d+(?:\.\d+)?px$/);
});

test('Content reader preserves selection through editing and filtering, and falls back safely on deletion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  await page.getByRole('combobox', { name: 'Application preset' }).selectOption('content');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('standard');
  const index = page.getByRole('listbox', { name: 'Project index' });
  const reader = page.getByRole('article', { name: 'Website refresh' });
  await expect(index).toBeVisible();
  await expect(reader).toBeVisible();
  await expect(reader.getByRole('heading', { name: 'Website refresh' })).toHaveCSS(
    'font-family',
    /Georgia|serif/,
  );
  await expect(page.getByRole('combobox', { name: 'Project to read' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);

  const option = index.getByRole('option', { name: /API integration/ });
  await option.focus();
  await page.keyboard.press('Space');
  await expect(option).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('article', { name: 'API integration' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit API integration' }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit project' });
  await dialog.getByRole('textbox', { name: 'Project name' }).fill('API integration guide');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('article', { name: 'API integration guide' })).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  await page.getByRole('searchbox', { name: 'Search projects' }).fill('API');
  await expect(page.getByRole('article', { name: 'API integration guide' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search projects' }).fill('');
  await expect(page.getByRole('article', { name: 'API integration guide' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete API integration guide' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete project' }).click();
  await expect(page.getByRole('article', { name: 'Website refresh' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'New project' })).toBeFocused();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
});

test('Content reader reflows at 320px with a native selection control and high contrast', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  await page.getByRole('combobox', { name: 'Application preset' }).selectOption('content');
  await page.getByRole('combobox', { name: 'Appearance' }).selectOption('standard');
  await expect(page.getByRole('listbox', { name: 'Project index' })).toHaveCount(0);
  const mobile = page.getByRole('combobox', { name: 'Project to read' });
  await expect(mobile).toHaveValue('1');
  await mobile.selectOption('3');
  await expect(page.getByRole('article', { name: 'Accessibility review' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = '200%';
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(page.getByRole('article', { name: 'Accessibility review' })).toBeVisible();
});

test('preview preferences persist on reload, synchronize tabs, and explicit theme overrides system', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto('/');
  const root = page.locator('html');
  const body = page.locator('body');
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const appearance = page.getByRole('combobox', { name: 'Appearance' });
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await expect(theme).toHaveValue('system');
  await preset.selectOption('content');
  await appearance.selectOption('compact');
  const dark = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
  await theme.selectOption('light');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(body).not.toHaveCSS('background-color', dark);
  await page.reload();
  await expect(preset).toHaveValue('content');
  await expect(appearance).toHaveValue('compact');
  await expect(theme).toHaveValue('light');
  await expect(root).toHaveAttribute('data-preset', 'content');
  await expect(root).toHaveAttribute('data-density', 'compact');
  await expect(root).toHaveAttribute('data-theme', 'light');
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await expect(otherTab.getByRole('combobox', { name: 'Theme' })).toHaveValue('light');
  await theme.selectOption('system');
  await expect(root).not.toHaveAttribute('data-theme');
  await expect(body).toHaveCSS('background-color', dark);
  await expect(otherTab.getByRole('combobox', { name: 'Theme' })).toHaveValue('system');
  await preset.selectOption('business');
  await appearance.selectOption('expressive');
  await expect(otherTab.getByRole('combobox', { name: 'Application preset' })).toHaveValue(
    'business',
  );
  await expect(otherTab.getByRole('combobox', { name: 'Appearance' })).toHaveValue('expressive');
  await otherTab.close();
  await page.reload();
  await expect(preset).toHaveValue('business');
  await expect(appearance).toHaveValue('expressive');
  await expect(theme).toHaveValue('system');
});

test('preview selectors work when storage is blocked and do not persist auth state', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage unavailable', 'SecurityError');
      },
    });
  });
  const errors: string[] = [];
  const calls: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) calls.push(request.url());
  });
  await page.goto('/');
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const theme = page.getByRole('combobox', { name: 'Theme' });
  await preset.selectOption('content');
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-preset', 'content');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(preset).toHaveValue(appIdentity.previewDefaults.preset);
  await expect(theme).toHaveValue(appIdentity.previewDefaults.theme);
  expect(errors).toEqual([]);
  expect(calls).toEqual([]);
});

test('energy is opt-in, preset-aware, independently persistent and contrast-safe', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  const energy = page.getByRole('combobox', { name: 'Energy' });
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const meter = page.locator('.design-energy-meter');
  const root = page.locator('html');
  await expect(energy).toHaveValue('off');
  await expect(meter).toHaveCSS('background-image', 'none');
  await energy.selectOption('on');
  await expect(root).toHaveAttribute('data-energy', 'on');
  const gradients = new Set<string>();
  for (const id of ['essential', 'business', 'product', 'content', 'intelligence']) {
    await preset.selectOption(id);
    await expect(meter).toHaveCSS('background-image', /linear-gradient/);
    gradients.add(await meter.evaluate((el) => getComputedStyle(el).backgroundImage));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
  expect(gradients.size).toBe(5);
  await page.reload();
  await expect(energy).toHaveValue('on');
  await expect(preset).toHaveValue('intelligence');
  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.getByRole('combobox', { name: 'Energy' })).toHaveValue('on');
  await page.emulateMedia({ contrast: 'more' });
  await expect(meter).toHaveCSS('background-image', 'none');
  await page.emulateMedia({ contrast: 'no-preference', forcedColors: 'active' });
  await expect(meter).toHaveCSS('background-image', 'none');
  await energy.selectOption('off');
  await expect(other.getByRole('combobox', { name: 'Energy' })).toHaveValue('off');
  await other.close();
});

test('Product energy uses the licensed local display font only when needed', async ({ page }) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fonts.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await useProductPreview(page);
  await page.goto(demo);
  const energy = page.getByRole('combobox', { name: 'Energy' });
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const heading = page.getByRole('heading', { name: 'Projects', exact: true });
  await expect(heading).toHaveCSS('font-family', /Roboto Variable/);
  await page.evaluate(() => document.fonts.ready);
  expect(fonts.some((url) => url.includes('google-sans-flex-display-latin'))).toBe(false);
  await preset.selectOption('business');
  await energy.selectOption('on');
  await page.evaluate(() => document.fonts.ready);
  await expect(heading).toHaveCSS('font-family', /Roboto Variable/);
  expect(fonts.some((url) => url.includes('google-sans-flex-display-latin'))).toBe(false);
  await preset.selectOption('product');
  await expect(heading).toHaveCSS('font-family', /Google Sans Flex Display/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.fonts).some(
          (font) => font.family.includes('Google Sans Flex Display') && font.status === 'loaded',
        ),
      ),
    )
    .toBe(true);
  expect(fonts.filter((url) => url.includes('google-sans-flex-display-latin'))).toHaveLength(1);
  expect(fonts.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
  await expect(page.getByText('Local demo · changes reset on reload.')).toHaveCSS(
    'font-family',
    /Roboto Variable/,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await preset.selectOption('content');
  await expect(heading).toHaveCSS('font-family', /Georgia/);
  await preset.selectOption('product');
  await energy.selectOption('off');
  await expect(heading).toHaveCSS('font-family', /Roboto Variable/);
});

test('energy activity appears only during a real authentication request and clears on failure', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  await page.getByRole('combobox', { name: 'Energy' }).selectOption('on');
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  const form = page.getByRole('form');
  await expect(form).toHaveAttribute('aria-busy', 'false');
  await expect(form).toHaveCSS('background-image', 'none');
  await page.getByRole('button', { name: 'Use demo account' }).click();
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/auth/login', async (route) => {
    await wait;
    await route.fulfill({ status: 401, contentType: 'application/json', body: '{}' });
  });
  try {
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(form).toHaveAttribute('aria-busy', 'true');
    await expect(form).toHaveCSS('background-image', /linear-gradient/);
    await expect(form).toHaveCSS('animation-name', 'none');
    await expect(page.getByText('Submitting.', { exact: true })).toBeVisible();
    await expect(form.getByRole('button', { name: 'Sign in', exact: true })).toBeDisabled();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(form).toHaveCSS('animation-name', 'starter-energy-arrival');
    await expect(form).toHaveCSS('animation-iteration-count', '1');
    await expect(form).toHaveCSS('animation-duration', '0.2s');
    await page.emulateMedia({ contrast: 'more' });
    await expect(form).toHaveCSS('background-image', 'none');
    await expect(form).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ contrast: 'no-preference' });
    await expect(form).toHaveCSS('background-image', /linear-gradient/);
  } finally {
    release();
  }
  await expect(form).toHaveAttribute('aria-busy', 'false');
  await expect(form).toHaveCSS('background-image', 'none');
  await expect(form).toHaveCSS('animation-name', 'none');
  await expect(page.getByText('Submitting.', { exact: true })).toHaveCount(0);
  await expect(form.getByRole('alert')).toBeVisible();
});

test('local Material Symbols retain action labels, real completion fill and preset weight', async ({
  page,
}) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fonts.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  await expect(page.getByRole('button', { name: 'New project', exact: true })).toBeVisible();
  const add = page.getByRole('button', { name: 'New project', exact: true }).locator('mat-icon');
  await expect(add).toHaveAttribute('aria-hidden', 'true');
  await expect(add).toHaveCSS('font-family', /Material Symbols Outlined/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.fonts).some(
          (font) => font.family.includes('Material Symbols Outlined') && font.status === 'loaded',
        ),
      ),
    )
    .toBe(true);
  expect(fonts.filter((url) => url.includes('material-symbols-outlined-actions'))).toHaveLength(1);
  expect(fonts.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
  await expect(add).toHaveCSS('font-variation-settings', /"wght" 500/);
  const completed = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Accessibility review' }) });
  const planned = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'API integration' }) });
  await expect(completed.locator('.design-symbol-complete')).toHaveCSS(
    'font-variation-settings',
    /"FILL" 1/,
  );
  await expect(planned.locator('mat-icon').filter({ hasText: 'schedule' })).toHaveCSS(
    'font-variation-settings',
    /"FILL" 0/,
  );
  await page.getByRole('button', { name: 'Edit API integration' }).click();
  const editor = page.getByRole('dialog', { name: 'Edit project' });
  await editor.getByRole('combobox', { name: 'Status' }).selectOption('done');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect(planned.locator('.design-symbol-complete')).toHaveCSS(
    'font-variation-settings',
    /"FILL" 1/,
  );
  await expect(planned.getByText('Completed')).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  await preset.selectOption('essential');
  await expect(add).toHaveCSS('font-variation-settings', /"wght" 350/);
  await preset.selectOption('business');
  await expect(add).toHaveCSS('font-variation-settings', /"wght" 400/);
  await page.emulateMedia({ contrast: 'more' });
  await expect(add).toHaveCSS('font-variation-settings', /"wght" 500/);
  await page.getByRole('combobox', { name: 'Energy' }).selectOption('on');
  await expect(add).toHaveCSS('transition-duration', '0s');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 840, height: 900 });
  await expect(page.getByRole('table', { name: 'Projects' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(840);
});

test('Intelligence has its own supporting pane, energy focus and working project controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  const appearance = page.getByRole('combobox', { name: 'Appearance' });
  const energy = page.getByRole('combobox', { name: 'Energy' });
  const heading = page.getByRole('heading', { name: 'Projects', exact: true });
  const overview = page.getByRole('complementary', { name: 'Project overview' });
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  const searchSurface = page.locator('.design-intelligence-search');
  await preset.selectOption('intelligence');
  await appearance.selectOption('standard');
  await expect(heading).toHaveCSS('font-family', /Google Sans Flex Display/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Array.from(document.fonts).some(
          (font) => font.family.includes('Google Sans Flex Display') && font.status === 'loaded',
        ),
      ),
    )
    .toBe(true);
  await expect(overview).toBeVisible();
  expect((await overview.boundingBox())!.x).toBeGreaterThan((await search.boundingBox())!.x);
  await expect
    .poll(async () =>
      Number(
        await page
          .getByRole('progressbar', { name: 'Project completion' })
          .getAttribute('aria-valuenow'),
      ),
    )
    .toBeCloseTo(33.33, 1);
  await expect(overview.getByText('In progress', { exact: true })).toBeVisible();
  await energy.selectOption('on');
  await expect(searchSurface).toHaveCSS('background-image', 'none');
  await search.focus();
  await expect(searchSurface).toHaveCSS('background-image', /linear-gradient/);
  await search.fill('API');
  await expect(page.getByText('1 of 3 projects')).toBeVisible();
  await expect
    .poll(async () => Number(await overview.getByRole('progressbar').getAttribute('aria-valuenow')))
    .toBeCloseTo(33.33, 1);
  await page.emulateMedia({ contrast: 'more' });
  await expect(searchSurface).toHaveCSS('background-image', 'none');
  await page.emulateMedia({ contrast: 'no-preference' });
  await page.getByRole('button', { name: 'Edit API integration' }).click();
  const editor = page.getByRole('dialog', { name: 'Edit project' });
  await editor.getByRole('combobox', { name: 'Status' }).selectOption('done');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect
    .poll(async () => Number(await overview.getByRole('progressbar').getAttribute('aria-valuenow')))
    .toBeCloseTo(66.67, 1);
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  await search.fill('');
  await expect(page.getByText('3 of 3 projects')).toBeVisible();
  await energy.selectOption('off');
  await expect(searchSurface).toHaveCSS('background-image', 'none');
  await expect(heading).toHaveCSS('font-family', /Google Sans Flex Display/);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  expect((await overview.boundingBox())!.y).toBeGreaterThan((await search.boundingBox())!.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toHaveCSS(
    'font-family',
    /Google Sans Flex Display/,
  );
  await page.getByRole('button', { name: 'Use demo account' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('link', { name: /My account/ })).toBeVisible();
  await expect(preset).toHaveValue('intelligence');
  await page.reload();
  await expect(preset).toHaveValue('intelligence');
});

test('Intelligence filters are reversible, keyboard operable and keep totals independent', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  await useProductPreview(page);
  await page.goto(demo);
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  await preset.selectOption('intelligence');
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  const filters = page.getByRole('listbox', { name: 'Filter by status' });
  const status = page.getByRole('status').filter({ hasText: 'of 3 projects' });
  const active = filters.getByRole('option', { name: 'In progress' });
  const planned = filters.getByRole('option', { name: 'Planned' });
  const completed = filters.getByRole('option', { name: 'Completed' });
  await expect(filters).toBeVisible();
  await expect(status).toHaveText('3 of 3 projects');
  await active.focus();
  await active.press('Space');
  await expect(active).toHaveAttribute('aria-selected', 'true');
  await expect(status).toHaveText('1 of 3 projects');
  expect((await active.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await search.fill('API');
  await expect(status).toHaveText('0 of 3 projects');
  await expect(page.getByText('No matching projects')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(search).toBeFocused();
  await expect(status).toHaveText('3 of 3 projects');
  await expect(active).toHaveAttribute('aria-selected', 'false');
  await planned.click();
  await expect(page.getByRole('heading', { name: 'API integration' })).toBeVisible();
  await expect(status).toHaveText('1 of 3 projects');
  await completed.click();
  await expect(planned).toHaveAttribute('aria-selected', 'false');
  await expect(completed).toHaveAttribute('aria-selected', 'true');
  await completed.click();
  await expect(completed).toHaveAttribute('aria-selected', 'false');
  await expect(status).toHaveText('3 of 3 projects');
  await expect(page.getByRole('complementary', { name: 'Project overview' })).toBeVisible();
  await planned.click();
  await preset.selectOption('business');
  await expect(page.getByRole('combobox', { name: 'Filter by status' })).toHaveValue('planned');
  await preset.selectOption('intelligence');
  await expect(planned).toHaveAttribute('aria-selected', 'true');
  await expect(status).toHaveText('1 of 3 projects');
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 844 });
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
