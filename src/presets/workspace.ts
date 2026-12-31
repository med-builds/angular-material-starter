import { signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../app/app';
import { appConfig } from '../app/app.config';
import { provideSessionAuth } from '../app/core/auth/config/session-auth-config';
import { type Appearance, applyAppearance } from '../app/core/design-system/appearance';
import {
  STARTER_PRESET,
  type StarterPreset,
  applyStarterPreset,
} from '../app/core/presets/starter-preset';

export function bootstrapWorkspace(
  preset: 'business' | 'product' | 'intelligence',
  appearance: Appearance,
): void {
  applyStarterPreset(document, preset);
  applyAppearance(document, appearance);
  bootstrapApplication(App, {
    providers: [
      ...appConfig.providers,
      { provide: STARTER_PRESET, useValue: signal<StarterPreset>(preset) },
      // Real same-origin BFF only. No imports from the mock adapter.
      provideSessionAuth({
        loadAccount: () =>
          import('../app/layout/account/account-control').then((m) => m.AccountControl),
      }),
    ],
  }).catch(console.error);
}
