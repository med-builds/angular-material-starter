import { Component, Injector, afterNextRender, inject, viewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../../../core/auth/data-access/auth-session';
@Component({
  selector: 'app-account',
  imports: [MatButton, RouterLink],
  template: `
    <section
      class="design-touch-actions mx-auto grid max-w-sm gap-5 medium:pt-8 business:max-w-md essential:max-w-sm product:expanded:mt-4 product:expanded:max-w-none product:expanded:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] product:expanded:gap-6 product:expanded:pt-0 product:large:mt-10 product:large:gap-10"
    >
      <header
        class="min-w-0 business:border-b business:border-outline-variant business:pb-5 product:expanded:flex product:expanded:flex-col product:expanded:justify-center product:expanded:rounded-2xl product:expanded:bg-primary-container product:expanded:p-8 product:expanded:text-on-primary-container product:large:p-10"
      >
        <h1
          tabindex="-1"
          data-route-focus
          class="type-headline-lg-emphasized product:expanded:type-display-md-emphasized product:large:type-display-lg-emphasized"
        >
          My account
        </h1>
      </header>
      <div
        class="min-w-0 product:expanded:flex product:expanded:flex-col product:expanded:justify-center product:expanded:py-8 product:expanded:px-4 product:large:px-12"
      >
        @let state = auth.state();
        @switch (state.kind) {
          @case ('authenticated') {
            <dl class="space-y-4">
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
            <div class="mt-6 flex flex-col gap-2">
              <a
                matButton="outlined"
                routerLink="/auth/forgot-password"
                [state]="{ email: state.user.email }"
                >Reset password</a
              >
              <button
                #logout
                matButton="filled"
                class="design-primary-action"
                type="button"
                (click)="signOut()"
              >
                Sign out
              </button>
            </div>
          }
          @case ('loading') {
            <p role="status" class="mt-4">Checking account…</p>
          }
          @default {
            <a matButton routerLink="/auth/sign-in">Sign in again</a>
          }
        }
        @if (auth.signOutFailed()) {
          <p role="alert" class="mt-4 text-error">Could not confirm sign-out. Try again.</p>
        }
      </div>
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
