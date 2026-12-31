import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [MatButton, RouterLink],
  template: `
    <section class="space-y-4">
      <h1 class="type-headline-md-emphasized">Page not found</h1>
      <p class="type-body-md text-on-surface-variant">This page does not exist.</p>
      <a matButton="filled" routerLink="/">Back to home</a>
    </section>
  `,
})
export class NotFound {}
