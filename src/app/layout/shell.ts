import { Component, inject } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { ThemePreference } from '../core/theme-preference';

@Component({
  selector: 'app-shell',
  imports: [MatToolbar, RouterLink, RouterOutlet],
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
      (click)="$event.preventDefault(); main.focus()"
      >Skip to main content</a
    >
    <header>
      <mat-toolbar class="justify-between">
        <a
          routerLink="/"
          aria-label="Starter home"
          class="type-title-lg flex min-h-12 items-center rounded-md text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
          >Starter</a
        >
        <label class="type-label-md flex items-center gap-2">
          Theme
          <select
            #scheme
            class="type-body-md min-h-12 rounded-md border border-outline bg-surface px-3 text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            [value]="theme.scheme()"
            (change)="theme.set(scheme.value)"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </mat-toolbar>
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
  protected readonly theme = inject(ThemePreference);
  private readonly router = inject(Router);

  protected focusPage(main: HTMLElement): void {
    if (this.router.currentNavigation()?.previousNavigation) {
      main.focus({ preventScroll: true });
    }
  }
}
