import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type { MatDialogConfig } from '@angular/material/dialog';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormFieldDefaultOptions,
} from '@angular/material/form-field';
import type { MatPaginatorDefaultOptions } from '@angular/material/paginator';
import type { MatSnackBarConfig } from '@angular/material/snack-bar';
import type { MatTooltipDefaultOptions } from '@angular/material/tooltip';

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

// Reusable options for lazy features. Type-only imports keep unused Material
// component implementations out of the initial application bundle.
export const dialogDefaults = {
  maxWidth: 'min(560px, calc(100vw - 32px))',
} satisfies Partial<MatDialogConfig>;

export const tooltipDefaults = {
  showDelay: 300,
  hideDelay: 0,
  touchendHideDelay: 1500,
} satisfies MatTooltipDefaultOptions;

export const snackbarDefaults = {
  duration: 5000,
} satisfies Partial<MatSnackBarConfig>;

export const paginatorDefaults = {
  pageSize: 10,
  pageSizeOptions: [10, 25, 50],
  showFirstLastButtons: true,
  formFieldAppearance: 'outline',
} satisfies MatPaginatorDefaultOptions;
