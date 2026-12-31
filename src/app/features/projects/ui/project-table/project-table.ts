import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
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
import { type Project, type ProjectStatus, projectStatusDetails } from '../../models/project';

@Component({
  selector: 'app-project-table',
  imports: [
    MatButton,
    MatIcon,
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
            <span class="inline-flex items-center gap-1 type-label-md">
              <mat-icon
                fontSet="material-symbols-outlined"
                aria-hidden="true"
                inline
                [class.design-symbol-complete]="project.status === 'done'"
                >{{ statusDetails(project.status).symbol }}</mat-icon
              >
              {{ statusDetails(project.status).label }}
            </span>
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
  protected statusDetails(status: ProjectStatus) {
    return projectStatusDetails[status];
  }
}
