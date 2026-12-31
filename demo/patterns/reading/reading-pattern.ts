import { Component, computed, linkedSignal, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { InteractionState } from '../../../src/app/shared/ui/interaction-state/interaction-state';

const articles = [
  {
    id: 'signals',
    title: 'Start with signals',
    summary:
      'Use signals for values that change, and computed signals for values derived from them. Keep the source of truth in one place rather than copying the same state into multiple fields.',
    link: 'https://angular.dev/guide/signals',
  },
  {
    id: 'resources',
    title: 'Read data reactively',
    summary:
      'Use a resource for asynchronous reads when their inputs change. Let its loading, value and error signals drive the view directly.',
    link: 'https://angular.dev/guide/signals/resource',
  },
  {
    id: 'defer',
    title: 'Load only what is needed',
    summary:
      'Lazy-load routes and defer expensive UI until it becomes relevant. Keep meaningful content visible while deferred features are loading.',
    link: 'https://angular.dev/guide/templates/defer',
  },
];

function toggleMembership(items: readonly string[], id: string): readonly string[] {
  return items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
}

@Component({
  selector: 'app-reading-pattern',
  imports: [MatButton, MatFormField, MatLabel, MatInput, MatProgressBar, InteractionState],
  template: `
    <section class="space-y-5 py-5" aria-labelledby="reading-heading">
      <header class="space-y-1">
        <h2 id="reading-heading" class="type-title-lg">Reading and learning</h2>
        <p class="type-body-sm text-on-surface-variant">
          A searchable local reading list, with bookmarks and progress.
        </p>
      </header>
      <div class="layout-rail">
        <aside class="min-w-0 space-y-3">
          <mat-form-field class="w-full">
            <mat-label>Find an article</mat-label>
            <input
              matInput
              #search
              type="search"
              [value]="query()"
              (input)="query.set(search.value)"
            />
          </mat-form-field>
          <p role="status" class="type-label-lg">
            {{ completed().length }} of {{ articles.length }} read
          </p>
          <mat-progress-bar
            aria-label="Reading progress"
            [value]="(completed().length / articles.length) * 100"
          />
          <nav aria-label="Reading list" class="grid gap-1">
            @for (article of matching(); track article.id) {
              <button
                type="button"
                class="min-h-12 rounded-md px-3 py-2 text-start type-label-lg hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
                [attr.aria-pressed]="selected()?.id === article.id"
                [class.bg-secondary-container]="selected()?.id === article.id"
                [class.text-on-secondary-container]="selected()?.id === article.id"
                (click)="selected.set(article)"
              >
                {{ article.title }}
                @if (bookmarks().includes(article.id)) {
                  <span class="block type-label-sm">Bookmarked</span>
                }
              </button>
            }
          </nav>
        </aside>
        <div class="min-w-0 rounded-xl bg-surface-container-low p-5 medium:p-7">
          @if (selected(); as article) {
            <article class="layout-reading space-y-5">
              <h3 class="type-headline-md-emphasized">{{ article.title }}</h3>
              <p class="type-body-lg">{{ article.summary }}</p>
              <a
                class="inline-flex min-h-12 items-center text-primary underline underline-offset-2"
                [href]="article.link"
                >Read the official Angular guide</a
              >
              <div class="flex flex-wrap gap-2">
                <button type="button" matButton="tonal" (click)="toggleBookmark(article.id)">
                  {{ bookmarks().includes(article.id) ? 'Remove bookmark' : 'Bookmark' }}
                </button>
                <button type="button" matButton="filled" (click)="toggleRead(article.id)">
                  {{ completed().includes(article.id) ? 'Mark unread' : 'Mark read' }}
                </button>
              </div>
            </article>
          } @else {
            <app-interaction-state title="No articles found" description="Try another search.">
              <button type="button" matButton="tonal" (click)="clearSearch(search)">
                Clear search
              </button>
            </app-interaction-state>
          }
        </div>
      </div>
    </section>
  `,
})
export class ReadingPattern {
  protected readonly articles = articles;
  protected readonly query = signal('');
  protected readonly matching = computed(() => {
    const term = this.query().trim().toLowerCase();
    return articles.filter((article) => article.title.toLowerCase().includes(term));
  });
  protected readonly selected = linkedSignal<
    typeof articles,
    (typeof articles)[number] | undefined
  >({
    source: this.matching,
    computation: (matches, previous) =>
      matches.find((article) => article.id === previous?.value?.id) ?? matches[0],
  });
  protected readonly bookmarks = signal<readonly string[]>([]);
  protected readonly completed = signal<readonly string[]>([]);

  protected toggleBookmark(id: string): void {
    this.bookmarks.update((items) => toggleMembership(items, id));
  }

  protected toggleRead(id: string): void {
    this.completed.update((items) => toggleMembership(items, id));
  }

  protected clearSearch(search: HTMLInputElement): void {
    this.query.set('');
    search.focus();
  }
}
