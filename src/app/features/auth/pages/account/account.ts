import { Component, Injector, afterNextRender, inject, viewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../../../core/auth/data-access/auth-session';
@Component({
  selector: 'app-account',
  imports: [MatButton, RouterLink],
  template: `
    <section
      class="design-touch-actions mx-auto max-w-md rounded-xl bg-surface-container-low p-4 medium:p-8"
    >
      <h1 tabindex="-1" data-route-focus class="type-headline-md-emphasized">My account</h1>
      @let state = auth.state();
      @switch (state.kind) {
        @case ('authenticated') {
          <dl class="mt-6 space-y-4">
            <div>
              <dt class="type-label-md text-on-surface-variant">Name</dt>
              <dd class="type-title-md break-words">{{ state.user.displayName }}</dd>
            </div>
            @if (state.user.email) {
              <div>
                <dt class="type-label-md text-on-surface-variant">Email</dt>
                <dd class="type-body-lg break-all">{{ state.user.email }}</dd>
              </div>
            }
          </dl>
          <div class="mt-6 flex flex-wrap gap-2">
            <a
              matButton="outlined"
              routerLink="/auth/forgot-password"
              [state]="{ email: state.user.email }"
              >Reset password</a
            >
            <button #logout matButton="filled" type="button" (click)="signOut()">Sign out</button>
          </div>
        }
        @case ('loading') {
          <p role="status" class="mt-4">Checking session…</p>
        }
        @default {
          <a matButton routerLink="/auth/sign-in">Sign in again</a>
        }
      }
      @if (auth.signOutFailed()) {
        <p role="alert" class="mt-4 text-error">Sign-out could not be confirmed. Try again.</p>
      }
      <a matButton class="mt-4" routerLink="/">Back to home</a>
    </section>
  `,
})
export class Account {
  protected readonly auth = inject(AuthSession);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly logoutButton = viewChild<MatButton>('logout');
  protected async signOut(): Promise<void> {
    if (await this.auth.signOut()) await this.router.navigateByUrl('/', { replaceUrl: true });
    else
      afterNextRender(() => this.logoutButton()?.focus(), {
        injector: this.injector,
      });
  }
}
