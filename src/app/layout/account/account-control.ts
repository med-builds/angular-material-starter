import { Component, Injector, afterNextRender, inject, viewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import {
  SESSION_AUTH_CONFIG,
  sessionAuthEndpoints,
} from '../../core/auth/config/session-auth-config';
import { AuthSession } from '../../core/auth/data-access/auth-session';

@Component({
  selector: 'app-account-control',
  imports: [MatButton, RouterLink],
  host: { class: 'block min-w-0' },
  template: `
    <section aria-label="Account" class="design-touch-actions space-y-1">
      @let state = auth.state();
      @switch (state.kind) {
        @case ('loading') {
          <p role="status" class="type-body-sm text-on-surface-variant">
            {{ auth.signingOut() ? 'Signing out…' : 'Checking session…' }}
          </p>
        }
        @case ('anonymous') {
          @if (formRoutes) {
            <a #signIn matButton="filled" routerLink="/auth/sign-in" class="design-primary-action"
              >Sign in</a
            >
          } @else {
            <a #signIn matButton="filled" [href]="loginUrl" class="design-primary-action"
              >Sign in</a
            >
          }
        }
        @case ('authenticated') {
          <div class="flex flex-wrap items-center justify-end gap-2">
            @if (formRoutes) {
              <a
                matButton
                routerLink="/auth/account"
                [attr.aria-label]="'My account: ' + state.user.displayName"
                class="max-w-full break-words"
                >{{ state.user.displayName }}</a
              >
            } @else {
              <span class="max-w-40 truncate type-label-lg" [attr.title]="state.user.displayName">{{
                state.user.displayName
              }}</span>
            }
            <button #logout matButton="tonal" type="button" (click)="signOut()">Sign out</button>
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
  private readonly injector = inject(Injector);
  private readonly signInLink = viewChild<MatButton>('signIn');
  private readonly logoutButton = viewChild<MatButton>('logout');
  protected readonly formRoutes = inject(SESSION_AUTH_CONFIG)?.formRoutes;
  protected readonly loginUrl = sessionAuthEndpoints.login;

  protected async signOut(): Promise<void> {
    const signedOut = await this.auth.signOut();
    if (signedOut && (await this.router.navigateByUrl('/', { replaceUrl: true }))) return;
    afterNextRender(() => (signedOut ? this.signInLink() : this.logoutButton())?.focus(), {
      injector: this.injector,
    });
  }
}
