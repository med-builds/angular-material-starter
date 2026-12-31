import { Component, computed, signal } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatPaginator } from '@angular/material/paginator';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';
import { MatTab, MatTabGroup } from '@angular/material/tabs';

@Component({
  selector: 'app-everyday-controls',
  imports: [
    MatCheckbox,
    MatFormField,
    MatLabel,
    MatInput,
    MatPaginator,
    MatRadioButton,
    MatRadioGroup,
    MatOption,
    MatSelect,
    MatSlideToggle,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatTable,
    MatTab,
    MatTabGroup,
  ],
  template: `
    <section
      class="space-y-3 rounded-xl bg-surface-container-low p-4"
      aria-labelledby="everyday-heading"
    >
      <h2 id="everyday-heading" class="type-title-lg">Everyday controls</h2>
      <mat-tab-group>
        <mat-tab label="Preferences">
          <div class="grid gap-4 py-4 medium:grid-cols-2">
            <mat-checkbox [checked]="updates()" (change)="updates.set($event.checked)"
              >Email updates</mat-checkbox
            >
            <mat-slide-toggle [checked]="compact()" (change)="compact.set($event.checked)"
              >Compact view</mat-slide-toggle
            >
            <mat-radio-group
              aria-label="Delivery"
              [value]="delivery()"
              (change)="delivery.set($event.value)"
              class="flex flex-wrap gap-2"
            >
              <mat-radio-button value="daily">Daily</mat-radio-button>
              <mat-radio-button value="weekly">Weekly</mat-radio-button>
            </mat-radio-group>
            <mat-form-field class="w-full">
              <mat-label>Visibility</mat-label>
              <mat-select [value]="visibility()" (selectionChange)="visibility.set($event.value)">
                <mat-option value="private">Private</mat-option>
                <mat-option value="team">Team</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field class="w-full">
              <mat-label>Start date</mat-label>
              <input matInput type="date" />
            </mat-form-field>
          </div>
          <p class="type-body-sm" data-testid="preferences-value">
            {{ updates() ? 'Updates on' : 'Updates off' }} ·
            {{ compact() ? 'Compact' : 'Comfortable' }} · {{ delivery() }} · {{ visibility() }}
          </p>
        </mat-tab>
        <mat-tab label="Data">
          <div class="overflow-x-auto">
            <table mat-table [dataSource]="visibleRows()">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Project</th>
                <td mat-cell *matCellDef="let row">{{ row.name }}</td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let row">{{ row.status }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columns"></tr>
              <tr mat-row *matRowDef="let row; columns: columns"></tr>
            </table>
          </div>
          <mat-paginator
            aria-label="Project table pages"
            [length]="rows.length"
            [pageSize]="2"
            [pageIndex]="pageIndex()"
            [hidePageSize]="true"
            (page)="pageIndex.set($event.pageIndex)"
          />
        </mat-tab>
      </mat-tab-group>
    </section>
  `,
})
export class EverydayControls {
  protected readonly updates = signal(false);
  protected readonly compact = signal(false);
  protected readonly delivery = signal<'daily' | 'weekly'>('daily');
  protected readonly visibility = signal<'private' | 'team'>('private');
  protected readonly rows = [
    { name: 'Website', status: 'Active' },
    { name: 'API', status: 'Planned' },
    { name: 'Review', status: 'Done' },
  ];
  protected readonly columns = ['name', 'status'];
  protected readonly pageIndex = signal(0);
  protected readonly visibleRows = computed(() => {
    const start = this.pageIndex() * 2;
    return this.rows.slice(start, start + 2);
  });
}
