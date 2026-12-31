// Independent browser verification/preview entry. Never imported by the starter.
import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { applyAppearance } from '../../../src/app/core/design-system/appearance';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { SignalForm } from './signal-form';
import {
  ConfirmationDialog,
  confirmationOptions,
} from '../../../src/app/shared/ui/confirmation-dialog/confirmation-dialog';
import { EverydayControls } from './everyday-controls';
import {
  provideDesignSystem,
  dialogDefaults,
} from '../../../src/app/core/design-system/material-defaults';

@Component({
  selector: 'app-root',
  imports: [
    MatButton,
    MatCard,
    MatFormField,
    MatLabel,
    MatInput,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    SignalForm,
    EverydayControls,
  ],
  template: `
    <main class="mx-auto max-w-4xl space-y-4 p-6">
      <header class="space-y-2">
        <h1 class="type-headline-md-emphasized">Design system preview</h1>
        <p class="type-body-md text-on-surface-variant">
          Stock Material 3 controls with optional Expressive shape, emphasized type and motion
          foundations.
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
        <label class="type-body-md flex items-center gap-3">
          Design preset
          <select
            #preset
            class="min-h-12 rounded-md border border-outline bg-surface px-3 text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            (change)="setDesignPreset(preset.value)"
          >
            <option value="expressive">Expressive foundations</option>
            <option value="material">Stock Material 3</option>
          </select>
        </label>
      </header>
      <mat-card appearance="outlined" class="gap-4 p-4">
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
      </mat-card>
      <app-signal-form class="block" />
      <app-everyday-controls class="block" />
      <section
        class="space-y-4 rounded-xl bg-surface-container-low p-4"
        aria-labelledby="foundation-heading"
      >
        <h2 id="foundation-heading" class="type-title-lg">Expressive foundations</h2>
        <div class="grid gap-2 medium:grid-cols-3">
          <div
            class="grid min-h-20 place-items-center rounded-lg-increased bg-primary-container p-2 text-center type-label-md text-on-primary-container"
          >
            Large increased
          </div>
          <div
            class="grid min-h-20 place-items-center rounded-xl-increased bg-secondary-container p-2 text-center type-label-md text-on-secondary-container"
          >
            Extra large increased
          </div>
          <div
            class="grid min-h-20 place-items-center rounded-2xl bg-tertiary-container p-2 text-center type-label-md text-on-tertiary-container"
          >
            Extra extra large
          </div>
        </div>
        <div class="grid gap-2 medium:grid-cols-2">
          <p class="type-headline-md">Baseline type</p>
          <p class="type-headline-md-emphasized">Emphasized type</p>
        </div>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-3">
            <button
              matButton="outlined"
              (click)="motionSample.update((active) => !active)"
              [attr.aria-pressed]="motionSample()"
            >
              Toggle motion sample
            </button>
            <span class="type-body-sm text-on-surface-variant"
              >Spatial and effects transitions</span
            >
          </div>
          <div class="relative h-12 rounded-full bg-surface-container-high">
            <div
              class="absolute start-1 top-1 h-10 w-10 rounded-full bg-primary transition-transform motion-default-spatial"
              [class.translate-x-20]="motionSample()"
            ></div>
            <div
              class="absolute end-1 top-1 h-10 w-10 rounded-full bg-tertiary transition-opacity motion-default-effects"
              [class.opacity-25]="motionSample()"
            ></div>
          </div>
        </div>
      </section>
    </main>
  `,
})
class MaterialSmoke {
  protected readonly motionSample = signal(false);
  private readonly dialog = inject(MatDialog);
  private readonly document = inject(DOCUMENT);
  protected setColorScheme(mode: string): void {
    this.document.documentElement.style.colorScheme =
      mode === 'light' || mode === 'dark' ? mode : '';
  }

  protected setDesignPreset(preset: string): void {
    if (preset === 'expressive') {
      this.document.documentElement.setAttribute('data-design', 'expressive');
    } else {
      this.document.documentElement.removeAttribute('data-design');
    }
  }

  protected open(): void {
    this.dialog.open(ConfirmationDialog, {
      ...dialogDefaults,
      ...confirmationOptions({
        title: 'Confirm',
        message: "Check the dialog's surface and text.",
        confirmLabel: 'Continue',
        intent: 'normal',
      }),
    });
  }
}

applyAppearance(document, 'expressive');
bootstrapApplication(MaterialSmoke, { providers: [provideDesignSystem()] }).catch(console.error);
