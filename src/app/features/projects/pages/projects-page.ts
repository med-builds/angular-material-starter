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
import { InteractionState } from '../../../shared/ui/interaction-state/interaction-state';
import type {
  ConfirmationData,
  ConfirmationDialog as ConfirmationDialogComponent,
} from '../../../shared/ui/confirmation-dialog/confirmation-dialog';
import { STARTER_PRESET } from '../../../core/presets/starter-preset';
import { ProjectReader } from '../ui/project-reader/project-reader';
import { ProjectTable } from '../ui/project-table/project-table';
import { ProjectList } from '../ui/project-list/project-list';
import { ProjectsStore } from '../data-access/projects-store';
import {
  type Project,
  type ProjectDraft,
  type ProjectStatus,
  projectStatuses,
} from '../models/project';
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
    InteractionState,
  ],
  templateUrl: './projects-page.html',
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
