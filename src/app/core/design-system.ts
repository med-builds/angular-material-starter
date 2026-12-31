import type { MatDialogConfig } from '@angular/material/dialog';
import type { MatFormFieldDefaultOptions } from '@angular/material/form-field';
import type { MatPaginatorDefaultOptions } from '@angular/material/paginator';
import type { MatSnackBarConfig } from '@angular/material/snack-bar';
import type { MatTooltipDefaultOptions } from '@angular/material/tooltip';

// Shared settings are type-only here. Each lazy feature opts into the native
// Material providers it uses, without loading unrelated UI libraries at startup.
export const formFieldDefaults = {
  appearance: 'outline',
  subscriptSizing: 'dynamic',
} satisfies MatFormFieldDefaultOptions;

export const dialogDefaults = {
  maxWidth: 'min(560px, calc(100vw - 32px))',
} satisfies Partial<MatDialogConfig>;

export const paginatorDefaults = {
  pageSize: 10,
  pageSizeOptions: [10, 25, 50],
  showFirstLastButtons: true,
  formFieldAppearance: 'outline',
} satisfies MatPaginatorDefaultOptions;

export const tooltipDefaults = {
  showDelay: 300,
  hideDelay: 0,
  touchendHideDelay: 1500,
} satisfies MatTooltipDefaultOptions;

export const snackbarDefaults = {
  duration: 5000,
} satisfies Partial<MatSnackBarConfig>;
