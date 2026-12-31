// Alternate demo entry. Default builds never import this file.
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../../src/app/app';
import { appConfig } from '../../../src/app/app.config';
import { PRESET_PREVIEW, applyStarterPreset } from '../../../src/app/core/presets/starter-preset';
import { PresetControl } from '../../../src/app/layout/preset-control/preset-control';
import { provideSessionAuth } from '../../../src/app/core/auth/config/session-auth-config';

applyStarterPreset(document, 'product');
bootstrapApplication(App, {
  providers: [
    ...appConfig.providers,
    { provide: PRESET_PREVIEW, useValue: PresetControl },
    provideSessionAuth({
      formRoutes: true,
      sampleAccount: true,
      loadAccount: () =>
        import('../../../src/app/layout/account/account-control').then((m) => m.AccountControl),
    }),
  ],
}).catch(console.error);
