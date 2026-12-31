import {
  Component,
  ElementRef,
  computed,
  inject,
  injectAsync,
  signal,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { MatChipListbox, MatChipOption } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { firstValueFrom } from 'rxjs';
import { dialogDefaults, snackBarDefaults } from '../../../core/design-system/material-defaults';
import { EmptyState } from '../../../shared/ui/empty-state/empty-state';
import type {
  ConfirmationData,
  ConfirmationDialog as ConfirmationDialogComponent,
} from '../../../shared/ui/confirmation-dialog/confirmation-dialog';
import { STARTER_PRESET } from '../../../core/presets/starter-preset';
import { ProjectReader } from '../ui/project-reader/project-reader';
import { ProjectTable } from '../ui/project-table/project-table';
import { ProjectList } from '../ui/project-list/project-list';
import { ProjectsStore } from '../data-access/projects-store';
import { Project, ProjectDraft, ProjectStatus, projectStatuses } from '../models/project';
import type { ProjectEditor as ProjectEditorComponent } from '../ui/project-editor/project-editor';

@Component({
  selector: 'app-projects-page',
  imports: [
    NgTemplateOutlet,
    MatButton,
    MatChipListbox,
    MatChipOption,
    MatIcon,
    MatFormField,
    MatLabel,
    MatInput,
    MatProgressBar,
    ProjectList,
    ProjectTable,
    ProjectReader,
    EmptyState,
  ],
  template: `
    <section class="space-y-6 compact:space-y-4 design-density" aria-labelledby="projects-heading">
      <ng-template #newProjectAction>
        <button
          #newProject
          matButton="filled"
          class="design-primary-action w-full medium:w-auto"
          type="button"
          (click)="openEditor()"
        >
          <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">add</mat-icon>
          New project
        </button>
      </ng-template>

      <ng-template #completionPanel>
        <div
          [attr.data-has-progress]="completedProjects() > 0"
          class="space-y-2 medium:min-w-48 design-energy-meter design-tonal-progress product:rounded-xl product:bg-tertiary-container product:p-4 product:text-on-tertiary-container product:medium:p-6 intelligence:rounded-lg"
        >
          <p class="type-label-lg">Projects completed</p>
          <p
            class="type-title-lg product:type-display-sm-emphasized intelligence:type-headline-lg-emphasized"
          >
            {{ completedProjects() }}<span class="type-title-md"> / {{ projects().length }}</span>
          </p>
          <mat-progress-bar aria-label="Project completion" [value]="completionPercentage()" />
        </div>
      </ng-template>

      <header
        class="space-y-4 essential:border-b essential:border-outline-variant essential:pb-5 content:border-b content:border-outline-variant content:pb-5 business:border-b business:border-outline-variant business:pb-4 product:rounded-2xl product:bg-primary-container product:p-5 product:text-on-primary-container product:medium:p-8 intelligence:pb-2"
      >
        <div
          class="grid gap-4 medium:grid-cols-[minmax(0,1fr)_auto] medium:items-center product:medium:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)]"
        >
          <div class="min-w-0 space-y-3">
            <h1
              id="projects-heading"
              class="type-headline-md essential:type-headline-lg product:type-headline-lg-emphasized product:medium:type-display-md-emphasized content:type-headline-lg content:medium:type-display-sm intelligence:type-headline-lg-emphasized intelligence:medium:type-display-md-emphasized"
            >
              Projects
            </h1>
            <p
              class="type-body-sm essential:text-on-surface-variant business:text-on-surface-variant content:text-on-surface-variant intelligence:text-on-surface-variant"
            >
              Local demo · changes reset on reload.
            </p>
            @if (!business() && !intelligence()) {
              <div class="design-touch-actions">
                <ng-container *ngTemplateOutlet="newProjectAction" />
              </div>
            }
          </div>
          @if (intelligence()) {
            <div class="design-touch-actions">
              <ng-container *ngTemplateOutlet="newProjectAction" />
            </div>
          } @else {
            <ng-container *ngTemplateOutlet="completionPanel" />
          }
        </div>
      </header>

      <div
        class="intelligence:grid intelligence:gap-6 intelligence:expanded:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] intelligence:expanded:items-start"
      >
        <div class="min-w-0 space-y-6 compact:space-y-4 intelligence:space-y-4">
          <div
            class="grid gap-3 medium:grid-cols-2 business:expanded:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] business:expanded:items-center intelligence:rounded-xl intelligence:p-1 intelligence:grid-cols-1 design-intelligence-search"
          >
            <mat-form-field class="w-full" floatLabel="always">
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
            @if (!intelligence()) {
              <mat-form-field class="w-full">
                <mat-label>Filter by status</mat-label>
                <select #status matNativeControl (change)="setFilter(status.value)">
                  <option value="all" [selected]="filter() === 'all'">All statuses</option>
                  @for (status of statuses; track status.value) {
                    <option [value]="status.value" [selected]="filter() === status.value">
                      {{ status.label }}
                    </option>
                  }
                </select>
              </mat-form-field>
            }
            @if (business()) {
              <div class="design-touch-actions medium:col-span-2 expanded:col-span-1">
                <ng-container *ngTemplateOutlet="newProjectAction" />
              </div>
            }
          </div>
          @if (intelligence()) {
            @defer (when intelligence()) {
              <mat-chip-listbox
                aria-label="Filter by status"
                [value]="filter() === 'all' ? null : filter()"
                (change)="setFilter($event.value)"
              >
                @for (status of statuses; track status.value) {
                  <mat-chip-option [value]="status.value">{{ status.label }}</mat-chip-option>
                }
              </mat-chip-listbox>
            }
          }
          <div class="flex flex-wrap items-center justify-between gap-2 design-touch-actions">
            <p id="projects-list" role="status" class="type-label-lg text-on-surface-variant">
              {{ filteredProjects().length }} of {{ projects().length }} projects
            </p>
            @if (intelligence() && (query() || filter() !== 'all')) {
              <button matButton type="button" (click)="clearFilters(); search.focus()">
                Clear filters
              </button>
            }
          </div>
          @if (filteredProjects().length) {
            @if (business()) {
              <div class="hidden expanded:block">
                @defer (when business()) {
                  <app-project-table
                    [projects]="filteredProjects()"
                    (editProject)="openEditor($event)"
                    (deleteProject)="confirmDelete($event)"
                  />
                }
              </div>
            }
            @if (preset() === 'content') {
              @defer (when preset() === 'content') {
                <app-project-reader
                  [projects]="filteredProjects()"
                  (editProject)="openEditor($event)"
                  (deleteProject)="confirmDelete($event)"
                />
              }
            } @else {
              <app-project-list
                [class]="business() ? 'expanded:hidden' : ''"
                [projects]="filteredProjects()"
                (editProject)="openEditor($event)"
                (deleteProject)="confirmDelete($event)"
              />
            }
          } @else if (projects().length) {
            <app-empty-state
              title="No matching projects"
              description="Try a different search or status."
            >
              @if (!intelligence()) {
                <button matButton="outlined" type="button" (click)="clearFilters()">
                  Clear filters
                </button>
              }
            </app-empty-state>
          } @else {
            <app-empty-state title="No projects yet" description="Create a project to get started.">
              <button matButton="filled" type="button" (click)="openEditor()">
                <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">add</mat-icon>
                Create project
              </button>
            </app-empty-state>
          }
        </div>
        @if (intelligence()) {
          <aside
            aria-label="Project overview"
            class="min-w-0 self-start space-y-4 rounded-xl bg-surface-container-low p-4 medium:p-5"
          >
            <h2 class="type-title-lg-emphasized">Overview</h2>
            <ng-container *ngTemplateOutlet="completionPanel" />
            <dl class="space-y-3 type-body-md">
              <div class="flex items-center justify-between gap-3">
                <dt class="text-on-surface-variant">In progress</dt>
                <dd class="type-title-md">{{ statusCounts().active }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-on-surface-variant">Planned</dt>
                <dd class="type-title-md">{{ statusCounts().planned }}</dd>
              </div>
            </dl>
          </aside>
        }
      </div>
    </section>
  `,
})
export class ProjectsPage {
  private readonly store = inject(ProjectsStore);
  private readonly loadDialog = injectAsync(() =>
    import('@angular/material/dialog').then((m) => m.MatDialog),
  );
  private readonly loadSnackBar = injectAsync(() =>
    import('@angular/material/snack-bar').then((m) => m.MatSnackBar),
  );
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly newProject = viewChild.required<unknown, ElementRef<HTMLButtonElement>>(
    'newProject',
    { read: ElementRef },
  );

  protected readonly preset = inject(STARTER_PRESET);
  protected readonly business = computed(() => this.preset() === 'business');
  protected readonly intelligence = computed(() => this.preset() === 'intelligence');
  protected readonly statuses = projectStatuses;
  protected readonly projects = this.store.projects;
  protected readonly statusCounts = computed(() =>
    this.projects().reduce(
      (counts, project) => {
        counts[project.status]++;
        return counts;
      },
      { planned: 0, active: 0, done: 0 },
    ),
  );
  protected readonly completedProjects = computed(() => this.statusCounts().done);
  protected readonly completionPercentage = computed(() =>
    this.projects().length ? (this.completedProjects() / this.projects().length) * 100 : 0,
  );
  protected readonly query = signal('');
  protected readonly filter = signal<ProjectStatus | 'all'>('all');
  protected readonly filteredProjects = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.filter();
    return this.projects().filter(
      (project) =>
        (status === 'all' || status === project.status) &&
        (!query || (project.name + ' ' + project.description).toLowerCase().includes(query)),
    );
  });

  protected setFilter(value: string | null | undefined): void {
    const status = projectStatuses.find((option) => option.value === value)?.value;
    this.filter.set(status ?? 'all');
  }

  protected clearFilters(): void {
    this.query.set('');
    this.filter.set('all');
  }

  protected async openEditor(project?: Project): Promise<void> {
    const [dialog, { ProjectEditor }] = await Promise.all([
      this.loadDialog(),
      import('../ui/project-editor/project-editor'),
    ]);
    if (dialog.openDialogs.length) return;
    const result = await firstValueFrom(
      dialog
        .open<ProjectEditorComponent, Project | null, ProjectDraft>(ProjectEditor, {
          ...dialogDefaults,
          data: project ?? null,
          viewContainerRef: this.viewContainerRef,
          width: '32rem',
        })
        .afterClosed(),
    );
    if (!result) return;
    if (project) {
      this.store.update(project.id, result);
      if (!this.filteredProjects().some((item) => item.id === project.id)) this.clearFilters();
      await this.notify('Project updated.');
    } else {
      this.store.create(result);
      this.clearFilters();
      await this.notify('Project created.');
    }
  }

  protected async confirmDelete(project: Project): Promise<void> {
    const [dialog, { ConfirmationDialog, confirmationOptions }] = await Promise.all([
      this.loadDialog(),
      import('../../../shared/ui/confirmation-dialog/confirmation-dialog'),
    ]);
    if (dialog.openDialogs.length) return;
    const confirmed = await firstValueFrom(
      dialog
        .open<ConfirmationDialogComponent, ConfirmationData, boolean>(ConfirmationDialog, {
          ...dialogDefaults,
          ...confirmationOptions({
            title: `Delete ${project.name}?`,
            message: "This removes the project from this session. You can't undo this action.",
            confirmLabel: 'Delete project',
            intent: 'destructive',
          }),
          viewContainerRef: this.viewContainerRef,
        })
        .afterClosed(),
    );
    if (confirmed) {
      this.store.remove(project.id);
      this.newProject().nativeElement.focus();
      await this.notify('Project deleted.');
    }
  }

  private async notify(message: string): Promise<void> {
    const snackBar = await this.loadSnackBar();
    snackBar.open(message, 'Dismiss', snackBarDefaults);
  }
}
