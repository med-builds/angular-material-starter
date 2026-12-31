import { InjectionToken, Type, WritableSignal, signal } from '@angular/core';

export type StarterPreset = 'essential' | 'business' | 'product';

export function applyStarterPreset(document: Document, preset: StarterPreset): void {
  document.documentElement.dataset['preset'] = preset;
}

export const STARTER_PRESET = new InjectionToken<WritableSignal<StarterPreset>>('Starter preset', {
  factory: () => signal<StarterPreset>('product'),
});

// The public preview is supplied only by the demo entry, never by adopted apps.
export const PRESET_PREVIEW = new InjectionToken<Type<unknown> | null>('Preset preview', {
  factory: () => null,
});
