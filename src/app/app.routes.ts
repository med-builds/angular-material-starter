import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Overview | Material Starter',
    loadComponent: () => import('./features/overview/overview').then((m) => m.Overview),
  },
  {
    path: 'foundations',
    title: 'Foundations | Material Starter',
    loadComponent: () => import('./features/foundations/foundations').then((m) => m.Foundations),
  },
  {
    path: 'actions',
    title: 'Actions | Material Starter',
    loadComponent: () => import('./features/actions/actions').then((m) => m.Actions),
  },
  {
    path: 'forms',
    title: 'Forms | Material Starter',
    loadComponent: () => import('./features/forms/forms').then((m) => m.Forms),
  },
  {
    path: 'layout',
    title: 'Layout and navigation | Material Starter',
    loadComponent: () => import('./features/layout/layout').then((m) => m.Layout),
  },
  {
    path: 'data',
    title: 'Data display | Material Starter',
    loadComponent: () => import('./features/data/data').then((m) => m.Data),
  },
  {
    path: 'feedback',
    title: 'Feedback and overlays | Material Starter',
    loadComponent: () => import('./features/feedback/feedback').then((m) => m.Feedback),
  },
  { path: '**', redirectTo: '' },
];
