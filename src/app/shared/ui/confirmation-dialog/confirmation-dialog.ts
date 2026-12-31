import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogConfig,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';

export interface ConfirmationData {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  intent: 'normal' | 'destructive';
}

// One confirmation at a time; the description and dialog IDs stay paired.
// Set the accessible role based on the action rather than on a feature name.
export function confirmationOptions(data: ConfirmationData): MatDialogConfig<ConfirmationData> {
  const destructive = data.intent === 'destructive';
  return {
    id: 'app-confirmation-dialog',
    data,
    role: destructive ? 'alertdialog' : 'dialog',
    ariaModal: true,
    ariaDescribedBy: 'app-confirmation-description',
    autoFocus: 'first-tabbable',
    width: '28rem',
  };
}

@Component({
  selector: 'app-confirmation-dialog',
  imports: [MatButton, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose],
  template: `
    <h2 mat-dialog-title class="wrap-anywhere">{{ data.title }}</h2>
    <mat-dialog-content id="app-confirmation-description" class="wrap-anywhere">
      {{ data.message }}
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton [mat-dialog-close]="false" type="button">
        {{ data.cancelLabel ?? 'Cancel' }}
      </button>
      <button
        matButton="filled"
        [class.design-destructive-action]="data.intent === 'destructive'"
        type="button"
        [mat-dialog-close]="true"
      >
        {{ data.confirmLabel }}
      </button>
    </mat-dialog-actions>
  `,
})
export class ConfirmationDialog {
  protected readonly data = inject<ConfirmationData>(MAT_DIALOG_DATA);
}
