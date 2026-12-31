import { DOCUMENT, inject, signal, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrowserStorage } from './browser-storage';

export type ColorScheme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

@Service()
export class ThemePreference {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(BrowserStorage);
  private readonly selected = signal<ColorScheme>(
    this.parsePreference(this.storage.get(STORAGE_KEY)),
  );
  readonly scheme = this.selected.asReadonly();

  constructor() {
    this.update(this.scheme());
    this.storage
      .changes(STORAGE_KEY)
      .pipe(takeUntilDestroyed())
      .subscribe((value) => {
        this.update(this.parsePreference(value));
      });
  }

  set(scheme: string): void {
    if (scheme !== 'system' && scheme !== 'light' && scheme !== 'dark') return;
    this.update(scheme);
    this.storage.set(STORAGE_KEY, scheme);
  }

  private parsePreference(value: string | null): ColorScheme {
    return value === 'light' || value === 'dark' ? value : 'system';
  }

  private update(scheme: ColorScheme): void {
    this.selected.set(scheme);
    const root = this.document.documentElement;
    if (scheme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', scheme);
    }
  }
}
