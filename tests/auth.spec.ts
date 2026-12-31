import { expect, test } from '@playwright/test';

const fixture = 'http://127.0.0.1:4202';
const sessionUser = { id: 'fixture-user', displayName: 'Fixture user', roles: ['USER'] };
const authenticated = { authenticated: true, user: sessionUser };

test('auth stays disabled in the standalone app even with stored values', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/auth/')) requests.push(request.url());
  });
  await page.addInitScript(() => localStorage.setItem('access_token', 'not-an-auth-session'));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Account' })).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('server-confirmed identity enables protected navigation and XSRF logout', async ({
  page,
  context,
}) => {
  let loggedIn = true;
  let sessionReads = 0;
  let logoutCount = 0;
  await context.addCookies([{ name: 'XSRF-TOKEN', value: 'test-csrf-token', url: fixture }]);
  await page.route(fixture + '/api/auth/session', async (route) => {
    sessionReads++;
    await route.fulfill({ json: loggedIn ? authenticated : { authenticated: false } });
  });
  await page.route(fixture + '/api/auth/logout', async (route) => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers()['x-xsrf-token']).toBe('test-csrf-token');
    expect(route.request().headers()['authorization']).toBeUndefined();
    logoutCount++;
    loggedIn = false;
    await route.fulfill({ status: 204 });
  });
  await page.goto(fixture);
  await expect(page.getByText('Fixture user', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Protected example' }).click();
  await expect(page.getByRole('heading', { name: 'Protected example' })).toBeVisible();
  expect(sessionReads).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  expect(logoutCount).toBe(1);
  await expect(page).toHaveURL(fixture + '/');
  await expect(page.getByRole('heading', { name: 'Auth contract fixture' })).toBeVisible();
  // The backend would reject protected data immediately. New protected route
  // navigation must also be blocked after the session is gone.
  await page.goto(fixture + '/protected');
  await expect(page).toHaveURL(fixture + '/');
  await expect(page.getByRole('heading', { name: 'Auth contract fixture' })).toBeVisible();
});

test('anonymous and unavailable sessions are not treated as authenticated', async ({ page }) => {
  let status = 503;
  await page.route(fixture + '/api/auth/session', async (route) => {
    if (status === 503) await route.fulfill({ status: 503 });
    else await route.fulfill({ json: { authenticated: false } });
  });
  await page.goto(fixture + '/protected');
  await expect(page).toHaveURL(fixture + '/');
  await expect(page.getByText('Session unavailable')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveCount(0);
  status = 200;
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/api/auth/login',
  );
});

test('a failed logout does not display a false signed-out state', async ({ page }) => {
  await page.route(fixture + '/api/auth/session', (route) =>
    route.fulfill({ json: authenticated }),
  );
  await page.route(fixture + '/api/auth/logout', (route) => route.fulfill({ status: 403 }));
  await page.goto(fixture);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'Sign-out could not be confirmed. Check your session and try again.',
  );
  await expect(page.getByText('Fixture user', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveCount(0);
});

test('expired cached sessions cannot enter a newly protected route', async ({ page }) => {
  let expired = false;
  await page.route(fixture + '/api/auth/session', async (route) => {
    if (expired) await route.fulfill({ status: 401 });
    else await route.fulfill({ json: authenticated });
  });
  await page.goto(fixture);
  await expect(page.getByText('Fixture user', { exact: true })).toBeVisible();
  expired = true;
  await page.getByRole('link', { name: 'Protected example' }).click();
  await expect(page).toHaveURL(fixture + '/');
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Protected example' })).toHaveCount(0);
});

test('same-origin login navigation and account control work on mobile with either preset', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more', reducedMotion: 'reduce' });
  let loggedIn = false;
  let loginRequests = 0;
  await page.route(fixture + '/api/auth/session', (route) =>
    route.fulfill({ json: loggedIn ? authenticated : { authenticated: false } }),
  );
  // Verify the browser navigation to the backend entry point. The real
  // identity-provider redirect and callback belong to the backend; WebKit
  // cannot fulfill redirect codes via Playwright's route interception.
  await page.route(fixture + '/api/auth/login', async (route) => {
    expect(route.request().method()).toBe('GET');
    expect(route.request().isNavigationRequest()).toBe(true);
    loginRequests++;
    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<p>Test backend sign-in handoff</p>',
    });
  });
  await page.goto(fixture);
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.evaluate(() => document.documentElement.removeAttribute('data-design'));
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveCSS('height', '48px');
  await page.getByRole('link', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(fixture + '/api/auth/login');
  expect(loginRequests).toBe(1);
  // Only test code simulates the return from an authenticated backend.
  loggedIn = true;
  await page.goto(fixture);
  await expect(page.getByText('Fixture user', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});
