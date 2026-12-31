import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import {
  MatChipGrid,
  MatChipRow,
  MatChipRemove,
  MatChipInput,
  MatChipInputEvent,
} from '@angular/material/chips';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerToggle,
  MatDateRangeInput,
  MatDateRangePicker,
  MatStartDate,
  MatEndDate,
} from '@angular/material/datepicker';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormField,
  MatLabel,
  MatHint,
  MatError,
  MatSuffix,
} from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MatTimepicker,
  MatTimepickerInput,
  MatTimepickerToggle,
} from '@angular/material/timepicker';
import { formFieldDefaults } from '../../core/design-system';
import { snackbarProviders } from '../../core/snackbar-defaults';

@Component({
  selector: 'app-forms',
  providers: [
    ...provideNativeDateAdapter(),
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: formFieldDefaults },
    ...snackbarProviders,
  ],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatButton,
    MatCheckbox,
    MatChipGrid,
    MatChipRow,
    MatChipRemove,
    MatChipInput,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDateRangeInput,
    MatDateRangePicker,
    MatStartDate,
    MatEndDate,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatSuffix,
    MatIcon,
    MatInput,
    MatRadioGroup,
    MatRadioButton,
    MatSelect,
    MatOption,
    MatSlideToggle,
    MatSlider,
    MatSliderThumb,
    MatTimepicker,
    MatTimepickerInput,
    MatTimepickerToggle,
  ],
  templateUrl: './forms.html',
})
export class Forms {
  private readonly snackbar = inject(MatSnackBar);
  protected readonly name = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2)],
  });
  protected readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly description = signal('');
  protected readonly category = signal('Design');
  protected readonly query = signal('');
  protected readonly suggestions = [
    'Angular',
    'Material Design',
    'Tailwind CSS',
    'TypeScript',
    'Accessibility',
  ];
  protected readonly matches = computed(() =>
    this.suggestions.filter((item) => item.toLowerCase().includes(this.query().toLowerCase())),
  );
  protected readonly date = signal<Date | null>(null);
  protected readonly time = signal<Date | null>(null);
  protected readonly startDate = signal<Date | null>(null);
  protected readonly endDate = signal<Date | null>(null);
  protected readonly notifications = signal(true);
  protected readonly accepted = signal(false);
  protected readonly preference = signal('Daily');
  protected readonly volume = signal(40);
  protected readonly tags = signal(['Angular', 'Material']);
  protected readonly submitted = signal(false);

  protected addTag(event: MatChipInputEvent): void {
    const value = event.value.trim();
    if (value && !this.tags().includes(value)) this.tags.update((tags) => [...tags, value]);
    event.chipInput.clear();
  }

  protected removeTag(value: string): void {
    this.tags.update((tags) => tags.filter((tag) => tag !== value));
  }

  protected submit(): void {
    this.submitted.set(false);
    if (this.name.invalid || this.email.invalid || !this.accepted()) {
      this.name.markAsTouched();
      this.email.markAsTouched();
      this.snackbar.open('Enter a valid name and email, then confirm the example.', 'Dismiss');
      return;
    }
    this.submitted.set(true);
    this.snackbar.open('Example form saved locally.', 'Dismiss');
  }
}
