import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { providePresetPreview } from './app/layout/preset-control/provide-preset-preview';

bootstrapApplication(App, {
  providers: [...appConfig.providers, providePresetPreview()],
}).catch((err) => console.error(err));
