import { DOCUMENT, inject, signal, Service } from '@angular/core';
import { BrowserStorage } from './browser-storage';

export type ColorScheme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

@Service()
export class ThemePreference {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(BrowserStorage);
  private readonly selected = signal<ColorScheme>(this.readPreference());
  readonly scheme = this.selected.asReadonly();

  constructor() {
    this.apply(this.scheme());
  }

  set(scheme: string): void {
    if (scheme !== 'system' && scheme !== 'light' && scheme !== 'dark') return;
    this.selected.set(scheme);
    this.apply(scheme);
    this.storage.set(STORAGE_KEY, scheme);
  }

  private readPreference(): ColorScheme {
    const value = this.storage.get(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  }

  private apply(scheme: ColorScheme): void {
    const root = this.document.documentElement;
    if (scheme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', scheme);
    }
  }
}
