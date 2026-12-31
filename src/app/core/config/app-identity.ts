import type { Appearance, ColorScheme } from '../design-system/appearance';
import type { StarterPreset } from '../presets/starter-preset';

export interface AppIdentity {
  readonly id: string;
  readonly name: string;
  readonly shortName?: string;
  readonly logoUrl: string | null;
  readonly faviconUrl: string;
  readonly previewDefaults: {
    readonly preset: StarterPreset;
    readonly appearance: Appearance;
    readonly theme: ColorScheme;
    readonly energy: boolean;
  };
}

/** Edit this file when adopting the starter. Assets are served from public/. */
export const appIdentity: AppIdentity = {
  id: 'angular-material-starter',
  name: 'Angular Material Starter',
  shortName: 'Starter',
  logoUrl: null,
  faviconUrl: 'favicon.ico',
  previewDefaults: {
    preset: 'product',
    appearance: 'expressive',
    theme: 'system',
    energy: false,
  },
};

export const previewPreferencesKey = `${appIdentity.id}:preview:v1`;

export function brandName(identity = appIdentity): string {
  return identity.shortName || identity.name;
}

export function pageTitle(page: string, identity = appIdentity): string {
  return `${page} | ${brandName(identity)}`;
}

/** Set static identity metadata once; Angular Router owns subsequent page titles. */
export function applyAppIdentity(document: Document, identity = appIdentity): void {
  document.title = identity.name;

  let favicon = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    document.head.append(favicon);
  }
  favicon.setAttribute('href', identity.faviconUrl);
  // Let the browser determine the format when adopting a different icon asset.
  favicon.removeAttribute('type');
}
