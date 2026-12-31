import AxeBuilder from '@axe-core/playwright';
import { useProductPreview } from './support/product-preview';
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => useProductPreview(page));

const origin = 'http://127.0.0.1:4203';
const routes = ['sign-in', 'register', 'verify-email', 'forgot-password', 'reset-password'];
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Scan the settled Material state, not the transient opacity of
    // a newly displayed error or state-layer animation.
    await Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.playState === 'running' &&
            animation.effect?.getComputedTiming().endTime !== Infinity,
        )
        .map((animation) => animation.finished),
    );
  });
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(
    results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
  ).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
async function authPage(page: Page, path: string) {
  await page.goto(origin + '/auth/' + path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('form')).toBeVisible();
}

for (const mode of [
  { width: 320, height: 667, colorScheme: 'light', contrast: 'no-preference' },
  { width: 390, height: 844, colorScheme: 'dark', contrast: 'more' },
  { width: 1280, height: 800, colorScheme: 'light', contrast: 'more' },
  { width: 1280, height: 800, colorScheme: 'dark', contrast: 'no-preference' },
] as const) {
  test(`auth pages: ${mode.width}px ${mode.colorScheme} / ${mode.contrast}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: mode.width, height: mode.height });
    await page.emulateMedia({
      colorScheme: mode.colorScheme,
      contrast: mode.contrast,
      reducedMotion: 'reduce',
    });
    for (const route of routes) {
      await authPage(page, route);
      await scan(page);
      // All visible auth actions, not just Material's invisible hit region,
      // have a 48px minimum and remain within the viewport horizontally.
      for (const action of await page.getByRole('main').locator('button, a').all()) {
        const rect = await action.boundingBox();
        expect(rect?.height).toBeGreaterThanOrEqual(48);
        expect(rect?.width).toBeGreaterThanOrEqual(48);
      }
    }
    await authPage(page, 'sign-in');
    await page.getByRole('button', { name: 'Use demo account' }).click();
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByRole('link', { name: /My account/ })).toBeVisible();
    await page.getByRole('link', { name: /My account/ }).click();
    await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
    await scan(page);
  });
}

test('keyboard navigation focuses destination heading and invalid controls; errors are described', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin);
  const link = page.getByRole('link', { name: 'Sign in', exact: true });
  await link.focus();
  await page.keyboard.press('Enter');
  const heading = page.getByRole('heading', { name: 'Sign in' });
  await expect(heading).toBeFocused();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);
  const email = page.getByLabel('Email address');
  const password = page.getByLabel('Password', { exact: true });
  await expect(email).toHaveAttribute('type', 'email');
  await expect(email).toHaveAttribute('inputmode', 'email');
  await expect(email).toHaveAttribute('autocapitalize', 'none');
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  const describedBy = await email.getAttribute('aria-describedby');
  expect(describedBy).toBeTruthy();
  expect(
    await page.evaluate(
      (id) =>
        id
          ?.split(' ')
          .some((i) => document.getElementById(i)?.textContent?.includes('Email is required.')),
      describedBy,
    ),
  ).toBe(true);
  await scan(page);
  await email.fill('demo@example.test');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(password).toBeFocused();
  await password.fill('wrong-password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(page.getByRole('button', { name: 'Hide password' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(/incorrect/i);
  await expect(password).toBeFocused();
  await page.getByRole('link', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Create account' })).toBeFocused();
  await expect(page.getByLabel('Email address')).toHaveValue('demo@example.test');
});

test('one-time code is a pasteable single input, with sample autofill and recoverable errors', async ({
  page,
}) => {
  await authPage(page, 'verify-email');
  const code = page.getByLabel('Verification code');
  await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(code).toHaveAttribute('inputmode', 'numeric');
  await page.getByRole('button', { name: 'Use code 123456' }).click();
  await expect(code).toHaveValue('123456');
  await expect(code).toBeFocused();
  await page.getByLabel('Email address').fill('new@example.test');
  await code.fill('000000');
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByRole('alert')).toContainText(/incorrect/i);
  await expect(code).toBeFocused();
  await scan(page);
});

test('text enlargement preserves reflow and all registration labels and actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 800 });
  await authPage(page, 'register');
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const label of ['Email address', 'Password', 'Confirm password']) {
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
});

test('forced colors and keyboard focus remain usable, including after logout', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.setViewportSize({ width: 320, height: 667 });
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await authPage(page, 'sign-in');
  const action = page.getByRole('button', { name: 'Use demo account' });
  await action.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Email address')).toBeFocused();
  // Traverse controls using only keyboard; focused elements must scroll into view.
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    const visible = await page.evaluate(() => {
      const r = document.activeElement?.getBoundingClientRect();
      return !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    expect(visible).toBe(true);
  }
  await scan(page);
  await page.getByRole('button', { name: 'Sign in', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeFocused();
  expect(pageErrors).toEqual([]);
});

test('auth layout adapts to expanded windows and Expressive falls back to baseline tokens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 839, height: 800 });
  await authPage(page, 'sign-in');
  const section = page.locator('app-auth-form > section');
  await expect(section).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px$/);
  await page.setViewportSize({ width: 840, height: 800 });
  await expect(section).toHaveCSS('grid-template-columns', /^\d+(?:\.\d+)?px \d+(?:\.\d+)?px$/);
  const lead = section.locator('header');
  await expect(lead).toHaveCSS('border-top-left-radius', '48px');
  const primary = page.getByRole('button', { name: 'Sign in', exact: true });
  await expect(primary).toHaveCSS('height', '56px');
  await page.evaluate(() => document.documentElement.removeAttribute('data-design'));
  await expect(lead).toHaveCSS('border-top-left-radius', '28px');
  await expect(primary).toHaveCSS('height', '48px');
  await scan(page);
});

test('native Material submission progress keeps the action named and prevents duplicate requests', async ({
  page,
}) => {
  await authPage(page, 'sign-in');
  await page.getByRole('button', { name: 'Use demo account' }).click();
  let requests = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/auth/login', async (route) => {
    requests++;
    await gate;
    await route.continue();
  });
  const button = page.getByRole('button', { name: 'Sign in', exact: true });
  await button.click();
  try {
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button.locator('mat-spinner')).toBeVisible();
    await expect(page.getByRole('form')).toHaveAttribute('aria-busy', 'true');
    await button.focus();
    await page.keyboard.press('Enter');
    expect(requests).toBe(1);
  } finally {
    release();
  }
  await expect(page.getByRole('link', { name: /My account/ })).toBeVisible();
});
