import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
} from '@angular/material/table';
import { Project, ProjectStatus, projectStatuses } from '../../models/project';

@Component({
  selector: 'app-project-table',
  imports: [
    MatButton,
    MatTable,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatCell,
    MatCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
  ],
  template: `
    <div class="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-low">
      <table mat-table [dataSource]="projects()" aria-label="Projects" class="w-full">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Project</th>
          <td mat-cell *matCellDef="let project">
            <h2 class="type-title-md wrap-anywhere">{{ project.name }}</h2>
            <p class="type-body-sm wrap-anywhere text-on-surface-variant">
              {{ project.description }}
            </p>
          </td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let project">
            <span class="type-label-md">{{ statusLabel(project.status) }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let project">
            <div class="design-touch-actions flex flex-wrap items-center gap-1">
              <button
                matButton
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
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr
          mat-row
          *matRowDef="let row; columns: columns"
          class="hover:bg-surface-container-high focus-within:bg-surface-container-high"
        ></tr>
      </table>
    </div>
  `,
})
export class ProjectTable {
  readonly projects = input.required<readonly Project[]>();
  readonly editProject = output<Project>();
  readonly deleteProject = output<Project>();
  protected readonly columns = ['name', 'status', 'actions'];
  private readonly statusLabels = Object.fromEntries(
    projectStatuses.map(({ value, label }) => [value, label]),
  ) as Record<ProjectStatus, string>;

  protected statusLabel(status: ProjectStatus): string {
    return this.statusLabels[status];
  }
}
