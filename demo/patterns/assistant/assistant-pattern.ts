import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { sampleDelay } from '../sample-delay';

const source = {
  title: 'Angular: Async reactivity with resources',
  url: 'https://angular.dev/guide/signals/resource',
};
const fixture = [
  'For reactive application reads, start with ',
  'Angular resources. Parameters determine when the loader runs. ',
  'Use the resource status to show loading and errors, ',
  'and let Angular cancel work that no longer matches the current request. ',
  'Keep explicit mutations separate and show their confirmed outcome.',
];
type StreamStatus = 'idle' | 'streaming' | 'stopped' | 'complete' | 'error';

function sampleStream(signal: AbortSignal): ReadableStream<string> {
  const chunks = fixture.values();
  return new ReadableStream({
    async pull(controller) {
      const next = chunks.next();
      if (next.done) {
        controller.close();
        return;
      }
      await sampleDelay(230, signal);
      controller.enqueue(next.value);
    },
  });
}

@Component({
  selector: 'app-assistant-pattern',
  imports: [MatButton, MatProgressBar],
  template: `
    <section class="layout-supporting gap-5 py-5" aria-labelledby="assistant-heading">
      <div class="min-w-0 space-y-4">
        <header class="space-y-1">
          <h2 id="assistant-heading" class="type-title-lg">AI interaction pattern</h2>
          <p class="type-body-sm text-on-surface-variant">
            Local text stream from a fixed sample. No AI model or external requests.
          </p>
        </header>
        <div
          class="space-y-3 rounded-xl bg-surface-container p-5 design-tonal-progress"
          [attr.data-has-progress]="running()"
        >
          <p class="type-label-md text-on-surface-variant">Sample question</p>
          <p class="type-title-md">How should an Angular application handle asynchronous reads?</p>
          <p role="status" class="type-label-lg">{{ statusLabel() }}</p>
          @if (running()) {
            <mat-progress-bar mode="indeterminate" aria-label="Receiving local stream" />
          }
          <div
            [attr.aria-busy]="running()"
            class="min-h-28 rounded-md bg-surface p-4 type-body-md wrap-anywhere"
          >
            {{ response() || 'Start the sample stream to see a response.' }}
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" matButton="filled" [disabled]="running()" (click)="start()">
              {{ status() === 'idle' ? 'Start sample' : 'Retry sample' }}
            </button>
            <button type="button" matButton="outlined" [disabled]="!running()" (click)="stop()">
              Stop
            </button>
          </div>
          @if (status() === 'complete') {
            <p class="type-body-sm text-on-surface-variant">
              Source:
              <a class="text-primary underline underline-offset-2" [href]="source.url">{{
                source.title
              }}</a>
            </p>
            <button
              #reviewAction
              type="button"
              matButton="tonal"
              [attr.aria-expanded]="reviewing()"
              aria-controls="review-panel"
              (click)="openReview()"
            >
              Review note
            </button>
          }
        </div>
      </div>
      <aside
        id="review-panel"
        class="min-w-0 space-y-4 rounded-lg bg-surface-container-low p-4 expanded:self-start"
      >
        <h3 #reviewHeading tabindex="-1" class="type-title-md">Review and control</h3>
        @if (reviewing()) {
          <p class="type-body-md">Add this exact sample response to your local notes?</p>
          <blockquote class="rounded-md bg-surface p-3 type-body-sm wrap-anywhere">
            {{ response() }}
          </blockquote>
          <div class="flex flex-wrap gap-2">
            <button type="button" matButton="outlined" (click)="closeReview()">Cancel</button>
            <button type="button" matButton="filled" (click)="approve()">Add to notes</button>
          </div>
        } @else {
          <p class="type-body-md text-on-surface-variant">
            Review the response before approving the local action. Nothing is sent to a service.
          </p>
        }
        @if (note(); as saved) {
          <div class="space-y-2 rounded-md bg-surface p-3">
            <p role="status" class="type-label-lg">Note added</p>
            <p class="type-body-sm wrap-anywhere">{{ saved }}</p>
            <button type="button" matButton (click)="clearNote()">Clear note</button>
          </div>
        }
      </aside>
    </section>
  `,
})
export class AssistantPattern {
  private controller?: AbortController;
  private readonly injector = inject(Injector);
  private readonly reviewAction = viewChild<unknown, ElementRef<HTMLButtonElement>>(
    'reviewAction',
    {
      read: ElementRef,
    },
  );
  private readonly reviewHeading = viewChild.required<ElementRef<HTMLElement>>('reviewHeading');
  protected readonly source = source;
  protected readonly status = signal<StreamStatus>('idle');
  protected readonly running = computed(() => this.status() === 'streaming');
  protected readonly response = signal('');
  protected readonly reviewing = signal(false);
  protected readonly note = signal('');
  protected readonly statusLabel = computed(
    () =>
      ({
        idle: 'Ready to start',
        streaming: 'Receiving local text…',
        stopped: 'Stopped — partial text kept',
        complete: 'Sample complete',
        error: 'Stream interrupted',
      })[this.status()],
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.controller?.abort());
  }

  protected async start(): Promise<void> {
    if (this.running()) return;
    const controller = new AbortController();
    this.controller = controller;
    this.reviewing.set(false);
    this.response.set('');
    this.status.set('streaming');
    const reader = sampleStream(controller.signal).getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        this.response.update((text) => text + value);
      }
      controller.signal.throwIfAborted();
      this.status.set('complete');
    } catch {
      this.status.set(controller.signal.aborted ? 'stopped' : 'error');
    } finally {
      reader.releaseLock();
      this.controller = undefined;
    }
  }

  protected stop(): void {
    this.controller?.abort();
  }

  protected openReview(): void {
    this.reviewing.set(true);
    afterNextRender(() => this.reviewHeading().nativeElement.focus(), { injector: this.injector });
  }

  protected closeReview(): void {
    this.reviewing.set(false);
    this.focusReviewAction();
  }

  protected clearNote(): void {
    this.note.set('');
    this.focusReviewAction();
  }

  private focusReviewAction(): void {
    afterNextRender(
      () => {
        (this.reviewAction()?.nativeElement ?? this.reviewHeading().nativeElement).focus();
      },
      { injector: this.injector },
    );
  }

  protected approve(): void {
    if (this.status() !== 'complete' || !this.reviewing()) return;
    this.note.set(this.response());
    this.closeReview();
  }
}
