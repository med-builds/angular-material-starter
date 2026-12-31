// Test-only enabled auth entry. Never included in the public deployment.
import { Component, provideBrowserGlobalErrorListeners, signal } from '@angular/core';
import { applyAppearance } from '../../../src/app/core/design-system/appearance';
import {
  STARTER_PRESET,
  type StarterPreset,
  applyStarterPreset,
} from '../../../src/app/core/presets/starter-preset';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterLink, type Routes } from '@angular/router';
import { App } from '../../../src/app/app';
import { provideSessionAuth } from '../../../src/app/core/auth/config/session-auth-config';
import { requireSession } from '../../../src/app/core/auth/guards/require-session';
import { Shell } from '../../../src/app/layout/shell/shell';

@Component({
  selector: 'app-auth-probe-home',
  imports: [RouterLink],
  template: `
    <h1 class="type-headline-md">Auth contract fixture</h1>
    <a routerLink="/protected" class="type-body-md text-primary">Protected example</a>
  `,
})
class AuthProbeHome {}

@Component({
  selector: 'app-auth-probe-protected',
  template: `<h1 class="type-headline-md">Protected example</h1>`,
})
class AuthProbeProtected {}

const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', pathMatch: 'full', component: AuthProbeHome },
      { path: 'protected', canActivate: [requireSession], component: AuthProbeProtected },
      { path: '**', redirectTo: '/' },
    ],
  },
];

applyStarterPreset(document, 'product');
applyAppearance(document, 'expressive');
bootstrapApplication(App, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: STARTER_PRESET, useValue: signal<StarterPreset>('product') },
    provideSessionAuth({
      loadAccount: () =>
        import('../../../src/app/layout/account/account-control').then((m) => m.AccountControl),
    }),
    provideRouter(routes),
  ],
}).catch(console.error);
