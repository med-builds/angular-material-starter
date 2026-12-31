import type { Page } from '@playwright/test';
import { previewPreferencesKey } from '../../src/app/core/config/app-identity';

/** Behavior tests use a known preset, independent of an adopter's defaults. */
export async function useProductPreview(page: Page): Promise<void> {
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(
        key,
        JSON.stringify({
          preset: 'product',
          appearance: 'expressive',
          theme: 'system',
          energy: false,
        }),
      );
    }
  }, previewPreferencesKey);
}
