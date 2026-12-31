import { TestBed } from '@angular/core/testing';
import { DateAdapter, provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialogConfig } from '@angular/material/dialog';
import { MAT_PAGINATOR_DEFAULT_OPTIONS } from '@angular/material/paginator';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS, MatSnackBarConfig } from '@angular/material/snack-bar';
import { MAT_TOOLTIP_DEFAULT_OPTIONS } from '@angular/material/tooltip';
import {
  dialogDefaults,
  paginatorDefaults,
  snackbarDefaults,
  tooltipDefaults,
} from './design-system';

describe('Opt-in Material defaults', () => {
  it('supports native Material provider tokens without replacing built-in overlay behavior', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNativeDateAdapter(),
        {
          provide: MAT_DIALOG_DEFAULT_OPTIONS,
          useValue: { ...new MatDialogConfig(), ...dialogDefaults },
        },
        {
          provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
          useValue: { ...new MatSnackBarConfig(), ...snackbarDefaults },
        },
        { provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: tooltipDefaults },
        { provide: MAT_PAGINATOR_DEFAULT_OPTIONS, useValue: paginatorDefaults },
      ],
    });

    const dialog = TestBed.inject(MAT_DIALOG_DEFAULT_OPTIONS);
    expect(dialog.maxWidth).toBe(dialogDefaults.maxWidth);
    expect(dialog.hasBackdrop).toBe(true);
    expect(dialog.restoreFocus).toBe(true);
    expect(TestBed.inject(MAT_SNACK_BAR_DEFAULT_OPTIONS).duration).toBe(5000);
    expect(TestBed.inject(MAT_TOOLTIP_DEFAULT_OPTIONS)).toEqual({
      showDelay: 300,
      hideDelay: 0,
      touchendHideDelay: 1500,
    });
    expect(TestBed.inject(MAT_PAGINATOR_DEFAULT_OPTIONS)).toMatchObject({
      pageSize: 10,
      pageSizeOptions: [10, 25, 50],
      showFirstLastButtons: true,
      formFieldAppearance: 'outline',
    });
    expect(TestBed.inject(DateAdapter).today()).toBeInstanceOf(Date);
  });
});
