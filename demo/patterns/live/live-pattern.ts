import { Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { appIdentity } from '../../../src/app/core/config/app-identity';

interface Update {
  id: string;
  text: string;
}

@Component({
  selector: 'app-live-pattern',
  imports: [MatButton, MatFormField, MatLabel, MatInput],
  template: `
    <section class="layout-supporting py-5" aria-labelledby="live-heading">
      <div class="min-w-0 space-y-4">
        <h2 id="live-heading" class="type-title-lg">Live updates</h2>
        <p class="type-body-sm text-on-surface-variant">
          Open this example in two tabs. Messages are sent through the browser's local
          BroadcastChannel, not a server.
        </p>
        <div
          class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-container-low p-3"
        >
          <p role="status" class="type-label-lg">
            {{ connected() ? 'Local channel connected' : 'Local channel disconnected' }}
          </p>
          <button
            type="button"
            [matButton]="connected() ? 'outlined' : 'tonal'"
            (click)="connected() ? disconnect() : connect()"
          >
            {{ connected() ? 'Disconnect' : 'Connect' }}
          </button>
        </div>
        <div
          role="log"
          aria-label="Local updates"
          class="min-h-36 space-y-2 rounded-xl bg-surface-container p-4"
        >
          @for (update of updates(); track update.id) {
            <p class="wrap-anywhere rounded-md bg-surface p-3 type-body-md">{{ update.text }}</p>
          } @empty {
            <p class="type-body-md text-on-surface-variant">No local updates yet.</p>
          }
        </div>
        <form
          class="flex flex-col gap-3 medium:flex-row medium:items-center"
          (submit)="$event.preventDefault(); publish()"
        >
          <mat-form-field class="min-w-0 flex-1">
            <mat-label>Update</mat-label>
            <input
              matInput
              #message
              maxlength="160"
              [value]="draft()"
              (input)="draft.set(message.value)"
            />
          </mat-form-field>
          <button type="submit" matButton="filled" [disabled]="!connected() || !draft().trim()">
            Send update
          </button>
        </form>
      </div>
      <aside class="min-w-0 space-y-2 rounded-lg bg-surface-container-low p-4 expanded:self-start">
        <h3 class="type-title-md">Connection behavior</h3>
        <p class="type-body-md text-on-surface-variant">
          Disconnecting keeps received messages but stops new deliveries. Reconnecting opens a new
          local channel. Messages missed while disconnected are not replayed.
        </p>
        @if (unavailable()) {
          <p role="alert" class="type-body-md text-error">
            The browser could not open this channel.
          </p>
        }
      </aside>
    </section>
  `,
})
export class LivePattern {
  private readonly channel = signal<BroadcastChannel | null>(null);
  protected readonly connected = computed(() => this.channel() !== null);
  protected readonly unavailable = signal(false);
  protected readonly updates = signal<readonly Update[]>([]);
  protected readonly draft = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.channel()?.close());
    afterNextRender(() => this.connect());
  }

  protected connect(): void {
    if (this.channel()) return;
    this.unavailable.set(false);
    try {
      const channel = new BroadcastChannel(`${appIdentity.id}:patterns:local-updates`);
      channel.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (
          data &&
          typeof data === 'object' &&
          'id' in data &&
          typeof data.id === 'string' &&
          'text' in data &&
          typeof data.text === 'string' &&
          data.text.length <= 160
        ) {
          this.append({ id: data.id, text: data.text });
        }
      };
      this.channel.set(channel);
    } catch {
      this.unavailable.set(true);
    }
  }

  protected disconnect(): void {
    this.channel()?.close();
    this.channel.set(null);
  }

  protected publish(): void {
    const text = this.draft().trim();
    const channel = this.channel();
    if (!text || !channel) return;
    const update: Update = { id: crypto.randomUUID(), text: text.slice(0, 160) };
    channel.postMessage(update);
    this.append(update);
    this.draft.set('');
  }

  private append(update: Update): void {
    this.updates.update((items) =>
      items.some((item) => item.id === update.id) ? items : [...items.slice(-19), update],
    );
  }
}
