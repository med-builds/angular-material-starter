import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet],
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
      (click)="$event.preventDefault(); main.focus()"
      >Skip to main content</a
    >
    <header>
      <div class="mx-auto flex min-h-16 max-w-4xl items-center px-6">
        <span class="type-title-lg text-on-surface">Starter</span>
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

  protected focusPage(main: HTMLElement): void {
    if (this.router.currentNavigation()?.previousNavigation) {
      main.focus({ preventScroll: true });
    }
  }
}
