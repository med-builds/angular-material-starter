import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom, map, take } from 'rxjs';
import { SESSION_AUTH_CONFIG, sessionAuthEndpoints } from '../config/session-auth-config';
import { type AuthState, parseSession } from '../models/session';

const REQUEST_TIMEOUT = 10_000;

@Service()
export class AuthSession {
  private readonly enabled = inject(SESSION_AUTH_CONFIG) !== null;
  private readonly http = inject(HttpClient);
  private readonly session = httpResource(
    () =>
      this.enabled
        ? {
            url: sessionAuthEndpoints.session,
            timeout: REQUEST_TIMEOUT,
            cache: 'no-store',
            credentials: 'same-origin',
            mode: 'same-origin',
            redirect: 'error',
            transferCache: false,
          }
        : undefined,
    { parse: parseSession },
  );
  private readonly logoutPending = signal(false);
  private readonly logoutFailed = signal(false);

  readonly signingOut = this.logoutPending.asReadonly();
  readonly signOutFailed = this.logoutFailed.asReadonly();
  readonly state = computed<AuthState>(() => {
    if (!this.enabled) return { kind: 'disabled' };
    if (this.logoutPending() || this.session.isLoading()) return { kind: 'loading' };
    const error = this.session.error();
    if (error) {
      return {
        kind:
          error instanceof HttpErrorResponse && error.status === 401 ? 'anonymous' : 'unavailable',
      };
    }
    if (!this.session.hasValue()) return { kind: 'loading' };
    const response = this.session.value();
    return response.authenticated
      ? { kind: 'authenticated', user: response.user }
      : { kind: 'anonymous' };
  });

  // One bridge for route guards; ordinary components read the signal directly.
  readonly stateChanges = toObservable(this.state);

  refresh(): void {
    if (!this.enabled || this.logoutPending() || this.session.isLoading()) return;
    this.logoutFailed.set(false);
    this.session.reload();
  }

  whenSettled(): Promise<AuthState> {
    return firstValueFrom(
      this.stateChanges.pipe(
        filter(() => this.state().kind !== 'loading'),
        take(1),
        map(() => this.state()),
      ),
    );
  }

  async signOut(): Promise<boolean> {
    if (this.state().kind !== 'authenticated' || this.logoutPending()) return false;
    this.logoutFailed.set(false);
    this.logoutPending.set(true);
    try {
      // Relative same-origin POST; Angular's built-in XSRF support attaches
      // X-XSRF-TOKEN. The server invalidates the HttpOnly session cookie.
      const response = await firstValueFrom(
        this.http.post<void>(sessionAuthEndpoints.logout, null, {
          observe: 'response',
          timeout: REQUEST_TIMEOUT,
          credentials: 'same-origin',
          mode: 'same-origin',
          redirect: 'error',
        }),
      );
      if (response.status !== 204) throw new Error('Unexpected sign-out response');
    } catch {
      // The session endpoint, not a local flag, determines the outcome.
    } finally {
      // Always re-read the server's session and fresh CSRF cookie; a network
      // failure does not prove a session was closed or remains valid.
      this.session.reload();
      this.logoutPending.set(false);
    }

    const remaining = await this.whenSettled();
    const signedOut = remaining.kind === 'anonymous';
    this.logoutFailed.set(!signedOut);
    return signedOut;
  }
}
