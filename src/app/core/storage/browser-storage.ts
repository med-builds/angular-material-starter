import { DOCUMENT, inject, Service } from '@angular/core';
import { EMPTY, filter, fromEvent, map, Observable } from 'rxjs';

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

  /** Changes made by other documents sharing this storage area. */
  changes(key: string, area: StorageArea = 'local'): Observable<string | null> {
    try {
      const view = this.document.defaultView;
      const storage = this.storage(area);
      if (!view || !storage) return EMPTY;

      return fromEvent<StorageEvent>(view, 'storage').pipe(
        filter(
          (event) => event.storageArea === storage && (event.key === key || event.key === null),
        ),
        map(() => this.get(key, area)),
      );
    } catch {
      return EMPTY;
    }
  }

  private storage(area: StorageArea): Storage | undefined {
    const view = this.document.defaultView;
    return area === 'local' ? view?.localStorage : view?.sessionStorage;
  }
}
