import { Component, computed, input } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';

export type InteractionKind = 'loading' | 'empty' | 'error' | 'offline' | 'reconnecting';

@Component({
  selector: 'app-interaction-state',
  imports: [MatProgressBar],
  host: { class: 'block min-w-0' },
  template: `
    <section class="space-y-3 rounded-xl-increased bg-surface-container-low p-6 text-center">
      <div [attr.role]="kind() === 'error' ? 'alert' : 'status'" class="space-y-2">
        <h2 class="type-title-lg" [class.text-error]="kind() === 'error'">{{ title() }}</h2>
        <p class="type-body-md text-on-surface-variant">{{ description() }}</p>
      </div>
      @if (pending()) {
        <mat-progress-bar mode="indeterminate" [attr.aria-label]="title()" />
      }
      <ng-content />
    </section>
  `,
})
export class InteractionState {
  readonly kind = input<InteractionKind>('empty');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  protected readonly pending = computed(
    () => this.kind() === 'loading' || this.kind() === 'reconnecting',
  );
}
