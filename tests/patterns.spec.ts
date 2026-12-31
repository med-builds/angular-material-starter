import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { useProductPreview } from './support/product-preview';
import { settleVisualState } from './support/settle-visual-state';

const demo = 'http://127.0.0.1:4203';

const cases = [
  { id: 'layouts', label: 'Layouts', heading: 'Responsive layout' },
  { id: 'states', label: 'States', heading: 'Request and connection states' },
  { id: 'live', label: 'Live updates', heading: 'Live updates' },
  { id: 'ai', label: 'AI workspace', heading: 'AI interaction pattern' },
  { id: 'analytics', label: 'Analytics', heading: 'Analytics' },
  { id: 'reading', label: 'Reading', heading: 'Reading and learning' },
] as const;

async function selectPattern(page: Page, id: (typeof cases)[number]['id']) {
  const pattern = cases.find((item) => item.id === id);
  if (!pattern) throw new Error(`Unknown pattern: ${id}`);
  const picker = page.getByRole('combobox', { name: 'Application pattern', exact: true });
  if (await picker.isVisible()) await picker.selectOption(id);
  else await page.getByRole('link', { name: pattern.label, exact: true }).click();
  await expect(page.getByRole('heading', { name: pattern.heading, exact: true })).toBeVisible();
}

async function openPatterns(page: Page) {
  await useProductPreview(page);
  await page.goto(demo + '/patterns');
  await expect(page.getByRole('heading', { name: 'App patterns' })).toBeVisible();
}

test('showcase stays outside the regular starter and has one reachable demo route', async ({
  page,
}) => {
  await useProductPreview(page);
  await page.goto('/patterns');
  await expect(page).toHaveURL(/127\.0\.0\.1:4200\/$/);
  await expect(page.getByRole('link', { name: 'App patterns' })).toHaveCount(0);
  await page.goto(demo);
  await page.getByRole('link', { name: 'App patterns' }).click();
  await expect(page).toHaveURL(demo + '/patterns');
  await expect(page.getByRole('heading', { name: 'App patterns' })).toBeFocused();
  await expect(
    page.getByRole('navigation', { name: 'Application patterns' }).getByRole('link'),
  ).toHaveCount(6);
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
});

test('layout mode is independent of the preset and adapts from mobile navigation to a rail', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openPatterns(page);
  const rail = page.getByTestId('adaptive-rail');
  await expect(rail).toBeVisible();
  expect(
    (await rail.evaluate((el) => getComputedStyle(el).gridTemplateColumns)).split(' '),
  ).toHaveLength(1);
  await page.getByRole('button', { name: 'Activity', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Activity', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect
    .poll(
      async () =>
        (await rail.evaluate((el) => getComputedStyle(el).gridTemplateColumns)).split(' ').length,
    )
    .toBe(2);

  const layout = page.getByRole('combobox', { name: 'Layout', exact: true });
  await layout.selectOption('workspace');
  await expect(page.getByTestId('supporting-layout')).toBeVisible();
  await expect
    .poll(
      async () =>
        (
          await page
            .getByTestId('supporting-layout')
            .evaluate((el) => getComputedStyle(el).gridTemplateColumns)
        ).split(' ').length,
    )
    .toBe(2);
  await page.getByRole('combobox', { name: 'Application preset' }).selectOption('essential');
  await expect(layout).toHaveValue('workspace');
  await expect(page.getByTestId('supporting-layout')).toBeVisible();
  await expect(page.getByTestId('layout-preview')).toHaveClass(/layout-workspace/);
  await layout.selectOption('reading');
  await expect(page.getByTestId('layout-preview')).toHaveClass(/layout-reading/);

  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more' });
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('system');
  await settleVisualState(page);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('native resource loading, empty, failed, retry and connection previews have appropriate UI', async ({
  page,
}) => {
  await openPatterns(page);
  await selectPattern(page, 'states');
  await page.getByRole('button', { name: 'Empty result' }).click();
  await expect(page.getByRole('progressbar', { name: 'Loading sample…' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No results' })).toBeVisible();
  await page.getByRole('button', { name: 'Request error' }).click();
  await expect(page.getByRole('alert')).toContainText('Could not load sample');
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample loaded' })).toBeVisible();
  await page.getByRole('button', { name: 'Preview offline' }).click();
  await expect(page.getByRole('heading', { name: "You're offline" })).toBeVisible();
  await page.getByRole('button', { name: 'Preview reconnecting' }).click();
  await expect(page.getByRole('progressbar', { name: 'Reconnecting…' })).toBeVisible();
  await page.getByRole('button', { name: 'Return to sample' }).click();
  await expect(page.getByRole('heading', { name: 'Sample loaded' })).toBeVisible();
});

test('local live updates travel between real tabs, disconnect and reconnect', async ({
  page,
  context,
}) => {
  await openPatterns(page);
  const other = await context.newPage();
  try {
    await other.goto(demo + '/patterns');
    for (const tab of [page, other]) {
      await selectPattern(tab, 'live');
      await expect(
        tab.getByRole('status').filter({ hasText: 'Local channel connected' }),
      ).toBeVisible();
    }
    await page.getByRole('textbox', { name: 'Update' }).fill('Hello from the first tab');
    await page.getByRole('button', { name: 'Send update' }).click();
    await expect(other.getByRole('log')).toContainText('Hello from the first tab');
    await other.getByRole('button', { name: 'Disconnect' }).click();
    await expect(other.getByRole('button', { name: 'Connect', exact: true })).toBeFocused();
    await page.getByRole('textbox', { name: 'Update' }).fill('Missed update');
    await page.getByRole('button', { name: 'Send update' }).click();
    await expect(other.getByRole('log')).not.toContainText('Missed update');
    await other.getByRole('button', { name: 'Connect', exact: true }).click();
    await expect(other.getByRole('button', { name: 'Disconnect' })).toBeFocused();
    await page.getByRole('textbox', { name: 'Update' }).fill('After reconnect');
    await page.getByRole('button', { name: 'Send update' }).click();
    await expect(other.getByRole('log')).toContainText('After reconnect');
    await expect(other.getByRole('log')).not.toContainText('Missed update');
  } finally {
    await other.close();
  }
});

test('local AI-shaped stream stops, retries, cites its source and requires explicit approval', async ({
  page,
}) => {
  await openPatterns(page);
  await selectPattern(page, 'ai');
  await expect(
    page.getByText('Local text stream from a fixed sample. No AI model or external requests.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Start sample' }).click();
  await expect(page.getByRole('progressbar', { name: 'Receiving local stream' })).toBeVisible();
  await expect(
    page.getByText('For reactive application reads, start with', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.getByText('Stopped — partial text kept')).toBeVisible();
  await expect(
    page.getByText('For reactive application reads, start with', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Retry sample' }).click();
  await expect(page.getByText('Sample complete', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Angular: Async reactivity with resources' }),
  ).toHaveAttribute('href', 'https://angular.dev/guide/signals/resource');
  await page.getByRole('button', { name: 'Review note' }).click();
  await expect(page.getByRole('heading', { name: 'Review and control' })).toBeFocused();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Review note' })).toBeFocused();
  await expect(page.getByText('Note added', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Review note' }).click();
  await page.getByRole('button', { name: 'Add to notes', exact: true }).click();
  await expect(page.getByText('Note added', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Review note' })).toBeFocused();
});

test('analytics drills into sample data and reading supports search, bookmark and progress', async ({
  page,
}) => {
  await openPatterns(page);
  await selectPattern(page, 'analytics');
  await expect(page.getByRole('button', { name: /Fri 148/ })).toBeVisible();
  await page.getByRole('button', { name: /Fri 148/ }).click();
  await expect(page.getByRole('complementary')).toContainText('Fri');
  await page.getByRole('combobox', { name: 'Period' }).selectOption('month');
  await expect(page.getByRole('button', { name: /Week 1 481/ })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText('Week 1');

  await selectPattern(page, 'reading');
  await page.getByRole('button', { name: 'Bookmark', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark read' }).click();
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).toHaveAttribute(
    'aria-valuenow',
    /33/,
  );
  await page.getByRole('button', { name: 'Mark unread' }).click();
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).toHaveAttribute(
    'aria-valuenow',
    '0',
  );
  await expect(page.getByRole('status').filter({ hasText: '0 of 3 read' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark read' }).click();
  await page.getByRole('searchbox', { name: 'Find an article' }).fill('nothing matches');
  await expect(page.getByRole('heading', { name: 'No articles found' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('searchbox', { name: 'Find an article' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Start with signals' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove bookmark' })).toBeVisible();
});

test('all showcase experiences reflow at 320px with dark high contrast', async ({ page }) => {
  await openPatterns(page);
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('system');
  await page.setViewportSize({ width: 320, height: 900 });
  const picker = page.getByRole('combobox', { name: 'Application pattern', exact: true });
  await expect(picker).toBeVisible();
  for (const pattern of cases) {
    await selectPattern(page, pattern.id);
    await expect(picker).toHaveValue(pattern.id);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    await settleVisualState(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((node) => node.target),
      })),
    ).toEqual([]);
  }
});

test('pattern links restore the selected experience on deep links, reload and browser history', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await useProductPreview(page);
  await page.goto(demo + '/patterns?pattern=analytics');
  await expect(page.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Analytics', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await selectPattern(page, 'reading');
  await expect(page).toHaveURL(demo + '/patterns?pattern=reading');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Reading and learning' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Analytics', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const picker = page.getByRole('combobox', { name: 'Application pattern', exact: true });
  await expect(picker).toHaveValue('analytics');
  await selectPattern(page, 'live');
  await expect(page).toHaveURL(demo + '/patterns?pattern=live');
  await page.goBack();
  await expect(picker).toHaveValue('analytics');
  await page.goto(demo + '/patterns?pattern=unknown');
  await expect(picker).toHaveValue('layouts');
  await expect(page.getByRole('heading', { name: 'Responsive layout' })).toBeVisible();
});

test('leaving a pattern cancels its stream and returns to a fresh sample', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openPatterns(page);
  await selectPattern(page, 'ai');
  await page.getByRole('button', { name: 'Start sample' }).click();
  await expect(page.getByRole('progressbar', { name: 'Receiving local stream' })).toBeVisible();
  await selectPattern(page, 'reading');
  await expect(page.getByRole('progressbar', { name: 'Receiving local stream' })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Start sample' })).toBeEnabled();
  await expect(page.getByText('Ready to start', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
