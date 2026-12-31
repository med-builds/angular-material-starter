import { Component, computed, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

const layouts = [
  { id: 'compact', label: 'Compact', width: 'layout-compact' },
  { id: 'rail', label: 'Adaptive navigation', width: 'layout-workspace' },
  { id: 'workspace', label: 'Workspace', width: 'layout-workspace' },
  { id: 'reading', label: 'Focused reading', width: 'layout-reading' },
] as const;
const destinations = ['Overview', 'Activity', 'Settings'] as const;

@Component({
  selector: 'app-layout-pattern',
  imports: [NgTemplateOutlet, MatButton, MatFormField, MatLabel, MatInput],
  template: `
    <section class="py-5 space-y-5" aria-labelledby="layout-heading">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="space-y-1">
          <h2 id="layout-heading" class="type-title-lg">Responsive layout</h2>
          <p class="type-body-sm text-on-surface-variant">
            Change structure without changing the Material preset.
          </p>
        </div>
        <mat-form-field class="w-full medium:w-64">
          <mat-label>Layout</mat-label>
          <select matNativeControl #mode (change)="selectLayout(mode.value)">
            @for (option of layouts; track option.id) {
              <option [value]="option.id" [selected]="option.id === layout().id">
                {{ option.label }}
              </option>
            }
          </select>
        </mat-form-field>
      </div>
      <ng-template #content>
        <article class="min-w-0 space-y-3 rounded-xl bg-surface-container p-5">
          <h3 class="type-headline-md">{{ heading() }}</h3>
          @switch (heading()) {
            @case ('Overview') {
              <p class="type-body-md">
                A clear primary task and enough space to read, browse or work.
              </p>
            }
            @case ('Activity') {
              <p class="type-body-md">
                Your recent activity appears here, with the newest updates first.
              </p>
            }
            @case ('Settings') {
              <p class="type-body-md">Keep the preferences for this experience in one place.</p>
            }
            @default {
              <p class="type-body-lg">
                Give an important idea room to breathe. Put supporting information beside it on
                wider screens and beneath it on small screens.
              </p>
              <p class="type-body-md text-on-surface-variant">
                Use a narrower reading measure when the content, rather than the navigation, is the
                main task.
              </p>
            }
          }
        </article>
      </ng-template>
      <div
        [class]="layout().width"
        class="rounded-xl border border-outline-variant p-3 medium:p-4"
        data-testid="layout-preview"
      >
        @switch (layout().id) {
          @case ('rail') {
            <div class="layout-rail" data-testid="adaptive-rail">
              <nav
                aria-label="Example navigation"
                class="order-last grid grid-cols-3 gap-1 expanded:order-first expanded:grid-cols-1 expanded:self-start"
              >
                @for (item of destinations; track item) {
                  <button
                    type="button"
                    matButton
                    [attr.aria-pressed]="destination() === item"
                    [class.bg-secondary-container]="destination() === item"
                    [class.text-on-secondary-container]="destination() === item"
                    class="min-w-0 wrap-anywhere"
                    (click)="destination.set(item)"
                  >
                    {{ item }}
                  </button>
                }
              </nav>
              <ng-container *ngTemplateOutlet="content" />
            </div>
          }
          @case ('workspace') {
            <div class="layout-supporting" data-testid="supporting-layout">
              <ng-container *ngTemplateOutlet="content" />
              <aside class="min-w-0 rounded-lg bg-surface-container-low p-4 space-y-2">
                <h3 class="type-title-md">Supporting information</h3>
                <p class="type-body-md text-on-surface-variant">
                  Context, details or related actions stay beside the main work when space permits.
                </p>
              </aside>
            </div>
          }
          @default {
            <ng-container *ngTemplateOutlet="content" />
          }
        }
      </div>
    </section>
  `,
})
export class LayoutPattern {
  protected readonly layouts = layouts;
  protected readonly destinations = destinations;
  protected readonly layout = signal<(typeof layouts)[number]>(layouts[1]);
  protected readonly destination = signal<(typeof destinations)[number]>('Overview');
  protected readonly heading = computed(() =>
    this.layout().id === 'rail' ? this.destination() : 'Make room for the task',
  );

  protected selectLayout(id: string): void {
    const selected = layouts.find((option) => option.id === id);
    if (selected) this.layout.set(selected);
  }
}
