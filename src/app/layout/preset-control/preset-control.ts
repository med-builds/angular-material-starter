import { Component, inject } from '@angular/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { PreviewPreferences } from '../../core/presets/preview-preferences';
import { starterPresets } from '../../core/presets/starter-preset';
import { brandName } from '../../core/config/app-identity';

@Component({
  selector: 'app-preset-control',
  imports: [MatFormField, MatLabel, MatInput],
  template: `
    @defer (on immediate) {
      <section
        [attr.aria-label]="brand + ' preview'"
        class="grid min-w-0 gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] design-density"
      >
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Preset</mat-label>
          <select
            matNativeControl
            #appPreset
            aria-label="Application preset"
            (change)="preferences.setPreset(appPreset.value)"
          >
            @for (option of presets; track option.id) {
              <option [value]="option.id" [selected]="option.id === preferences.preset()">
                {{ option.label }}
              </option>
            }
          </select>
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Appearance</mat-label>
          <select matNativeControl #style (change)="preferences.setAppearance(style.value)">
            <option value="standard" [selected]="preferences.appearance() === 'standard'">
              Standard
            </option>
            <option value="expressive" [selected]="preferences.appearance() === 'expressive'">
              Expressive
            </option>
            <option value="compact" [selected]="preferences.appearance() === 'compact'">
              Compact
            </option>
          </select>
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Theme</mat-label>
          <select matNativeControl #theme (change)="preferences.setTheme(theme.value)">
            <option value="system" [selected]="preferences.theme() === 'system'">System</option>
            <option value="light" [selected]="preferences.theme() === 'light'">Light</option>
            <option value="dark" [selected]="preferences.theme() === 'dark'">Dark</option>
          </select>
        </mat-form-field>
        <mat-form-field appearance="outline" subscriptSizing="dynamic" class="w-full">
          <mat-label>Energy</mat-label>
          <select matNativeControl #energy (change)="preferences.setEnergy(energy.value)">
            <option value="off" [selected]="!preferences.energy()">Off</option>
            <option value="on" [selected]="preferences.energy()">On</option>
          </select>
        </mat-form-field>
      </section>
    } @placeholder {
      <div aria-hidden="true" class="h-31 max-[22.5rem]:h-64 expanded:h-14"></div>
    }
  `,
})
export class PresetControl {
  protected readonly brand = brandName();
  protected readonly presets = starterPresets;
  protected readonly preferences = inject(PreviewPreferences);
}
