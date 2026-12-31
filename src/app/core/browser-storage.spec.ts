import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserStorage } from './browser-storage';

const TEST_KEY = 'starter-storage-test';

describe('BrowserStorage', () => {
  afterEach(() => {
    localStorage.removeItem(TEST_KEY);
    sessionStorage.removeItem(TEST_KEY);
  });

  it('stores strings in independent local and session stores', () => {
    const storage = TestBed.inject(BrowserStorage);
    expect(storage.get(TEST_KEY)).toBeNull();
    expect(storage.set(TEST_KEY, 'persistent')).toBe(true);
    expect(storage.set(TEST_KEY, 'temporary', 'session')).toBe(true);
    expect(storage.get(TEST_KEY)).toBe('persistent');
    expect(storage.get(TEST_KEY, 'session')).toBe('temporary');
    expect(storage.remove(TEST_KEY, 'session')).toBe(true);
    expect(storage.get(TEST_KEY, 'session')).toBeNull();
    expect(storage.get(TEST_KEY)).toBe('persistent');
    expect(storage.remove(TEST_KEY)).toBe(true);
    expect(storage.get(TEST_KEY)).toBeNull();
  });

  it('returns safe results when there is no browser window', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: null } }],
    });
    const storage = TestBed.inject(BrowserStorage);
    expect(storage.get(TEST_KEY)).toBeNull();
    expect(storage.set(TEST_KEY, 'value')).toBe(false);
    expect(storage.remove(TEST_KEY)).toBe(false);
  });

  it('handles browser storage access denied by privacy settings', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DOCUMENT,
          useValue: {
            defaultView: {
              get localStorage(): Storage {
                throw new DOMException('Storage not available', 'SecurityError');
              },
              get sessionStorage(): Storage {
                throw new DOMException('Storage not available', 'SecurityError');
              },
            },
          },
        },
      ],
    });
    const storage = TestBed.inject(BrowserStorage);
    for (const area of ['local', 'session'] as const) {
      expect(storage.get(TEST_KEY, area)).toBeNull();
      expect(storage.set(TEST_KEY, 'value', area)).toBe(false);
      expect(storage.remove(TEST_KEY, area)).toBe(false);
    }
  });

  it('reports write failure when the storage quota is exceeded', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    try {
      expect(TestBed.inject(BrowserStorage).set(TEST_KEY, 'value')).toBe(false);
    } finally {
      setItem.mockRestore();
    }
  });
});
