import { Component, resource, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  InteractionState,
  type InteractionKind,
} from '../../../src/app/shared/ui/interaction-state/interaction-state';
import { sampleDelay } from '../sample-delay';

type Sample = 'results' | 'empty' | 'error';

@Component({
  selector: 'app-states-pattern',
  imports: [MatButton, InteractionState],
  template: `
    <section class="space-y-5 py-5" aria-labelledby="states-heading">
      <header class="space-y-1">
        <h2 id="states-heading" class="type-title-lg">Request and connection states</h2>
        <p class="type-body-sm text-on-surface-variant">
          Local sample requests show the actual Angular resource lifecycle.
        </p>
      </header>
      <div class="flex flex-wrap gap-2">
        <button matButton="filled" type="button" (click)="load('results')">Load sample</button>
        <button matButton="outlined" type="button" (click)="load('empty')">Empty result</button>
        <button matButton="outlined" type="button" (click)="load('error')">Request error</button>
        <button matButton="outlined" type="button" (click)="connection.set('offline')">
          Preview offline
        </button>
        <button matButton="outlined" type="button" (click)="connection.set('reconnecting')">
          Preview reconnecting
        </button>
      </div>
      @switch (connection()) {
        @case ('offline') {
          <app-interaction-state
            kind="offline"
            title="You're offline"
            description="This is a connection-state preview. Cached content remains available when permitted."
          >
            <button matButton="tonal" type="button" (click)="connection.set(null)">
              Return to sample
            </button>
          </app-interaction-state>
        }
        @case ('reconnecting') {
          <app-interaction-state
            kind="reconnecting"
            title="Reconnecting…"
            description="This is a connection-state preview. Keep the current content while restoring the connection."
          >
            <button matButton="tonal" type="button" (click)="connection.set(null)">
              Return to sample
            </button>
          </app-interaction-state>
        }
        @default {
          @if (sample.isLoading()) {
            <app-interaction-state
              kind="loading"
              title="Loading sample…"
              description="Waiting for the local fixture."
            />
          } @else if (sample.error()) {
            <app-interaction-state
              kind="error"
              title="Could not load sample"
              description="The sample request failed. Try again with the working fixture."
            >
              <button matButton="filled" type="button" (click)="load('results')">Retry</button>
            </app-interaction-state>
          } @else if (sample.hasValue()) {
            @if (sample.value().length) {
              <div role="status" class="rounded-lg bg-surface-container p-5">
                <h3 class="type-title-md">Sample loaded</h3>
                <ul class="mt-2 list-disc pl-5 type-body-md">
                  @for (item of sample.value(); track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              </div>
            } @else {
              <app-interaction-state
                title="No results"
                description="Try the sample with available content."
              >
                <button matButton="tonal" type="button" (click)="load('results')">
                  Load results
                </button>
              </app-interaction-state>
            }
          } @else {
            <p class="rounded-lg bg-surface-container-low p-5 type-body-md">
              Choose a sample request to begin.
            </p>
          }
        }
      }
    </section>
  `,
})
export class StatesPattern {
  private readonly request = signal<Sample | undefined>(undefined);
  protected readonly connection = signal<Extract<
    InteractionKind,
    'offline' | 'reconnecting'
  > | null>(null);
  protected readonly sample = resource({
    params: () => this.request(),
    loader: async ({ params, abortSignal }) => {
      await sampleDelay(700, abortSignal);
      if (params === 'error') throw new Error('Sample failure');
      return params === 'empty'
        ? []
        : ['Responsive navigation', 'Accessible feedback', 'Local content'];
    },
  });
  protected load(kind: Sample): void {
    this.connection.set(null);
    if (this.request() === kind) this.sample.reload();
    else this.request.set(kind);
  }
}
