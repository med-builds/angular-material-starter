import type { Routes } from '@angular/router';
import { pageTitle } from '../../core/config/app-identity';
import { requireSession } from '../../core/auth/guards/require-session';
import { authCopy, type AuthMode } from './models/auth';

const formPage = () => import('./pages/auth-form/auth-form').then((m) => m.AuthForm);
const formRoute = (path: AuthMode) => ({
  path,
  title: pageTitle(authCopy[path].title),
  data: { mode: path },
  loadComponent: formPage,
});
export const authRoutes: Routes = [
  formRoute('sign-in'),
  formRoute('register'),
  formRoute('verify-email'),
  formRoute('forgot-password'),
  formRoute('reset-password'),
  {
    path: 'account',
    title: pageTitle('My account'),
    canActivate: [requireSession],
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
  },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  { path: '**', redirectTo: 'sign-in' },
];
