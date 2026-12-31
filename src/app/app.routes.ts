import { inject } from '@angular/core';
import { SESSION_AUTH_CONFIG } from './core/auth/config/session-auth-config';
import type { Routes } from '@angular/router';
import { Shell, type ShellNavigation } from './layout/shell/shell';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    data: {
      navigation: {
        label: 'Project navigation',
        items: [
          { label: 'Overview', path: '/', fragment: 'projects-heading' },
          { label: 'Projects', path: '/', fragment: 'projects-list' },
        ],
      } satisfies ShellNavigation,
    },
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadChildren: () =>
          import('./features/projects/projects.routes').then((m) => m.projectsRoutes),
      },
      {
        path: 'auth',
        canMatch: [() => inject(SESSION_AUTH_CONFIG)?.formRoutes === true],
        loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
      },
      { path: '**', redirectTo: '/' },
    ],
  },
];
