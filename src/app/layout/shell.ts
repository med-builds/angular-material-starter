import { Component } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  imports: [MatToolbar, RouterOutlet],
  template: `
    <mat-toolbar>Starter</mat-toolbar>
    <main class="mx-auto max-w-4xl bg-surface p-6 text-on-surface">
      <router-outlet />
    </main>
  `,
})
export class Shell {}
