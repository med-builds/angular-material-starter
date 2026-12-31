// Alternate demo entry. Default builds never import this file.
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../../src/app/app';
import { appConfig } from '../../../src/app/app.config';
import { providePresetPreview } from '../../../src/app/layout/preset-control/provide-preset-preview';
import { provideSessionAuth } from '../../../src/app/core/auth/config/session-auth-config';

bootstrapApplication(App, {
  providers: [
    ...appConfig.providers,
    providePresetPreview(),
    provideSessionAuth({
      formRoutes: true,
      sampleAccount: true,
      loadAccount: () =>
        import('../../../src/app/layout/account/account-control').then((m) => m.AccountControl),
    }),
  ],
}).catch(console.error);
