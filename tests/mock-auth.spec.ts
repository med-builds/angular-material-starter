import { test, expect } from '@playwright/test';
import { useProductPreview } from './support/product-preview';

test.beforeEach(async ({ page }) => useProductPreview(page));

const origin = 'http://127.0.0.1:4203';
test('sample sign-in, guarded account, persistent session and logout use actual HTTP', async ({
  page,
}) => {
  await page.goto(origin + '/auth/account');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Demo auth · no real account')).toHaveCount(0);
  await page.getByRole('button', { name: 'Use demo account' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await expect(page.getByText('demo@example.test')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await page.goto(origin + '/auth/account');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
test('registration, email verification, password recovery and repeat login', async ({ page }) => {
  await page.goto(origin + '/auth/register');
  await page.getByLabel('Email address').fill('new@example.test');
  await page.getByLabel('Password', { exact: true }).fill('sample-registration');
  await page.getByLabel('Confirm password').fill('mismatch');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Passwords do not match.')).toBeVisible();
  await page.getByLabel('Confirm password').fill('sample-registration');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Verify email' })).toBeVisible();
  await page.getByRole('button', { name: 'Resend code' }).click();
  await expect(page.getByText('Code refreshed.')).toBeVisible();
  await page.getByLabel('Verification code').fill('000000');
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByRole('alert')).toContainText('Code incorrect');
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByText('Email verified.')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('sample-registration');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Forgot password?' }).click();
  const recovery = page.getByRole('form', { name: 'Forgot password?' });
  await recovery.getByLabel('Email address').fill('new@example.test');
  await recovery.getByRole('button', { name: 'Send code' }).click();
  await expect(page.getByRole('heading', { name: 'Reset password' })).toBeVisible();
  await page.getByLabel('Reset code').fill('123456');
  await page.getByLabel('New password', { exact: true }).fill('sample-new-password');
  await page.getByLabel('Confirm password').fill('sample-new-password');
  await page.getByRole('button', { name: 'Reset password' }).click();
  await expect(page.getByText('Password reset.')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('sample-registration');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(/incorrect/i);
  await page.getByLabel('Password', { exact: true }).fill('sample-new-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
});

test('visual presets never hide the configured account or prevent sign-out', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(origin + '/auth/sign-in');
  await page.getByRole('button', { name: 'Use demo account' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('banner').getByRole('button', { name: 'Sign out' })).toBeVisible();
  const preset = page.getByRole('combobox', { name: 'Application preset' });
  await preset.selectOption('essential');
  await expect(page.getByRole('banner').getByRole('button', { name: 'Sign out' })).toBeVisible();
  await preset.selectOption('content');
  await expect(page.getByRole('link', { name: /My account/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('banner').getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
});
