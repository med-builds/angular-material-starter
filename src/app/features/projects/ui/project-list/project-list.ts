import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { Project, ProjectStatus, projectStatuses } from '../../models/project';

@Component({
  selector: 'app-project-list',
  host: { class: 'block' },
  imports: [MatButton, MatCard],
  template: `
    <div class="grid gap-2">
      @for (project of projects(); track project.id) {
        <mat-card appearance="filled" class="gap-3 p-5 compact:gap-2 compact:p-3">
          <div class="flex flex-col gap-3 medium:flex-row medium:items-center">
            <div class="min-w-0 flex-1 space-y-2">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 class="type-title-lg-emphasized wrap-anywhere">{{ project.name }}</h2>
                <span
                  class="type-label-md rounded-full px-3 py-1"
                  [class]="statusClasses[project.status]"
                >
                  {{ statusLabels[project.status] }}
                </span>
              </div>
              <p class="type-body-md wrap-anywhere text-on-surface-variant">
                {{ project.description || 'No description' }}
              </p>
            </div>
            <div class="design-touch-actions flex flex-wrap items-center gap-2">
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
          </div>
        </mat-card>
      }
    </div>
  `,
})
export class ProjectList {
  readonly projects = input.required<readonly Project[]>();
  readonly editProject = output<Project>();
  readonly deleteProject = output<Project>();

  protected readonly statusLabels = Object.fromEntries(
    projectStatuses.map(({ value, label }) => [value, label]),
  ) as Record<ProjectStatus, string>;
  protected readonly statusClasses: Record<ProjectStatus, string> = {
    planned: 'bg-surface-container-high text-on-surface-variant',
    active: 'bg-primary-container text-on-primary-container',
    done: 'bg-tertiary-container text-on-tertiary-container',
  };
}
