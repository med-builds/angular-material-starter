// Browser-only test entry. Never included in the production application.
import { Component, inject } from '@angular/core';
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
      <h1 class="type-headline-md">Material verification</h1>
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
  protected open(): void {
    this.dialog.open(SmokeDialog);
  }
}

bootstrapApplication(MaterialSmoke, { providers: [provideDesignSystem()] }).catch(console.error);
