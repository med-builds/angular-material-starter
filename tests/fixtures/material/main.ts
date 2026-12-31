// Independent browser verification/preview entry. Never imported by the starter.
import { Component, DOCUMENT, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { MatButton } from '@angular/material/button';
import {
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { SignalForm } from './signal-form';
import { provideDesignSystem } from '../../../src/app/core/design-system';

@Component({
  selector: 'app-smoke-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButton],
  template: `
    <h2 mat-dialog-title>Confirm</h2>
    <mat-dialog-content>Check the dialog's surface and text.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Cancel</button>
      <button matButton="filled" mat-dialog-close>Continue</button>
    </mat-dialog-actions>
  `,
})
class SmokeDialog {}

@Component({
  selector: 'app-root',
  imports: [
    MatButton,
    MatFormField,
    MatLabel,
    MatInput,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    SignalForm,
  ],
  template: `
    <main class="mx-auto max-w-4xl space-y-4 p-6">
      <header class="space-y-2">
        <h1 class="type-headline-md">Design system preview</h1>
        <p class="type-body-md text-on-surface-variant">
          Interactive Material 3 controls. This preview is separate from the starter application.
        </p>
        <label class="type-body-md flex items-center gap-3">
          Color scheme
          <select
            #mode
            class="min-h-12 rounded-md border border-outline bg-surface px-3 text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            (change)="setColorScheme(mode.value)"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </header>
      <div class="rounded-lg bg-surface-container p-4 text-on-surface">
        <mat-form-field class="w-full">
          <mat-label>Project name</mat-label>
          <input matInput />
        </mat-form-field>
        <div class="flex flex-wrap gap-3">
          <button matButton="filled" (click)="open()">Open dialog</button>
          <button matButton="outlined" [matMenuTriggerFor]="menu">Open menu</button>
          <mat-menu #menu="matMenu">
            <button mat-menu-item>First action</button>
            <button mat-menu-item>Second action</button>
          </mat-menu>
        </div>
      </div>
      <app-signal-form />
    </main>
  `,
})
class MaterialSmoke {
  private readonly dialog = inject(MatDialog);
  private readonly document = inject(DOCUMENT);
  protected setColorScheme(mode: string): void {
    this.document.documentElement.style.colorScheme =
      mode === 'light' || mode === 'dark' ? mode : '';
  }

  protected open(): void {
    this.dialog.open(SmokeDialog);
  }
}

bootstrapApplication(MaterialSmoke, { providers: [provideDesignSystem()] }).catch(console.error);
