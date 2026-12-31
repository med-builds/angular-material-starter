import type { MatDialogConfig } from '@angular/material/dialog';
import type { MatSnackBarConfig } from '@angular/material/snack-bar';
import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  type MatFormFieldDefaultOptions,
} from '@angular/material/form-field';

export function provideDesignSystem(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: {
        appearance: 'outline',
        subscriptSizing: 'dynamic',
      } satisfies MatFormFieldDefaultOptions,
    },
  ]);
}

// Options rather than eager root providers: callers keep Material's native
// defaults and lazily load the overlay implementation only when used.
export const dialogDefaults = {
  maxWidth: 'calc(100vw - 2rem)',
  restoreFocus: true,
} satisfies MatDialogConfig;

export const snackBarDefaults = {
  duration: 5000,
  horizontalPosition: 'center',
  verticalPosition: 'bottom',
  politeness: 'polite',
} satisfies MatSnackBarConfig;
