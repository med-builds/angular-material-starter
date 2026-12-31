import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { applyStarterPreset } from './app/core/presets/starter-preset';
import { App } from './app/app';

applyStarterPreset(document, 'product');
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
