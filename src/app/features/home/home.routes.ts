import { Routes } from '@angular/router';

export const homeRoutes: Routes = [
  {
    path: '',
    title: 'Home | Starter',
    loadComponent: () => import('./pages/home-page').then((m) => m.HomePage),
  },
];
