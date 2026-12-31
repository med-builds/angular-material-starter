import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, MatButton],
  template: `
    <section class="space-y-6" aria-labelledby="home-heading">
      <section
        class="space-y-5 rounded-2xl bg-primary-container p-6 text-on-primary-container medium:p-10"
      >
        <h1 id="home-heading" class="type-headline-lg-emphasized medium:type-display-md-emphasized">
          Home
        </h1>
        <div class="max-w-lg space-y-2">
          <h2 class="type-headline-sm-emphasized">Projects demo</h2>
          <p class="type-body-lg">
            Explore a working feature with Material controls, Signal Forms and local state.
          </p>
        </div>
        <a matButton="filled" routerLink="/projects" class="design-primary-action">Open projects</a>
      </section>
    </section>
  `,
})
export class HomePage {}
