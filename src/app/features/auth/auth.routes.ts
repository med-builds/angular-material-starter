import { Routes } from '@angular/router';
import { pageTitle } from '../../core/config/app-identity';
import { requireSession } from '../../core/auth/guards/require-session';
import { AuthMode } from './models/auth';

const formPage = () => import('./pages/auth-form/auth-form').then((m) => m.AuthForm);
const formRoute = (path: AuthMode, title: string) => ({
  path,
  title: pageTitle(title),
  data: { mode: path },
  loadComponent: formPage,
});
export const authRoutes: Routes = [
  formRoute('sign-in', 'Sign in'),
  formRoute('register', 'Create account'),
  formRoute('verify-email', 'Verify email'),
  formRoute('forgot-password', 'Forgot password'),
  formRoute('reset-password', 'Reset password'),
  {
    path: 'account',
    title: pageTitle('My account'),
    canActivate: [requireSession],
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
  },
  { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
  { path: '**', redirectTo: 'sign-in' },
];
