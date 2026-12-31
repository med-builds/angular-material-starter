import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type ColorScheme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

@Injectable({ providedIn: 'root' })
export class ThemePreference {
  private readonly document = inject(DOCUMENT);
  private readonly selected = signal<ColorScheme>(this.readPreference());
  readonly scheme = this.selected.asReadonly();

  constructor() {
    this.apply(this.scheme());
  }

  set(scheme: string): void {
    if (scheme !== 'system' && scheme !== 'light' && scheme !== 'dark') return;
    this.selected.set(scheme);
    this.apply(scheme);
    try {
      this.document.defaultView?.localStorage.setItem(STORAGE_KEY, scheme);
    } catch {
      // The selected theme still works when storage is unavailable.
    }
  }

  private readPreference(): ColorScheme {
    try {
      const value = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      if (value === 'light' || value === 'dark') return value;
    } catch {
      // System preference is the safe default.
    }
    return 'system';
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
