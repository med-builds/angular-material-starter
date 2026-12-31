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
import { MatProgressBar } from '@angular/material/progress-bar';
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
    MatProgressBar,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
  ],
  template: `
    <section class="space-y-6" aria-labelledby="projects-heading">
      <header
        class="space-y-4 rounded-2xl bg-primary-container p-5 text-on-primary-container medium:p-8"
      >
        <div class="flex flex-col gap-5 medium:flex-row medium:items-center medium:justify-between">
          <div class="space-y-2">
            <h1
              id="projects-heading"
              class="type-headline-lg-emphasized medium:type-display-sm-emphasized"
            >
              Projects
            </h1>
            <p class="type-body-md">Local demo · changes reset on reload.</p>
          </div>
          <div class="space-y-2 medium:w-56">
            <p class="type-display-sm-emphasized">
              {{ completedProjects() }}<span class="type-title-lg"> / {{ projects().length }}</span>
            </p>
            <p class="type-label-lg">Projects completed</p>
            <mat-progress-bar aria-label="Project completion" [value]="completionPercentage()" />
          </div>
        </div>
        <button
          #newProject
          matButton="filled"
          class="design-primary-action w-full medium:w-auto"
          type="button"
          (click)="openEditor()"
        >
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
        <div class="grid gap-2">
          @for (project of filteredProjects(); track project.id) {
            <mat-card appearance="filled" class="gap-3 p-5">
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
                <div class="flex flex-wrap items-center gap-2">
                  <button
                    matButton="tonal"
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
              </div>
            </mat-card>
          }
        </div>
      } @else {
        <section class="space-y-3 rounded-xl-increased bg-surface-container-low p-6 text-center">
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
      <h2 mat-dialog-title class="wrap-anywhere">Delete {{ project.name }}?</h2>
      <mat-dialog-content id="delete-project-description">
        This removes the project from this session. You can't undo this action.
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button matButton mat-dialog-close type="button">Cancel</button>
        <button
          matButton="filled"
          class="design-destructive-action"
          type="button"
          [mat-dialog-close]="true"
        >
          Delete project
        </button>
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
  protected readonly completedProjects = computed(
    () => this.projects().filter((project) => project.status === 'done').length,
  );
  protected readonly completionPercentage = computed(() =>
    this.projects().length ? (this.completedProjects() / this.projects().length) * 100 : 0,
  );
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
    if (this.dialog.openDialogs.length) return;
    const confirmed = await firstValueFrom(
      this.dialog
        .open<unknown, Project, boolean>(this.deleteDialog(), {
          data: project,
          viewContainerRef: this.viewContainerRef,
          role: 'alertdialog',
          ariaModal: true,
          ariaDescribedBy: 'delete-project-description',
          autoFocus: 'first-tabbable',
          width: '28rem',
          maxWidth: 'calc(100vw - 2rem)',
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
