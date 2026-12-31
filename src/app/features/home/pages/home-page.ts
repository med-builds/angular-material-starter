import { Component, linkedSignal, signal } from '@angular/core';
import { form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-home-page',
  imports: [MatButton, MatFormField, MatLabel, MatInput, MatError, FormField, FormRoot],
  template: `
    <h1 class="type-headline-md-emphasized mb-4">Home</h1>
    <form [formRoot]="projectForm" class="flex flex-col gap-4 medium:flex-row medium:items-start">
      <mat-form-field>
        <mat-label>Project name</mat-label>
        <input matInput [formField]="projectForm.name" />
        @for (error of projectForm.name().errors(); track error.kind) {
          <mat-error>{{ error.message }}</mat-error>
        }
      </mat-form-field>
      <button
        matButton="filled"
        type="submit"
        class="medium:mt-2"
        [disabled]="projectForm().submitting()"
      >
        Validate
      </button>
    </form>
    <p role="status" class="type-body-md text-on-surface-variant">
      @if (validatedName(); as name) {
        Validated locally: {{ name }}
      }
    </p>
  `,
})
export class HomePage {
  private readonly model = signal({ name: '' });
  protected readonly validatedName = linkedSignal({
    source: () => this.model().name,
    computation: () => '',
  });
  protected readonly projectForm = form(
    this.model,
    (schema) => {
      required(schema.name, { message: 'Enter a project name.' });
      pattern(schema.name, /.*\S.*/, { message: 'Enter a non-blank project name.' });
    },
    {
      submission: {
        action: async (field) => {
          this.validatedName.set(field().value().name.trim());
        },
        onInvalid: (field) => {
          field.name().focusBoundControl();
        },
      },
    },
  );
}
