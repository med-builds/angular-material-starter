import { DOCUMENT, inject, Service } from '@angular/core';

export type StorageArea = 'local' | 'session';

/** Browser preferences and non-sensitive, disposable client state. */
@Service()
export class BrowserStorage {
  private readonly document = inject(DOCUMENT);

  get(key: string, area: StorageArea = 'local'): string | null {
    try {
      return this.storage(area)?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  set(key: string, value: string, area: StorageArea = 'local'): boolean {
    try {
      const storage = this.storage(area);
      if (!storage) return false;
      storage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string, area: StorageArea = 'local'): boolean {
    try {
      const storage = this.storage(area);
      if (!storage) return false;
      storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  private storage(area: StorageArea): Storage | undefined {
    const view = this.document.defaultView;
    return area === 'local' ? view?.localStorage : view?.sessionStorage;
  }
}
