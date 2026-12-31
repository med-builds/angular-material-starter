import type { Routes } from '@angular/router';
import { pageTitle } from '../../core/config/app-identity';
import { provideDesignSystem } from '../../core/design-system/material-defaults';

export const projectsRoutes: Routes = [
  {
    path: '',
    title: pageTitle('Projects'),
    providers: [provideDesignSystem()],
    loadComponent: () => import('./pages/projects-page').then((m) => m.ProjectsPage),
  },
];
