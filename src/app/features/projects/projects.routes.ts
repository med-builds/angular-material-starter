import { Routes } from '@angular/router';
import { provideDesignSystem } from '../../core/design-system/material-defaults';

export const projectsRoutes: Routes = [
  {
    path: '',
    title: 'Projects | Starter',
    providers: [provideDesignSystem()],
    loadComponent: () => import('./pages/projects-page').then((m) => m.ProjectsPage),
  },
];
