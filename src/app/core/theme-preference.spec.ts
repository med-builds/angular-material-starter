import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemePreference } from './theme-preference';

describe('ThemePreference', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('color-scheme');
  });

  it('uses system by default and persists explicit choices', () => {
    const theme = TestBed.inject(ThemePreference);
    expect(theme.scheme()).toBe('system');
    theme.set('dark');
    expect(theme.scheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('color-scheme')).toBe('dark');
    theme.set('system');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('restores a valid preference', () => {
    localStorage.setItem('color-scheme', 'light');
    expect(TestBed.inject(ThemePreference).scheme()).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('updates from other documents without rewriting storage', () => {
    const theme = TestBed.inject(ThemePreference);
    localStorage.setItem('color-scheme', 'dark');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'color-scheme', storageArea: localStorage }),
    );
    expect(theme.scheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();

    localStorage.removeItem('color-scheme');
    window.dispatchEvent(
      new StorageEvent('storage', { key: 'color-scheme', storageArea: localStorage }),
    );
    expect(theme.scheme()).toBe('system');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('works even if storage access throws', () => {
    const root = document.createElement('html');
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DOCUMENT,
          useValue: {
            documentElement: root,
            defaultView: {
              get localStorage(): Storage {
                throw new Error('Storage unavailable');
              },
            },
          },
        },
      ],
    });
    const theme = TestBed.inject(ThemePreference);
    expect(theme.scheme()).toBe('system');
    theme.set('dark');
    expect(root.dataset['theme']).toBe('dark');
  });
});
