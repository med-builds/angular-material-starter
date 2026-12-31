import {
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  TemplateRef,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import {
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { firstValueFrom } from 'rxjs';
import { ProjectsStore } from '../data-access/projects-store';
import { Project, ProjectDraft, ProjectStatus, projectStatuses } from '../models/project';
import type { ProjectEditor as ProjectEditorComponent } from '../ui/project-editor';

@Component({
  selector: 'app-projects-page',
  imports: [
    MatButton,
    MatCard,
    MatFormField,
    MatLabel,
    MatInput,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
  ],
  template: `
    <section class="space-y-6" aria-labelledby="projects-heading">
      <header class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1">
          <h1 id="projects-heading" class="type-headline-md-emphasized">Projects</h1>
          <p class="type-body-md text-on-surface-variant">Local demo · changes reset on reload.</p>
        </div>
        <button #newProject matButton="filled" type="button" (click)="openEditor()">
          New project
        </button>
      </header>

      <div class="grid gap-3 medium:grid-cols-2">
        <mat-form-field class="w-full">
          <mat-label>Search projects</mat-label>
          <input
            #search
            matInput
            type="search"
            [value]="query()"
            (input)="query.set(search.value)"
            autocomplete="off"
          />
        </mat-form-field>
        <mat-form-field class="w-full">
          <mat-label>Filter by status</mat-label>
          <select #status matNativeControl [value]="filter()" (change)="setFilter(status.value)">
            <option value="all">All statuses</option>
            @for (status of statuses; track status.value) {
              <option [value]="status.value">{{ status.label }}</option>
            }
          </select>
        </mat-form-field>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="type-label-lg text-on-surface-variant">
          {{ filteredProjects().length }} of {{ projects().length }} projects
        </p>
        <p role="status" class="type-body-sm text-on-surface-variant">{{ announcement() }}</p>
      </div>

      @if (filteredProjects().length) {
        <div class="grid gap-3 medium:grid-cols-2">
          @for (project of filteredProjects(); track project.id) {
            <mat-card appearance="outlined" class="gap-3 p-4">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <h2 class="type-title-lg wrap-anywhere">{{ project.name }}</h2>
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
              <div class="mt-auto flex flex-wrap items-center gap-2">
                <button
                  matButton="outlined"
                  type="button"
                  [attr.aria-label]="'Edit ' + project.name"
                  (click)="openEditor(project)"
                >
                  Edit
                </button>
                <button
                  matButton
                  type="button"
                  [attr.aria-label]="'Delete ' + project.name"
                  (click)="confirmDelete(project)"
                >
                  Delete
                </button>
              </div>
            </mat-card>
          }
        </div>
      } @else {
        <section class="space-y-3 rounded-xl bg-surface-container-low p-6 text-center">
          <h2 class="type-title-lg">
            {{ projects().length ? 'No matching projects' : 'No projects yet' }}
          </h2>
          @if (projects().length) {
            <p class="type-body-md text-on-surface-variant">Try a different search or status.</p>
            <button matButton="outlined" type="button" (click)="clearFilters()">
              Clear filters
            </button>
          } @else {
            <p class="type-body-md text-on-surface-variant">Create a project to get started.</p>
            <button matButton="filled" type="button" (click)="openEditor()">Create project</button>
          }
        </section>
      }
    </section>
    <ng-template #deleteDialog let-project>
      <h2 mat-dialog-title>Delete project?</h2>
      <mat-dialog-content>
        Delete "{{ project.name }}" from this demo? This cannot be undone.
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button matButton mat-dialog-close>Cancel</button>
        <button matButton="filled" [mat-dialog-close]="true">Delete</button>
      </mat-dialog-actions>
    </ng-template>
  `,
})
export class ProjectsPage {
  private readonly store = inject(ProjectsStore);
  private readonly dialog = inject(MatDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly deleteDialog = viewChild.required<TemplateRef<unknown>>('deleteDialog');
  private readonly newProject = viewChild.required<unknown, ElementRef<HTMLButtonElement>>(
    'newProject',
    { read: ElementRef },
  );

  protected readonly statuses = projectStatuses;
  protected readonly projects = this.store.projects;
  protected readonly query = signal('');
  protected readonly filter = signal<ProjectStatus | 'all'>('all');
  protected readonly announcement = signal('');
  protected readonly statusLabels = Object.fromEntries(
    projectStatuses.map(({ value, label }) => [value, label]),
  ) as Record<ProjectStatus, string>;
  protected readonly statusClasses: Record<ProjectStatus, string> = {
    planned: 'bg-surface-container-high text-on-surface-variant',
    active: 'bg-primary-container text-on-primary-container',
    done: 'bg-tertiary-container text-on-tertiary-container',
  };
  protected readonly filteredProjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.filter();
    return this.projects().filter(
      (project) =>
        (status === 'all' || status === project.status) &&
        (!query || (project.name + ' ' + project.description).toLowerCase().includes(query)),
    );
  });

  protected setFilter(value: string): void {
    const status = projectStatuses.find((option) => option.value === value)?.value;
    this.filter.set(status ?? 'all');
  }

  protected clearFilters(): void {
    this.query.set('');
    this.filter.set('all');
  }

  protected async openEditor(project?: Project): Promise<void> {
    if (this.dialog.openDialogs.length) return;
    const { ProjectEditor } = await import('../ui/project-editor');
    if (this.dialog.openDialogs.length) return;
    const result = await firstValueFrom(
      this.dialog
        .open<ProjectEditorComponent, Project | null, ProjectDraft>(ProjectEditor, {
          data: project ?? null,
          viewContainerRef: this.viewContainerRef,
          width: '32rem',
          maxWidth: 'calc(100vw - 2rem)',
        })
        .afterClosed(),
    );
    if (!result) return;
    if (project) {
      this.store.update(project.id, result);
      if (!this.filteredProjects().some((item) => item.id === project.id)) this.clearFilters();
      this.announcement.set('Project updated.');
    } else {
      this.store.create(result);
      this.clearFilters();
      this.announcement.set('Project created.');
    }
  }

  protected async confirmDelete(project: Project): Promise<void> {
    const confirmed = await firstValueFrom(
      this.dialog
        .open<unknown, Project, boolean>(this.deleteDialog(), {
          data: project,
          viewContainerRef: this.viewContainerRef,
        })
        .afterClosed(),
    );
    if (confirmed) {
      this.store.remove(project.id);
      this.newProject().nativeElement.focus();
      this.announcement.set('Project deleted.');
    }
  }
}
