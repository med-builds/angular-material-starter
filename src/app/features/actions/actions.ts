import { Component, inject, signal } from '@angular/core';
import { MatBadge } from '@angular/material/badge';
import { MatButton, MatFabButton, MatMiniFabButton, MatIconButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatChipListbox, MatChipOption } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltip } from '@angular/material/tooltip';
import { tooltipDefaults } from '../../core/design-system';
import { snackbarProviders } from '../../core/snackbar-defaults';

@Component({
  selector: 'app-actions',
  providers: [
    ...snackbarProviders,
    { provide: MAT_TOOLTIP_DEFAULT_OPTIONS, useValue: tooltipDefaults },
  ],
  imports: [
    MatBadge,
    MatButton,
    MatFabButton,
    MatMiniFabButton,
    MatIconButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatChipListbox,
    MatChipOption,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatTooltip,
  ],
  templateUrl: './actions.html',
})
export class Actions {
  private readonly snackbar = inject(MatSnackBar);
  protected readonly selectedView = signal('list');
  protected readonly selectedCategory = signal('All');
  protected readonly count = signal(3);
  protected readonly lastAction = signal('No action yet');

  protected perform(label: string): void {
    this.lastAction.set(label);
    this.snackbar.open(label, 'Dismiss');
  }
}
