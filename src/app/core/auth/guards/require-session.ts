import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map, take } from 'rxjs';
import { SESSION_AUTH_CONFIG } from '../config/session-auth-config';
import { AuthSession } from '../data-access/auth-session';

// Apply to protected feature routes only. Keep the public sign-in destination
// unguarded. Spring Security must authorize every protected API independently.
export const requireSession: CanActivateFn = () => {
  const router = inject(Router);
  if (!inject(SESSION_AUTH_CONFIG)) return router.createUrlTree(['/']);

  const auth = inject(AuthSession);
  auth.refresh();
  // Read the current signal (not a previous emission from the bridge) after
  // revalidation so expired or unavailable sessions never grant route access.
  return auth.stateChanges.pipe(
    filter(() => auth.state().kind !== 'loading'),
    take(1),
    map(() => (auth.state().kind === 'authenticated' ? true : router.createUrlTree(['/']))),
  );
};
