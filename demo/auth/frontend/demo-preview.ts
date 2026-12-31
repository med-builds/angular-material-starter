import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PresetControl } from '../../../src/app/layout/preset-control/preset-control';

@Component({
  selector: 'app-demo-preview',
  imports: [PresetControl, RouterLink, RouterLinkActive],
  template: `
    <app-preset-control />
    <nav aria-label="Demo pages" class="mt-4 flex flex-wrap gap-2">
      <a
        routerLink="/"
        routerLinkActive="bg-primary-container text-on-primary-container"
        [routerLinkActiveOptions]="{ exact: true }"
        ariaCurrentWhenActive="page"
        class="inline-flex min-h-12 items-center rounded-full px-4 type-label-lg focus-visible:outline-2 focus-visible:outline-primary"
        >Projects</a
      >
      <a
        routerLink="/patterns"
        routerLinkActive="bg-primary-container text-on-primary-container"
        ariaCurrentWhenActive="page"
        class="inline-flex min-h-12 items-center rounded-full px-4 type-label-lg focus-visible:outline-2 focus-visible:outline-primary"
        >App patterns</a
      >
    </nav>
  `,
})
export class DemoPreview {}
