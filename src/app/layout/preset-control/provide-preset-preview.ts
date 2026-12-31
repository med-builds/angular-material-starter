import { inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { PreviewPreferences } from '../../core/presets/preview-preferences';
import { PRESET_PREVIEW } from '../../core/presets/starter-preset';
import { PresetControl } from './preset-control';

export function providePresetPreview() {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      inject(PreviewPreferences);
    }),
    { provide: PRESET_PREVIEW, useValue: PresetControl },
  ]);
}
