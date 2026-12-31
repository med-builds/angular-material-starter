import { InjectionToken, Type, WritableSignal, signal } from '@angular/core';

export type StarterPreset = 'essential' | 'business' | 'product';

export function applyStarterPreset(document: Document, preset: StarterPreset): void {
  document.documentElement.dataset['preset'] = preset;
}

export const STARTER_PRESET = new InjectionToken<WritableSignal<StarterPreset>>('Starter preset', {
  factory: () => signal<StarterPreset>('product'),
});

// The selector is supplied by the default starter and public demo entries, not fixed preset builds.
export const PRESET_PREVIEW = new InjectionToken<Type<unknown> | null>('Preset preview', {
  factory: () => null,
});
