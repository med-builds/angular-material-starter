import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Appearance, applyAppearance } from '../../../../src/app/core/design-system/appearance';
import {
  STARTER_PRESET,
  applyStarterPreset,
} from '../../../../src/app/core/presets/starter-preset';

@Component({
  selector: 'app-preset-control',
  imports: [MatFormField, MatLabel, MatInput],
  template: `
    @defer (on immediate) {
      <section aria-label="Starter preview" class="grid gap-3 medium:grid-cols-2 design-density">
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Application preset</mat-label>
          <select
            matNativeControl
            #appPreset
            [value]="preset()"
            (change)="setPreset(appPreset.value)"
          >
            <option value="essential">Essential</option>
            <option value="business">Business</option>
            <option value="product">Product</option>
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
    if (value === 'essential' || value === 'business' || value === 'product') {
      this.preset.set(value);
      applyStarterPreset(this.document, value);
    }
  }

  protected setAppearance(value: string): void {
    if (value === 'standard' || value === 'expressive' || value === 'compact') {
      this.appearance.set(value);
      applyAppearance(this.document, value);
    }
  }
}
