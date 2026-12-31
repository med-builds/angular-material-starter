import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatLabel, MatHint } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { type Project, type ProjectDraft, projectStatuses } from '../../models/project';

@Component({
  selector: 'app-project-editor',
  imports: [
    MatButton,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormField,
    MatLabel,
    MatInput,
    MatHint,
    MatError,
    FormField,
    FormRoot,
  ],
  template: `
    <h2 mat-dialog-title>{{ project ? 'Edit project' : 'New project' }}</h2>
    <form [formRoot]="projectForm">
      <mat-dialog-content>
        <div class="flex flex-col gap-4">
          <mat-form-field class="w-full">
            <mat-label>Project name</mat-label>
            <input matInput [formField]="projectForm.name" autocomplete="off" />
            @for (error of projectForm.name().errors(); track error.kind) {
              <mat-error>{{ error.message }}</mat-error>
            }
          </mat-form-field>
          <mat-form-field class="w-full">
            <mat-label>Description</mat-label>
            <textarea matInput rows="3" [formField]="projectForm.description"></textarea>
            <mat-hint>Optional</mat-hint>
            @for (error of projectForm.description().errors(); track error.kind) {
              <mat-error>{{ error.message }}</mat-error>
            }
          </mat-form-field>
          <mat-form-field class="w-full">
            <mat-label>Status</mat-label>
            <select matNativeControl [formField]="projectForm.status">
              @for (status of statuses; track status.value) {
                <option [value]="status.value">{{ status.label }}</option>
              }
            </select>
          </mat-form-field>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button matButton mat-dialog-close type="button">Cancel</button>
        <button matButton="filled" type="submit" [disabled]="projectForm().submitting()">
          {{ project ? 'Save changes' : 'Create project' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
})
export class ProjectEditor {
  protected readonly project = inject<Project | null>(MAT_DIALOG_DATA);
  private readonly dialog = inject<MatDialogRef<ProjectEditor, ProjectDraft>>(MatDialogRef);
  protected readonly statuses = projectStatuses;
  private readonly model = signal<ProjectDraft>({
    name: this.project?.name ?? '',
    description: this.project?.description ?? '',
    status: this.project?.status ?? 'planned',
  });

  protected readonly projectForm = form(
    this.model,
    (schema) => {
      required(schema.name, { message: 'Enter a project name.' });
      pattern(schema.name, /.*\S.*/, { message: 'Enter a non-blank project name.' });
      maxLength(schema.name, 80, { message: 'Use 80 characters or fewer.' });
      maxLength(schema.description, 240, { message: 'Use 240 characters or fewer.' });
    },
    {
      submission: {
        action: async (field) => {
          const { name, description, status } = field().value();
          this.dialog.close({ name: name.trim(), description: description.trim(), status });
        },
        onInvalid: (field) => {
          (field.name().invalid() ? field.name() : field.description()).focusBoundControl();
        },
      },
    },
  );
}
