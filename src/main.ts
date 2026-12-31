import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { PRESET_PREVIEW, applyStarterPreset } from './app/core/presets/starter-preset';
import { App } from './app/app';
import { PresetControl } from './app/layout/preset-control/preset-control';

applyStarterPreset(document, 'product');
bootstrapApplication(App, {
  providers: [...appConfig.providers, { provide: PRESET_PREVIEW, useValue: PresetControl }],
}).catch((err) => console.error(err));
