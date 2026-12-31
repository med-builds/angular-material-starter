import { Component, inject } from '@angular/core';
import { isActive, Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterOutlet],
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary"
      (click)="$event.preventDefault(); main.focus()"
      >Skip to main content</a
    >
    <header>
      <div class="mx-auto flex min-h-16 max-w-4xl items-center justify-between gap-4 px-6">
        <a
          routerLink="/"
          aria-label="Starter home"
          class="type-title-lg flex min-h-12 items-center rounded-md text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
          >Starter</a
        >
        <nav aria-label="Main navigation">
          <a
            routerLink="/projects"
            [attr.aria-current]="projectsActive() ? 'page' : null"
            [class.bg-primary-container]="projectsActive()"
            [class.text-on-primary-container]="projectsActive()"
            [class.text-on-surface]="!projectsActive()"
            class="type-label-lg flex min-h-12 items-center rounded-full px-4 transition-colors motion-fast-effects focus-visible:outline-2 focus-visible:outline-primary"
            >Projects</a
          >
        </nav>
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
  protected readonly projectsActive = isActive('/projects', this.router);

  protected focusPage(main: HTMLElement): void {
    if (this.router.currentNavigation()?.previousNavigation) {
      main.focus({ preventScroll: true });
    }
  }
}
