import { Component, computed, linkedSignal, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

const week = [
  { label: 'Mon', sessions: 84 },
  { label: 'Tue', sessions: 112 },
  { label: 'Wed', sessions: 96 },
  { label: 'Thu', sessions: 132 },
  { label: 'Fri', sessions: 148 },
  { label: 'Sat', sessions: 78 },
  { label: 'Sun', sessions: 104 },
];
const month = [
  { label: 'Week 1', sessions: 481 },
  { label: 'Week 2', sessions: 532 },
  { label: 'Week 3', sessions: 610 },
  { label: 'Week 4', sessions: 754 },
];

@Component({
  selector: 'app-analytics-pattern',
  imports: [DecimalPipe, MatFormField, MatLabel, MatInput],
  template: `
    <section class="space-y-5 py-5" aria-labelledby="analytics-heading">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <header class="space-y-1">
          <h2 id="analytics-heading" class="type-title-lg">Analytics</h2>
          <p class="type-body-sm text-on-surface-variant">
            Sample dataset. Select a period and inspect a bar.
          </p>
        </header>
        <mat-form-field class="w-full medium:w-56">
          <mat-label>Period</mat-label>
          <select matNativeControl #period (change)="weekly.set(period.value === 'week')">
            <option value="week" [selected]="weekly()">Last 7 days</option>
            <option value="month" [selected]="!weekly()">Last 4 weeks</option>
          </select>
        </mat-form-field>
      </div>
      <dl class="grid gap-3 medium:grid-cols-2">
        <div class="rounded-xl bg-primary-container p-5 text-on-primary-container">
          <dt class="type-label-lg">Sessions</dt>
          <dd class="type-display-sm-emphasized">{{ total() | number }}</dd>
        </div>
        <div class="rounded-xl bg-surface-container p-5">
          <dt class="type-label-lg">Peak {{ weekly() ? 'day' : 'week' }}</dt>
          <dd class="type-display-sm-emphasized">{{ peak() | number }}</dd>
        </div>
      </dl>
      <div class="layout-supporting">
        <section
          class="min-w-0 space-y-3 rounded-xl bg-surface-container-low p-4"
          aria-label="Sessions by period"
        >
          <h3 class="type-title-md">Sessions by {{ weekly() ? 'day' : 'week' }}</h3>
          @for (row of rows(); track row.label) {
            <button
              type="button"
              class="grid min-h-12 w-full grid-cols-[minmax(3.5rem,auto)_minmax(0,1fr)_auto] items-center gap-3 rounded-md px-2 text-start hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
              [attr.aria-pressed]="selected().label === row.label"
              (click)="selected.set(row)"
            >
              <span class="type-label-md">{{ row.label }}</span>
              <span
                aria-hidden="true"
                class="h-4 overflow-hidden rounded-full bg-surface-container-highest"
              >
                <span
                  class="block h-full rounded-full"
                  [class.bg-primary]="selected().label !== row.label"
                  [class.bg-tertiary]="selected().label === row.label"
                  [style.width.%]="(row.sessions / peak()) * 100"
                ></span>
              </span>
              <span class="type-label-lg">{{ row.sessions | number }}</span>
            </button>
          }
        </section>
        <aside class="min-w-0 space-y-2 rounded-xl bg-surface-container p-4" aria-live="polite">
          <h3 class="type-title-md">{{ selected().label }}</h3>
          <p class="type-headline-lg-emphasized">{{ selected().sessions | number }}</p>
          <p class="type-body-md text-on-surface-variant">
            Sessions in selected {{ weekly() ? 'day' : 'week' }}.
          </p>
        </aside>
      </div>
    </section>
  `,
})
export class AnalyticsPattern {
  protected readonly weekly = signal(true);
  protected readonly rows = computed(() => (this.weekly() ? week : month));
  protected readonly selected = linkedSignal(() => this.rows()[0]);
  protected readonly total = computed(() =>
    this.rows().reduce((sum, row) => sum + row.sessions, 0),
  );
  protected readonly peak = computed(() => Math.max(...this.rows().map((row) => row.sessions)));
}
