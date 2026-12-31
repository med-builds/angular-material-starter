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
      const label = page.locator('mat-form-field').first().locator('label');
      const notch = await label.evaluate((el) => {
        const style = getComputedStyle(el.parentElement!);
        const paints = (width: string, color: string, borderStyle: string) =>
          parseFloat(width) > 0 && color !== 'rgba(0, 0, 0, 0)' && borderStyle !== 'none';
        return {
          start: paints(
            style.borderInlineStartWidth,
            style.borderInlineStartColor,
            style.borderInlineStartStyle,
          ),
          end: paints(
            style.borderInlineEndWidth,
            style.borderInlineEndColor,
            style.borderInlineEndStyle,
          ),
        };
      });
      // A transparent inline border is intentional. A painted seam is not.
      expect(notch).toEqual({ start: false, end: false });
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
    el.className =
      'bg-gray-200 text-red-500 text-3xl rounded-3xl font-sans font-bold tracking-widest leading-loose';
    document.querySelector('main')!.append(el);
  });
  const sample = page.locator('#token-lockout');
  await expect(sample).toHaveCSS('border-radius', '0px');
  await expect(sample).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  expect(await sample.evaluate((el) => getComputedStyle(el).color)).toBe(
    await page.getByRole('main').evaluate((el) => getComputedStyle(el).color),
  );
  const typography = (el: HTMLElement) => {
    const { fontFamily, fontSize, fontWeight, lineHeight, letterSpacing } = getComputedStyle(el);
    return { fontFamily, fontSize, fontWeight, lineHeight, letterSpacing };
  };
  expect(await sample.evaluate(typography)).toEqual(
    await page.getByRole('main').evaluate(typography),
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

test('Expressive foundation toggles independently of color scheme', async ({ page }) => {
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

test('all 10 shape and 15 emphasized typography utilities resolve and fall back', async ({
  page,
}) => {
  await page.goto(fixture);
  const shapes = [
    ['rounded-none', 0, 0],
    ['rounded-xs', 4, 4],
    ['rounded-sm', 8, 8],
    ['rounded-md', 12, 12],
    ['rounded-lg', 16, 16],
    ['rounded-lg-increased', 20, 16],
    ['rounded-xl', 28, 28],
    ['rounded-xl-increased', 32, 28],
    ['rounded-2xl', 48, 28],
    ['rounded-full', 9999, 9999],
  ] as const;
  // Class, baseline weight, emphasized weight, size, line height, emphasized tracking.
  const type = [
    ['type-display-lg', 'type-display-lg-emphasized', 400, 500, 57, 64, -0.25],
    ['type-display-md', 'type-display-md-emphasized', 400, 500, 45, 52, 0],
    ['type-display-sm', 'type-display-sm-emphasized', 400, 500, 36, 44, 0],
    ['type-headline-lg', 'type-headline-lg-emphasized', 400, 500, 32, 40, 0],
    ['type-headline-md', 'type-headline-md-emphasized', 400, 500, 28, 36, 0],
    ['type-headline-sm', 'type-headline-sm-emphasized', 400, 500, 24, 32, 0],
    ['type-title-lg', 'type-title-lg-emphasized', 400, 500, 22, 28, 0],
    ['type-title-md', 'type-title-md-emphasized', 500, 700, 16, 24, 0.15],
    ['type-title-sm', 'type-title-sm-emphasized', 500, 700, 14, 20, 0.1],
    ['type-body-lg', 'type-body-lg-emphasized', 400, 500, 16, 24, 0.5],
    ['type-body-md', 'type-body-md-emphasized', 400, 500, 14, 20, 0.25],
    ['type-body-sm', 'type-body-sm-emphasized', 400, 500, 12, 16, 0.4],
    ['type-label-lg', 'type-label-lg-emphasized', 500, 700, 14, 20, 0.1],
    ['type-label-md', 'type-label-md-emphasized', 500, 700, 12, 16, 0.5],
    ['type-label-sm', 'type-label-sm-emphasized', 500, 700, 11, 16, 0.5],
  ] as const;
  const classes = [
    ...shapes.map(([name]) => name),
    ...type.flatMap(([base, emphasized]) => [base, emphasized]),
  ];
  await page.evaluate((classes) => {
    for (const name of classes) {
      const el = document.createElement('div');
      el.className = name;
      el.dataset['tokenProbe'] = name;
      document.querySelector('main')!.append(el);
    }
  }, classes);
  const probe = (name: string) => page.locator(`[data-token-probe="${name}"]`);
  const computed = (name: string) =>
    probe(name).evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        size: parseFloat(style.fontSize),
        lineHeight: parseFloat(style.lineHeight),
        tracking: style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing),
        weight: parseInt(style.fontWeight, 10),
        family: style.fontFamily,
      };
    });
  for (const expressive of [true, false]) {
    await page
      .getByRole('combobox', { name: 'Design preset' })
      .selectOption(expressive ? 'expressive' : 'material');
    for (const [name, on, off] of shapes) {
      await expect(probe(name)).toHaveCSS('border-radius', `${expressive ? on : off}px`);
    }
    for (const [baseName, emphasizedName, baseWeight, weight, size, lineHeight, tracking] of type) {
      const base = await computed(baseName);
      const emph = await computed(emphasizedName);
      expect(base.weight, baseName).toBe(baseWeight);
      expect(emph.weight, emphasizedName).toBe(expressive ? weight : baseWeight);
      expect(Math.abs(emph.size - size), emphasizedName).toBeLessThan(0.02);
      expect(emph.lineHeight, emphasizedName).toBe(lineHeight);
      expect(emph.family).toBe(base.family);
      expect(emph.tracking, emphasizedName).toBeCloseTo(expressive ? tracking : base.tracking, 4);
    }
  }
});

test('all six motion utilities apply standard/Expressive timings and respect reduced motion', async ({
  page,
}) => {
  await page.goto(fixture);
  const motions = [
    [
      'motion-fast-spatial',
      'cubic-bezier(0.42, 1.67, 0.21, 0.9)',
      '0.35s',
      'cubic-bezier(0.27, 1.06, 0.18, 1)',
      '0.35s',
    ],
    [
      'motion-default-spatial',
      'cubic-bezier(0.38, 1.21, 0.22, 1)',
      '0.5s',
      'cubic-bezier(0.27, 1.06, 0.18, 1)',
      '0.5s',
    ],
    [
      'motion-slow-spatial',
      'cubic-bezier(0.39, 1.29, 0.35, 0.98)',
      '0.65s',
      'cubic-bezier(0.27, 1.06, 0.18, 1)',
      '0.75s',
    ],
    [
      'motion-fast-effects',
      'cubic-bezier(0.31, 0.94, 0.34, 1)',
      '0.15s',
      'cubic-bezier(0.31, 0.94, 0.34, 1)',
      '0.15s',
    ],
    [
      'motion-default-effects',
      'cubic-bezier(0.34, 0.8, 0.34, 1)',
      '0.2s',
      'cubic-bezier(0.34, 0.8, 0.34, 1)',
      '0.2s',
    ],
    [
      'motion-slow-effects',
      'cubic-bezier(0.34, 0.88, 0.34, 1)',
      '0.3s',
      'cubic-bezier(0.34, 0.88, 0.34, 1)',
      '0.3s',
    ],
  ] as const;
  await page.evaluate(
    (classes) => {
      for (const name of classes) {
        const el = document.createElement('div');
        el.className = name;
        el.dataset['motionProbe'] = name;
        document.querySelector('main')!.append(el);
      }
    },
    motions.map(([name]) => name),
  );
  for (const expressive of [true, false]) {
    await page
      .getByRole('combobox', { name: 'Design preset' })
      .selectOption(expressive ? 'expressive' : 'material');
    for (const reducedMotion of ['no-preference', 'reduce'] as const) {
      await page.emulateMedia({ reducedMotion });
      for (const [name, onEase, onDuration, offEase, offDuration] of motions) {
        const probe = page.locator(`[data-motion-probe="${name}"]`);
        await expect(probe).toHaveCSS(
          'transition-duration',
          reducedMotion === 'reduce' ? '0s' : expressive ? onDuration : offDuration,
        );
        await expect(probe).toHaveCSS('transition-timing-function', expressive ? onEase : offEase);
      }
    }
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const contrast of ['no-preference', 'more'] as const) {
    test(`overlay root inheritance: ${colorScheme}, ${contrast}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, contrast });
      await page.goto(fixture);
      await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.innerHTML =
          '<div id="surface-probe" class="bg-surface"></div><div id="menu-probe" class="bg-surface-container"></div>';
        document.querySelector('main')!.append(probe);
      });
      for (const expressive of [true, false]) {
        await page
          .getByRole('combobox', { name: 'Design preset' })
          .selectOption(expressive ? 'expressive' : 'material');
        const dialogColor = await page
          .locator('#surface-probe')
          .evaluate((el) => getComputedStyle(el).backgroundColor);
        const menuColor = await page
          .locator('#menu-probe')
          .evaluate((el) => getComputedStyle(el).backgroundColor);
        await page.getByRole('button', { name: 'Open dialog' }).click();
        const dialog = page.getByRole('dialog', { name: 'Confirm' });
        await expect(dialog).toBeVisible();
        // Find the actual painted surface by computed properties, not Material's private selectors.
        await expect
          .poll(() =>
            dialog.evaluate(
              (el, { color, radius }) =>
                [el, ...el.querySelectorAll('*')].some(
                  (child) =>
                    getComputedStyle(child).backgroundColor === color &&
                    getComputedStyle(child).borderRadius === radius,
                ),
              { color: dialogColor, radius: expressive ? '32px' : '28px' },
            ),
          )
          .toBe(true);
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        await page.getByRole('button', { name: 'Open menu' }).click();
        const menu = page.getByRole('menu');
        await expect(menu).toHaveCSS('border-radius', expressive ? '16px' : '4px');
        await expect(menu).toHaveCSS('background-color', menuColor);
        await page.keyboard.press('Escape');
        await expect(menu).toHaveCount(0);
      }
    });
  }
}

test('everyday native controls and pagination work in the internal fixture', async ({ page }) => {
  await page.goto(fixture);
  await page.getByRole('checkbox', { name: 'Email updates' }).check();
  await page.getByRole('switch', { name: 'Compact view' }).click();
  await page.getByRole('radio', { name: 'Weekly' }).check();
  await page.getByRole('combobox', { name: 'Visibility' }).click();
  await page.getByRole('option', { name: 'Team' }).click();
  await expect(page.getByTestId('preferences-value')).toHaveText(
    'Updates on · Compact · weekly · team',
  );
  const date = page.getByLabel('Start date');
  await date.fill('2026-01-15');
  await expect(date).toHaveValue('2026-01-15');
  await page.getByRole('tab', { name: 'Data' }).click();
  await expect(page.getByRole('cell', { name: 'Website' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Review' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByRole('cell', { name: 'Review' })).toBeVisible();
  await page.getByRole('button', { name: 'Previous page' }).click();
  await expect(page.getByRole('cell', { name: 'Website' })).toBeVisible();
});
