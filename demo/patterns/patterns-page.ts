import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { LayoutPattern } from './layout/layout-pattern';
import { StatesPattern } from './states/states-pattern';
import { LivePattern } from './live/live-pattern';
import { AssistantPattern } from './assistant/assistant-pattern';
import { AnalyticsPattern } from './analytics/analytics-pattern';
import { ReadingPattern } from './reading/reading-pattern';

const patterns = [
  { id: 'layouts', label: 'Layouts' },
  { id: 'states', label: 'States' },
  { id: 'live', label: 'Live updates' },
  { id: 'ai', label: 'AI workspace' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'reading', label: 'Reading' },
] as const;

@Component({
  selector: 'app-patterns-page',
  imports: [
    RouterLink,
    MatButton,
    MatFormField,
    MatLabel,
    MatInput,
    LayoutPattern,
    StatesPattern,
    LivePattern,
    AssistantPattern,
    AnalyticsPattern,
    ReadingPattern,
  ],
  template: `
    <section class="min-w-0 space-y-4" aria-labelledby="patterns-heading">
      <header class="space-y-2">
        <h1
          id="patterns-heading"
          data-route-focus
          tabindex="-1"
          class="type-headline-lg-emphasized"
        >
          App patterns
        </h1>
        <p class="type-body-md text-on-surface-variant">
          Explore reusable layouts and interactions.
        </p>
      </header>
      <div class="medium:hidden">
        <mat-form-field class="w-full">
          <mat-label>Application pattern</mat-label>
          <select matNativeControl #picker (change)="select(picker.value)">
            @for (option of patterns; track option.id) {
              <option [value]="option.id" [selected]="selected().id === option.id">
                {{ option.label }}
              </option>
            }
          </select>
        </mat-form-field>
      </div>
      <nav aria-label="Application patterns" class="hidden flex-wrap gap-2 medium:flex">
        @for (option of patterns; track option.id) {
          <a
            [matButton]="selected().id === option.id ? 'tonal' : 'text'"
            [routerLink]="[]"
            [queryParams]="{ pattern: option.id }"
            queryParamsHandling="merge"
            [attr.aria-current]="selected().id === option.id ? 'page' : null"
            >{{ option.label }}</a
          >
        }
      </nav>
      <p class="sr-only" role="status">{{ selected().label }} selected</p>
      @switch (selected().id) {
        @case ('layouts') {
          <app-layout-pattern />
        }
        @case ('states') {
          <app-states-pattern />
        }
        @case ('live') {
          <app-live-pattern />
        }
        @case ('ai') {
          <app-assistant-pattern />
        }
        @case ('analytics') {
          <app-analytics-pattern />
        }
        @case ('reading') {
          <app-reading-pattern />
        }
      }
    </section>
  `,
})
export class PatternsPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly patterns = patterns;
  readonly pattern = input<string>();
  protected readonly selected = computed(
    () => patterns.find((option) => option.id === this.pattern()) ?? patterns[0],
  );

  protected select(id: string): void {
    if (!patterns.some((option) => option.id === id) || this.selected().id === id) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pattern: id },
      queryParamsHandling: 'merge',
    });
  }
}
