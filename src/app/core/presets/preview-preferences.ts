import { DOCUMENT, Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrowserStorage } from '../storage/browser-storage';
import { appIdentity, previewPreferencesKey } from '../config/app-identity';
import {
  Appearance,
  ColorScheme,
  applyAppearance,
  applyColorScheme,
  applyEnergy,
} from '../design-system/appearance';
import {
  STARTER_PRESET,
  StarterPreset,
  applyStarterPreset,
  starterPresets,
} from './starter-preset';

export const PREVIEW_PREFERENCES_KEY = previewPreferencesKey;

interface Preferences {
  preset: StarterPreset;
  appearance: Appearance;
  theme: ColorScheme;
  energy: boolean;
}

const defaults: Preferences = appIdentity.previewDefaults;

function parsePreferences(raw: string | null): Preferences {
  if (!raw) return { ...defaults };
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return { ...defaults };
    const data = value as Record<string, unknown>;
    const preset =
      starterPresets.find((option) => option.id === data['preset'])?.id ?? defaults.preset;
    const appearance = data['appearance'];
    const theme = data['theme'];
    return {
      preset,
      appearance:
        appearance === 'standard' || appearance === 'expressive' || appearance === 'compact'
          ? appearance
          : defaults.appearance,
      theme: theme === 'light' || theme === 'dark' || theme === 'system' ? theme : defaults.theme,
      energy: typeof data['energy'] === 'boolean' ? data['energy'] : defaults.energy,
    };
  } catch {
    return { ...defaults };
  }
}

/** Non-sensitive preview choices. Registered only in selectable starter entries. */
@Service()
export class PreviewPreferences {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(BrowserStorage);
  private readonly selectedPreset = inject(STARTER_PRESET);
  private readonly selectedAppearance = signal<Appearance>(defaults.appearance);
  private readonly selectedTheme = signal<ColorScheme>(defaults.theme);

  private readonly selectedEnergy = signal(defaults.energy);

  readonly preset = this.selectedPreset.asReadonly();
  readonly appearance = this.selectedAppearance.asReadonly();
  readonly theme = this.selectedTheme.asReadonly();
  readonly energy = this.selectedEnergy.asReadonly();

  constructor() {
    this.restore(this.storage.get(PREVIEW_PREFERENCES_KEY));
    // Only native changes from other tabs; never write them back into storage.
    this.storage
      .changes(PREVIEW_PREFERENCES_KEY)
      .pipe(takeUntilDestroyed())
      .subscribe((raw) => this.restore(raw));
  }

  setPreset(value: string): void {
    const preset = starterPresets.find((option) => option.id === value);
    if (!preset) return;
    this.selectedPreset.set(preset.id);
    applyStarterPreset(this.document, preset.id);
    this.persist();
  }

  setAppearance(value: string): void {
    if (value !== 'standard' && value !== 'expressive' && value !== 'compact') return;
    this.selectedAppearance.set(value);
    applyAppearance(this.document, value);
    this.persist();
  }

  setTheme(value: string): void {
    if (value !== 'system' && value !== 'light' && value !== 'dark') return;
    this.selectedTheme.set(value);
    applyColorScheme(this.document, value);
    this.persist();
  }

  setEnergy(value: string): void {
    if (value !== 'on' && value !== 'off') return;
    this.selectedEnergy.set(value === 'on');
    applyEnergy(this.document, this.energy());
    this.persist();
  }

  private restore(raw: string | null): void {
    const preferences = parsePreferences(raw);
    this.selectedPreset.set(preferences.preset);
    this.selectedAppearance.set(preferences.appearance);
    this.selectedTheme.set(preferences.theme);
    applyStarterPreset(this.document, preferences.preset);
    applyAppearance(this.document, preferences.appearance);
    this.selectedEnergy.set(preferences.energy);
    applyColorScheme(this.document, preferences.theme);
    applyEnergy(this.document, preferences.energy);
  }

  private persist(): void {
    this.storage.set(
      PREVIEW_PREFERENCES_KEY,
      JSON.stringify({
        preset: this.preset(),
        appearance: this.appearance(),
        theme: this.theme(),
        energy: this.energy(),
      } satisfies Preferences),
    );
  }
}
