import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';
import { type Project, type ProjectStatus, projectStatusDetails } from '../../models/project';

@Component({
  selector: 'app-project-list',
  host: { class: 'block' },
  imports: [MatButton, MatIcon, MatCard],
  template: `
    <div
      role="list"
      aria-label="Projects"
      class="grid gap-2 essential:gap-0 essential:divide-y essential:divide-outline-variant intelligence:gap-0 intelligence:divide-y intelligence:divide-outline-variant product:gap-4 product:medium:grid-cols-2 product:large:grid-cols-3"
    >
      @for (project of projects(); track project.id) {
        <div role="listitem" class="flex min-w-0">
          <mat-card
            appearance="filled"
            class="h-full w-full min-w-0 gap-3 p-5 essential:px-0 essential:py-4 intelligence:px-0 intelligence:py-4 product:p-5 compact:gap-2 compact:p-3"
          >
            <div
              class="flex h-full flex-col gap-3 medium:flex-row medium:items-center product:medium:flex-col product:medium:items-start"
            >
              <div class="min-w-0 flex-1 space-y-2 product:w-full">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 class="type-title-md wrap-anywhere product:type-title-lg-emphasized">
                    {{ project.name }}
                  </h2>
                  <span
                    class="inline-flex items-center gap-1 type-label-md rounded-full px-3 py-1 essential:rounded-sm business:rounded-sm"
                    [class]="statusClasses[project.status]"
                  >
                    <mat-icon
                      fontSet="material-symbols-outlined"
                      aria-hidden="true"
                      inline
                      [class.design-symbol-complete]="project.status === 'done'"
                      >{{ statuses[project.status].symbol }}</mat-icon
                    >
                    {{ statuses[project.status].label }}
                  </span>
                </div>
                <p class="type-body-md wrap-anywhere text-on-surface-variant">
                  {{ project.description || 'No description' }}
                </p>
              </div>
              <div class="design-touch-actions flex flex-wrap items-center gap-2 product:mt-auto">
                <button
                  matButton="tonal"
                  type="button"
                  [attr.aria-label]="'Edit ' + project.name"
                  (click)="editProject.emit(project)"
                >
                  <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">edit</mat-icon>
                  Edit
                </button>
                <button
                  matButton
                  type="button"
                  [attr.aria-label]="'Delete ' + project.name"
                  (click)="deleteProject.emit(project)"
                >
                  <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">delete</mat-icon>
                  Delete
                </button>
              </div>
            </div>
          </mat-card>
        </div>
      }
    </div>
  `,
})
export class ProjectList {
  readonly projects = input.required<readonly Project[]>();
  readonly editProject = output<Project>();
  readonly deleteProject = output<Project>();

  protected readonly statuses = projectStatusDetails;
  protected readonly statusClasses: Record<ProjectStatus, string> = {
    planned: 'bg-surface-container-high text-on-surface-variant',
    active: 'bg-primary-container text-on-primary-container',
    done: 'bg-tertiary-container text-on-tertiary-container',
  };
}
