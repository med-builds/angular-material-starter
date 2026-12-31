import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <section class="space-y-6">
      <h1 class="type-headline-md-emphasized">Home</h1>
      <section
        class="space-y-3 rounded-xl bg-surface-container-low p-5"
        aria-label="Example feature"
      >
        <h2 class="type-title-lg">Projects demo</h2>
        <p class="type-body-md text-on-surface-variant">
          Explore a working feature with Material controls, Signal Forms and local state.
        </p>
        <a
          routerLink="/projects"
          class="type-label-lg inline-flex min-h-12 items-center rounded-full bg-primary px-5 text-on-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          Open projects
        </a>
      </section>
    </section>
  `,
})
export class HomePage {}
