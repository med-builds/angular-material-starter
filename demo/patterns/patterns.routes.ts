import type { Routes } from '@angular/router';
import { provideDesignSystem } from '../../src/app/core/design-system/material-defaults';
import { pageTitle } from '../../src/app/core/config/app-identity';

export const patternsRoutes: Routes = [
  {
    path: '',
    title: pageTitle('App patterns'),
    providers: [provideDesignSystem()],
    loadComponent: () => import('./patterns-page').then((m) => m.PatternsPage),
  },
];
