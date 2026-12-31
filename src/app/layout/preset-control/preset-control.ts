import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Appearance, applyAppearance } from '../../core/design-system/appearance';
import {
  STARTER_PRESET,
  applyStarterPreset,
  starterPresets,
} from '../../core/presets/starter-preset';

@Component({
  selector: 'app-preset-control',
  imports: [MatFormField, MatLabel, MatInput],
  template: `
    @defer (on immediate) {
      <section aria-label="Starter preview" class="grid gap-3 medium:grid-cols-2 design-density">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Preset</mat-label>
          <select
            matNativeControl
            #appPreset
            aria-label="Application preset"
            (change)="setPreset(appPreset.value)"
          >
            @for (option of presets; track option.id) {
              <option [value]="option.id" [selected]="option.id === preset()">
                {{ option.label }}
              </option>
            }
          </select>
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Appearance</mat-label>
          <select
            matNativeControl
            #style
            [value]="appearance()"
            (change)="setAppearance(style.value)"
          >
            <option value="standard">Standard</option>
            <option value="expressive">Expressive</option>
            <option value="compact">Compact</option>
          </select>
        </mat-form-field>
      </section>
    } @placeholder {
      <div aria-hidden="true" class="h-31 medium:h-14"></div>
    }
  `,
})
export class PresetControl {
  private readonly document = inject(DOCUMENT);
  protected readonly presets = starterPresets;
  protected readonly preset = inject(STARTER_PRESET);
  protected readonly appearance = signal<Appearance>('expressive');

  constructor() {
    const root = this.document.documentElement;
    this.appearance.set(
      root.dataset['density'] === 'compact'
        ? 'compact'
        : root.dataset['design'] === 'expressive'
          ? 'expressive'
          : 'standard',
    );
  }

  protected setPreset(value: string): void {
    const preset = starterPresets.find((option) => option.id === value);
    if (preset) {
      this.preset.set(preset.id);
      applyStarterPreset(this.document, preset.id);
    }
  }

  protected setAppearance(value: string): void {
    if (value === 'standard' || value === 'expressive' || value === 'compact') {
      this.appearance.set(value);
      applyAppearance(this.document, value);
    }
  }
}
