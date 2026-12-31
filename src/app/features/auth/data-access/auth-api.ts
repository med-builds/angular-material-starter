import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { AuthInput, AuthMode } from '../models/auth';

@Service()
export class AuthApi {
  private readonly http = inject(HttpClient);

  submit(mode: AuthMode, { email, password, code }: AuthInput): Promise<void> {
    const body =
      mode === 'sign-in' || mode === 'register'
        ? { email, password }
        : mode === 'verify-email'
          ? { email, code }
          : mode === 'forgot-password'
            ? { email }
            : { email, code, password };
    return this.post(mode === 'sign-in' ? 'login' : mode, body);
  }

  resend(mode: AuthMode, email: string): Promise<void> {
    return this.post(mode === 'verify-email' ? 'resend-verification' : 'forgot-password', {
      email,
    });
  }

  private post(action: string, body: object): Promise<void> {
    return firstValueFrom(
      this.http.post<void>('/api/auth/' + action, body, {
        timeout: 10_000,
        cache: 'no-store',
        credentials: 'same-origin',
        mode: 'same-origin',
        redirect: 'error',
      }),
    );
  }
}

export function authError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 400:
        return 'Check your details.';
      case 401:
        return 'Incorrect email or password.';
      case 403:
        return 'Request blocked. Reload and retry.';
      case 409:
        return 'Account exists or request expired.';
      case 422:
        return 'Code incorrect or expired.';
      default:
        break;
    }
  }
  return 'Request failed. Try again.';
}
