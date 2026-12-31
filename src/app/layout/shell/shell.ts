import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  Type,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterOutlet, isActive } from '@angular/router';
import { PRESET_PREVIEW, STARTER_PRESET } from '../../core/presets/starter-preset';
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
        [class.max-w-4xl]="!authPage() && !business()"
        [class.max-w-7xl]="business()"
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
        @if (accountLoader && preset() !== 'essential' && !authPage()) {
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
    <div
      class="mx-auto"
      [class.max-w-4xl]="!authPage() && !business()"
      [class.max-w-6xl]="authPage()"
      [class.max-w-7xl]="business()"
      [class.expanded:flex]="business()"
    >
      @if (business()) {
        <nav
          aria-label="Project navigation"
          class="flex flex-wrap gap-1 px-6 pt-2 expanded:w-52 expanded:shrink-0 expanded:flex-col expanded:pt-6"
        >
          <a
            routerLink="/"
            fragment="projects-heading"
            class="flex min-h-12 items-center rounded-full px-4 type-label-lg text-on-surface hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
            >Overview</a
          >
          <a
            routerLink="/"
            fragment="projects-list"
            class="flex min-h-12 items-center rounded-full px-4 type-label-lg text-on-surface hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
            >Projects</a
          >
        </nav>
      }
      <main
        #main
        id="main-content"
        tabindex="-1"
        class="min-w-0 flex-1 bg-surface p-6 text-on-surface"
      >
        @if (preview && !authPage()) {
          <div class="mb-6"><ng-container *ngComponentOutlet="preview" /></div>
        }
        <router-outlet (activate)="focusPage(main)" />
      </main>
    </div>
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
  protected readonly preset = inject(STARTER_PRESET);
  protected readonly preview = inject(PRESET_PREVIEW);
  protected readonly business = computed(() => this.preset() === 'business' && !this.authPage());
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
