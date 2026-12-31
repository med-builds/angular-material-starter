import { expect, test } from '@playwright/test';
import { pageTitle } from '../src/app/core/config/app-identity';
import { useProductPreview } from './support/product-preview';

test.beforeEach(async ({ page }) => useProductPreview(page));

test('projects demo creates, edits, filters and confirms deletion', async ({ page }) => {
  const apiCalls: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiCalls.push(request.url());
  });
  await page.goto('/');
  await expect(page).toHaveTitle(pageTitle('Projects'));
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'New project' }).click();
  const editor = page.getByRole('dialog', { name: 'New project' });
  await expect(editor).toBeVisible();
  const name = editor.getByRole('textbox', { name: 'Project name' });
  await editor.getByRole('button', { name: 'Create project' }).click();
  await expect(editor.getByText('Enter a project name.')).toBeVisible();
  await expect(name).toBeFocused();
  await name.fill('   ');
  await editor.getByRole('button', { name: 'Create project' }).click();
  await expect(editor.getByText('Enter a non-blank project name.')).toBeVisible();
  await name.fill('  Demo launch  ');
  await editor.getByRole('textbox', { name: 'Description' }).fill('Ship the first release');
  await editor.getByRole('combobox', { name: 'Status' }).selectOption('active');
  await editor.getByRole('button', { name: 'Create project' }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Demo launch' })).toBeVisible();
  await expect(page.locator('mat-snack-bar-container').getByText('Project created.')).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText('4 of 4 projects')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Project completion' })).toHaveAttribute(
    'aria-valuenow',
    '25',
  );

  await page.getByRole('searchbox', { name: 'Search projects' }).fill('launch');
  await expect(page.getByText('1 of 4 projects')).toBeVisible();
  await page.getByRole('combobox', { name: 'Filter by status' }).selectOption('done');
  await expect(page.getByRole('heading', { name: 'No matching projects' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByText('4 of 4 projects')).toBeVisible();

  await page.getByRole('button', { name: 'Edit Demo launch' }).click();
  const edit = page.getByRole('dialog', { name: 'Edit project' });
  await expect(edit.getByRole('textbox', { name: 'Project name' })).toHaveValue('Demo launch');
  await edit.getByRole('textbox', { name: 'Project name' }).fill('Launch complete');
  await edit.getByRole('combobox', { name: 'Status' }).selectOption('done');
  await edit.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('heading', { name: 'Launch complete' })).toBeVisible();
  await expect(page.locator('mat-snack-bar-container').getByText('Project updated.')).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByRole('progressbar', { name: 'Project completion' })).toHaveAttribute(
    'aria-valuenow',
    '50',
  );

  await page.getByRole('button', { name: 'Delete Launch complete' }).click();
  const deletion = page.getByRole('alertdialog', { name: 'Delete Launch complete?' });
  await expect(deletion).toHaveAccessibleDescription(
    "This removes the project from this session. You can't undo this action.",
  );
  await expect(deletion.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await expect(deletion).toHaveAttribute('aria-modal', 'true');
  await deletion.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Launch complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Launch complete' }).click();
  await deletion.getByRole('button', { name: 'Delete project', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Launch complete' })).toHaveCount(0);
  await expect(page.getByText('3 of 3 projects')).toBeVisible();
  await expect(page.getByRole('button', { name: 'New project' })).toBeFocused();
  await expect(page.locator('mat-snack-bar-container').getByText('Project deleted.')).toBeVisible();
  await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  expect(apiCalls).toEqual([]);
  expect(errors).toEqual([]);
});

test('projects direct links, mobile dark mode and session semantics', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('button', { name: 'New project' }).click();
  const dialog = page.getByRole('dialog', { name: 'New project' });
  await expect(dialog.getByRole('textbox', { name: 'Project name' })).toBeFocused();
  await expect
    .poll(async () => {
      const bounds = await dialog.boundingBox();
      return Math.abs((bounds?.x ?? 0) + (bounds?.width ?? 0) / 2 - 160);
    })
    .toBeLessThan(1);
  await dialog.getByRole('textbox', { name: 'Project name' }).fill('Mobile example');
  await dialog.getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByRole('heading', { name: 'Mobile example' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search projects' }).fill('Mobile example');
  await expect(page.getByRole('heading', { name: 'Mobile example' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Mobile example' }).click();
  const deletion = page.getByRole('alertdialog', { name: 'Delete Mobile example?' });
  await expect(deletion.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(deletion).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Mobile example' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mobile example' })).toHaveCount(0);
  await expect(page.getByText('3 of 3 projects')).toBeVisible();
});

test('Projects visibly applies Expressive size, shape, emphasis and reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' });
  await page.goto('/');
  const heading = page.getByRole('heading', { name: 'Projects', exact: true });
  const primary = page.getByRole('button', { name: 'New project' });
  const hero = page.locator('header').filter({ has: heading });
  await expect(hero).toHaveCSS('border-radius', '48px');
  await expect(heading).toHaveCSS('font-weight', '500');
  await expect(primary).toHaveCSS('height', '56px');
  await expect(primary).toHaveCSS('border-radius', '28px');
  await expect(primary).toHaveCSS('transition-duration', '0.35s');
  await expect(primary).toHaveCSS(
    'transition-timing-function',
    'cubic-bezier(0.42, 1.67, 0.21, 0.9)',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(primary).toHaveCSS('transition-duration', '0s');
  await primary.hover();
  await page.mouse.down();
  await expect(primary).toHaveCSS('border-radius', '12px');
  await page.mouse.up();
  await page
    .getByRole('dialog', { name: 'New project' })
    .getByRole('button', { name: 'Cancel' })
    .click();

  await page.evaluate(() => document.documentElement.removeAttribute('data-design'));
  await expect(hero).toHaveCSS('border-radius', '28px');
  await expect(heading).toHaveCSS('font-weight', '400');
  await expect(primary).toHaveCSS('height', '48px');
  await expect(primary).toHaveCSS('border-radius', '9999px');
  await expect(page.getByRole('progressbar', { name: 'Project completion' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const contrast of ['no-preference', 'more'] as const) {
    test(`Delete is contextual and uses error roles in ${colorScheme}, ${contrast}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, contrast, reducedMotion: 'reduce' });
      await page.goto('/');
      const trigger = page.getByRole('button', { name: 'Delete Website refresh' });
      await trigger.click();
      const confirmation = page.getByRole('alertdialog', { name: 'Delete Website refresh?' });
      const action = confirmation.getByRole('button', { name: 'Delete project' });
      const expected = await page.evaluate(() => {
        const sample = document.createElement('span');
        sample.style.backgroundColor = 'var(--mat-sys-error)';
        sample.style.color = 'var(--mat-sys-on-error)';
        document.body.append(sample);
        const colors = {
          background: getComputedStyle(sample).backgroundColor,
          foreground: getComputedStyle(sample).color,
        };
        sample.remove();
        return colors;
      });
      await expect(action).toHaveCSS('background-color', expected.background);
      await expect(action).toHaveCSS('color', expected.foreground);
      await expect(confirmation.getByRole('button', { name: 'Cancel' })).toBeFocused();
      await page.evaluate(() => document.documentElement.removeAttribute('data-design'));
      await expect(action).toHaveCSS('background-color', expected.background);
      await page.keyboard.press('Escape');
      await expect(confirmation).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(page.getByRole('heading', { name: 'Website refresh' })).toBeVisible();
    });
  }
}

test('both empty states guide the next useful action', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'Search projects' });
  await search.fill('no matching name');
  await expect(page.getByRole('heading', { name: 'No matching projects' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  for (const name of ['Website refresh', 'API integration', 'Accessibility review']) {
    await page.getByRole('button', { name: 'Delete ' + name }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete project' }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
    await page.locator('mat-snack-bar-container').getByRole('button', { name: 'Dismiss' }).click();
  }
  await expect(page.getByRole('heading', { name: 'No projects yet' })).toBeVisible();
  await page.getByRole('button', { name: 'Create project' }).click();
  await expect(page.getByRole('dialog', { name: 'New project' })).toBeVisible();
});
