import { NgComponentOutlet } from '@angular/common';
import { Component, Type, Injector, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet, isActive } from '@angular/router';
import { SESSION_AUTH_CONFIG } from '../../core/auth/config/session-auth-config';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, NgComponentOutlet],
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
      (click)="$event.preventDefault(); main.focus()"
      >Skip to main content</a
    >
    <header>
      <div
        class="mx-auto flex min-h-16 items-center justify-between gap-4 px-6"
        [class.max-w-4xl]="!authPage()"
        [class.max-w-6xl]="authPage()"
      >
        @if (authPage()) {
          <a
            routerLink="/"
            aria-label="Starter home"
            class="inline-flex min-h-12 items-center rounded-sm type-title-lg-emphasized text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >Starter</a
          >
        } @else {
          <span class="type-title-lg text-on-surface">Starter</span>
        }
        @if (accountLoader && !authPage()) {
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
      class="mx-auto bg-surface p-6 text-on-surface"
      [class.max-w-4xl]="!authPage()"
      [class.max-w-6xl]="authPage()"
    >
      <router-outlet (activate)="focusPage(main)" />
    </main>
  `,
})
export class Shell {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  protected readonly authPage = isActive('/auth', this.router, {
    paths: 'subset',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  });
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
      afterNextRender(
        () => {
          (main.querySelector<HTMLElement>('[data-route-focus]') ?? main).focus({
            preventScroll: true,
          });
        },
        { injector: this.injector },
      );
    }
  }
}
