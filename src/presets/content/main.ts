import { signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from '../../app/app';
import { appConfig } from '../../app/app.config';
import { applyAppearance } from '../../app/core/design-system/appearance';
import {
  STARTER_PRESET,
  type StarterPreset,
  applyStarterPreset,
} from '../../app/core/presets/starter-preset';

applyStarterPreset(document, 'content');
applyAppearance(document, 'standard');
bootstrapApplication(App, {
  providers: [
    ...appConfig.providers,
    { provide: STARTER_PRESET, useValue: signal<StarterPreset>('content') },
  ],
}).catch(console.error);
