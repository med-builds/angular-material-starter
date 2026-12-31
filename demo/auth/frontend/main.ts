// Alternate demo entry. Default builds never import this file.
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../../src/app/app';
import { appConfig } from '../../../src/app/app.config';
import { provideSessionAuth } from '../../../src/app/core/auth/config/session-auth-config';

bootstrapApplication(App, {
  providers: [
    ...appConfig.providers,
    provideSessionAuth({
      loadAccount: () => import('./demo-account/demo-account').then((m) => m.DemoAccount),
    }),
  ],
}).catch(console.error);
