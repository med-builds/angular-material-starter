import { InjectionToken, Type, type WritableSignal, signal } from '@angular/core';
import { appIdentity } from '../config/app-identity';

export const starterPresets = [
  { id: 'essential', label: 'Essential' },
  { id: 'business', label: 'Business' },
  { id: 'product', label: 'Product' },
  { id: 'content', label: 'Content' },
  { id: 'intelligence', label: 'Intelligence' },
] as const;

export type StarterPreset = (typeof starterPresets)[number]['id'];

export function applyStarterPreset(document: Document, preset: StarterPreset): void {
  document.documentElement.dataset['preset'] = preset;
}

export const STARTER_PRESET = new InjectionToken<WritableSignal<StarterPreset>>('Starter preset', {
  factory: () => signal<StarterPreset>(appIdentity.previewDefaults.preset),
});

// The selector is supplied by the default starter and public demo entries, not fixed preset builds.
export const PRESET_PREVIEW = new InjectionToken<Type<unknown> | null>('Preset preview', {
  factory: () => null,
});
