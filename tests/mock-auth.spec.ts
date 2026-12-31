import { test, expect } from '@playwright/test';

const origin = 'http://127.0.0.1:4203';
test('sample sign-in, guarded account, persistent session and logout use actual HTTP', async ({
  page,
}) => {
  await page.goto(origin + '/auth/account');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByText('Demo auth · no real account')).toHaveCount(0);
  await page.getByRole('button', { name: 'Use sample account' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await expect(page.getByText('demo@example.test')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await page.getByRole('main').getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
  await page.goto(origin + '/auth/account');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'Verify your email' })).toBeVisible();
  await page.getByRole('button', { name: 'Resend code' }).click();
  await expect(page.getByText('Sample code refreshed. Use 123456.')).toBeVisible();
  await page.getByLabel('Verification code').fill('000000');
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByRole('alert')).toContainText('code is incorrect');
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByText('Email verified. You can now sign in.')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('sample-registration');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Forgot password?' }).click();
  await page.getByLabel('Email address').fill('new@example.test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Choose a new password' })).toBeVisible();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByLabel('New password', { exact: true }).fill('sample-new-password');
  await page.getByLabel('Confirm password').fill('sample-new-password');
  await page.getByRole('button', { name: 'Reset password' }).click();
  await expect(page.getByText('Password reset. Sign in with your new password.')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill('sample-registration');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('incorrect');
  await page.getByLabel('Password', { exact: true }).fill('sample-new-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
});
