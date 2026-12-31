import { NgComponentOutlet } from '@angular/common';
import { Component, Type, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SESSION_AUTH_CONFIG } from '../../core/auth/config/session-auth-config';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, NgComponentOutlet],
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
      (click)="$event.preventDefault(); main.focus()"
      >Skip to main content</a
    >
    <header>
      <div class="mx-auto flex min-h-16 max-w-4xl items-center justify-between gap-4 px-6">
        <span class="type-title-lg text-on-surface">Starter</span>
        @if (accountLoader) {
          @if (account(); as control) {
            <ng-container *ngComponentOutlet="control" />
          } @else if (accountLoadFailed()) {
            <p role="alert" class="type-body-sm text-error">
              Account UI unavailable. Reload to retry.
            </p>
          } @else {
            <p role="status" class="type-body-sm text-on-surface-variant">Loading account…</p>
          }
        }
      </div>
    </header>
    <main
      #main
      id="main-content"
      tabindex="-1"
      class="mx-auto max-w-4xl bg-surface p-6 text-on-surface"
    >
      <router-outlet (activate)="focusPage(main)" />
    </main>
  `,
})
export class Shell {
  private readonly router = inject(Router);
  protected readonly accountLoader = inject(SESSION_AUTH_CONFIG)?.loadAccount;
  protected readonly account = signal<Type<unknown> | null>(null);
  protected readonly accountLoadFailed = signal(false);

  constructor() {
    if (this.accountLoader) {
      void this.accountLoader().then(
        (control) => this.account.set(control),
        () => this.accountLoadFailed.set(true),
      );
    }
  }

  protected focusPage(main: HTMLElement): void {
    if (this.router.currentNavigation()?.previousNavigation) {
      main.focus({ preventScroll: true });
    }
  }
}
