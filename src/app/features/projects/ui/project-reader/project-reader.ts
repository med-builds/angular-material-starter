import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import {
  MatListItemLine,
  MatListItemTitle,
  MatListOption,
  MatSelectionList,
} from '@angular/material/list';
import { type Project, projectStatusDetails } from '../../models/project';

@Component({
  selector: 'app-project-reader',
  host: { class: 'block' },
  imports: [
    MatButton,
    MatIcon,
    MatCard,
    MatFormField,
    MatLabel,
    MatInput,
    MatSelectionList,
    MatListOption,
    MatListItemTitle,
    MatListItemLine,
  ],
  template: `
    <div
      class="grid min-w-0 grid-cols-1 gap-4 expanded:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] expanded:items-start expanded:gap-6"
    >
      <div class="expanded:hidden">
        <mat-form-field class="w-full" appearance="outline" subscriptSizing="dynamic">
          <mat-label>Project to read</mat-label>
          <select
            matNativeControl
            #mobile
            (change)="select(mobile.value)"
            aria-controls="project-reading-pane"
          >
            @for (project of projects(); track project.id) {
              <option [value]="project.id" [selected]="project.id === selectedId()">
                {{ project.name }}
              </option>
            }
          </select>
        </mat-form-field>
      </div>

      <div class="hidden expanded:block">
        <mat-selection-list
          class="rounded-lg bg-surface-container-low p-2"
          aria-label="Project index"
          aria-controls="project-reading-pane"
          [multiple]="false"
          [hideSingleSelectionIndicator]="true"
          (selectionChange)="select($event.options[0]?.value)"
        >
          @for (project of projects(); track project.id) {
            <mat-list-option
              [value]="project.id"
              [selected]="project.id === selectedId()"
              [lines]="2"
            >
              <span matListItemTitle>{{ project.name }}</span>
              <span matListItemLine>{{ statuses[project.status].label }}</span>
            </mat-list-option>
          }
        </mat-selection-list>
      </div>
      @if (selected(); as project) {
        <mat-card appearance="filled" class="min-w-0 max-w-full p-4 medium:p-8">
          <article id="project-reading-pane" aria-labelledby="reader-heading" class="space-y-5">
            <p
              class="flex items-center gap-1 type-label-lg text-on-surface-variant"
              aria-live="polite"
            >
              <mat-icon
                fontSet="material-symbols-outlined"
                aria-hidden="true"
                inline
                [class.design-symbol-complete]="project.status === 'done'"
                >{{ statuses[project.status].symbol }}</mat-icon
              >
              {{ statuses[project.status].label }}
            </p>
            <h2 id="reader-heading" class="type-headline-md wrap-anywhere medium:type-display-sm">
              {{ project.name }}
            </h2>
            <p class="max-w-prose type-body-lg whitespace-pre-wrap wrap-anywhere">
              {{ project.description || 'No description' }}
            </p>
            <div
              class="design-touch-actions flex flex-wrap gap-2 border-t border-outline-variant pt-4"
            >
              <button
                matButton="tonal"
                type="button"
                [attr.aria-label]="'Edit ' + project.name"
                (click)="editProject.emit(project)"
              >
                Edit
              </button>
              <button
                matButton
                type="button"
                [attr.aria-label]="'Delete ' + project.name"
                (click)="deleteProject.emit(project)"
              >
                Delete
              </button>
            </div>
          </article>
        </mat-card>
      }
    </div>
  `,
})
export class ProjectReader {
  readonly projects = input.required<readonly Project[]>();
  readonly editProject = output<Project>();
  readonly deleteProject = output<Project>();

  protected readonly selectedId = linkedSignal<readonly Project[], number | null>({
    source: this.projects,
    computation: (projects, previous) => {
      const current = previous?.value;
      return projects.some((project) => project.id === current)
        ? (current ?? null)
        : (projects[0]?.id ?? null);
    },
  });
  protected readonly selected = computed(() =>
    this.projects().find((project) => project.id === this.selectedId()),
  );
  protected select(id: unknown): void {
    const projectId = typeof id === 'string' ? Number(id) : id;
    if (
      typeof projectId === 'number' &&
      this.projects().some((project) => project.id === projectId)
    ) {
      this.selectedId.set(projectId);
    }
  }
  protected readonly statuses = projectStatusDetails;
}
