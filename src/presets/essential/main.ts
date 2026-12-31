import { signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../app/app';
import { configureApplication } from '../../app/core/config/application-config';
import { pageTitle } from '../../app/core/config/app-identity';
import { applyAppearance } from '../../app/core/design-system/appearance';
import {
  STARTER_PRESET,
  type StarterPreset,
  applyStarterPreset,
} from '../../app/core/presets/starter-preset';
import { Shell } from '../../app/layout/shell/shell';

applyStarterPreset(document, 'essential');
applyAppearance(document, 'standard');
const config = configureApplication([
  {
    path: '',
    component: Shell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: pageTitle('Home'),
        loadComponent: () =>
          import('../../app/features/home/pages/home-page').then((m) => m.HomePage),
      },
      { path: '**', redirectTo: '/' },
    ],
  },
]);
bootstrapApplication(App, {
  providers: [
    ...config.providers,
    { provide: STARTER_PRESET, useValue: signal<StarterPreset>('essential') },
  ],
}).catch(console.error);
