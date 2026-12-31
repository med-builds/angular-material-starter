import { Component, inject, signal } from '@angular/core';
import { MatBottomSheet, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MAT_DIALOG_DEFAULT_OPTIONS,
  MatDialog,
  MatDialogConfig,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatActionList, MatListItem, MatListItemIcon } from '@angular/material/list';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltip } from '@angular/material/tooltip';
import { dialogDefaults, tooltipDefaults } from '../../core/design-system';
import { snackbarProviders } from '../../core/snackbar-defaults';

@Component({
  selector: 'app-example-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButton],
  template: `
    <h2 mat-dialog-title>Confirm example</h2>
    <mat-dialog-content
      >This demonstrates the native dialog, focus trap and explicit actions. It does not delete
      anything.</mat-dialog-content
    >
    <mat-dialog-actions align="end">
      <button matButton="text" mat-dialog-close>Cancel</button>
      <button matButton="filled" [mat-dialog-close]="true">Confirm</button>
    </mat-dialog-actions>
  `,
})
export class ExampleDialog {}

@Component({
  selector: 'app-example-sheet',
  imports: [MatActionList, MatListItem, MatListItemIcon, MatIcon],
  template: `
    <mat-action-list aria-label="Example sheet actions">
      @for (action of actions; track action.label) {
        <button mat-list-item (click)="ref.dismiss(action.label)">
          <mat-icon matListItemIcon>{{ action.icon }}</mat-icon>{{ action.label }}
        </button>
      }
    </mat-action-list>
  `,
})
export class ExampleSheet {
  protected readonly ref = inject(MatBottomSheetRef<ExampleSheet, string>);
  protected readonly actions = [
    { label: 'Copy example', icon: 'content_copy' },
    { label: 'Share example', icon: 'share' },
  ];
}

@Component({
  selector: 'app-feedback',
  providers: [
    MatDialog,
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: { ...new MatDialogConfig(), ...dialogDefaults },
    },
    ...snackbarProviders,
    { provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: tooltipDefaults },
  ],
  imports: [
    MatButton,
    MatIconButton,
    MatIcon,
    MatProgressBar,
    MatProgressSpinner,
    MatSlider,
    MatSliderThumb,
    MatTooltip,
  ],
  templateUrl: './feedback.html',
})
export class Feedback {
  private readonly dialog = inject(MatDialog);
  private readonly sheet = inject(MatBottomSheet);
  private readonly snackbar = inject(MatSnackBar);
  protected readonly progress = signal(65);
  protected readonly loading = signal(false);
  protected readonly result = signal('No overlay action yet');

  protected openDialog(): void {
    this.dialog
      .open(ExampleDialog)
      .afterClosed()
      .subscribe((confirmed) => {
        this.result.set(confirmed ? 'Dialog confirmed' : 'Dialog dismissed');
      });
  }

  protected openSheet(): void {
    this.sheet
      .open(ExampleSheet, { ariaLabel: 'Example actions' })
      .afterDismissed()
      .subscribe((action) => {
        this.result.set(action ?? 'Sheet dismissed');
      });
  }

  protected showSnackbar(): void {
    this.result.set('Snackbar shown');
    this.snackbar.open('Example saved', 'Dismiss');
  }
}
