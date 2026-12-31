import {
  MAT_SNACK_BAR_DEFAULT_OPTIONS,
  MatSnackBar,
  MatSnackBarConfig,
} from '@angular/material/snack-bar';
import { snackbarDefaults } from './design-system';

export const snackbarProviders = [
  MatSnackBar,
  {
    provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
    useValue: { ...new MatSnackBarConfig(), ...snackbarDefaults },
  },
];
