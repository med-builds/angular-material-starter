import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router } from '@angular/router';
import { sessionAuthEndpoints } from '../../core/auth/config/session-auth-config';
import { AuthSession } from '../../core/auth/data-access/auth-session';

@Component({
  selector: 'app-account-control',
  imports: [MatButton],
  host: { class: 'block min-w-0' },
  template: `
    <section aria-label="Account" class="space-y-1">
      @let state = auth.state();
      @switch (state.kind) {
        @case ('loading') {
          <p role="status" class="type-body-sm text-on-surface-variant">
            {{ auth.signingOut() ? 'Signing out…' : 'Checking session…' }}
          </p>
        }
        @case ('anonymous') {
          <a matButton="filled" [href]="loginUrl" class="design-primary-action">Sign in</a>
        }
        @case ('authenticated') {
          <div class="flex flex-wrap items-center justify-end gap-2">
            <span class="max-w-40 truncate type-label-lg" [attr.title]="state.user.displayName">
              {{ state.user.displayName }}
            </span>
            <button matButton="tonal" type="button" (click)="signOut()">Sign out</button>
          </div>
        }
        @case ('unavailable') {
          <div class="flex flex-wrap items-center justify-end gap-2">
            <p role="status" class="type-body-sm text-on-surface-variant">Session unavailable</p>
            <button matButton type="button" (click)="auth.refresh()">Retry</button>
          </div>
        }
      }
      @if (auth.signOutFailed()) {
        <p role="alert" class="type-body-sm text-error">
          Sign-out could not be confirmed. Check your session and try again.
        </p>
      }
    </section>
  `,
})
export class AccountControl {
  protected readonly auth = inject(AuthSession);
  private readonly router = inject(Router);
  protected readonly loginUrl = sessionAuthEndpoints.login;

  protected async signOut(): Promise<void> {
    if (await this.auth.signOut()) await this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
