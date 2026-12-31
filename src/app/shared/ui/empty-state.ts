import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  host: { class: 'block' },
  template: `
    <section class="space-y-3 rounded-xl-increased bg-surface-container-low p-6 text-center">
      <h2 class="type-title-lg">{{ title() }}</h2>
      <p class="type-body-md text-on-surface-variant">{{ description() }}</p>
      <ng-content />
    </section>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
