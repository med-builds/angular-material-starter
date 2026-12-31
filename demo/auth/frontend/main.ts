// Alternate demo entry. Default builds never import this file.
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../../src/app/app';
import { routes } from '../../../src/app/app.routes';
import { configureApplication } from '../../../src/app/core/config/application-config';
import { Shell } from '../../../src/app/layout/shell/shell';
import { DemoPreview } from './demo-preview';
import { providePresetPreview } from '../../../src/app/layout/preset-control/provide-preset-preview';
import { provideSessionAuth } from '../../../src/app/core/auth/config/session-auth-config';

const config = configureApplication([
  {
    path: 'patterns',
    component: Shell,
    data: { layout: 'workspace' },
    loadChildren: () => import('../../patterns/patterns.routes').then((m) => m.patternsRoutes),
  },
  ...routes,
]);

bootstrapApplication(App, {
  providers: [
    ...config.providers,
    providePresetPreview(DemoPreview),
    provideSessionAuth({
      formRoutes: true,
      sampleAccount: true,
      loadAccount: () =>
        import('../../../src/app/layout/account/account-control').then((m) => m.AccountControl),
    }),
  ],
}).catch(console.error);
