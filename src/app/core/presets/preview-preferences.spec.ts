import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';
import { appIdentity } from '../config/app-identity';
import { BrowserStorage } from '../storage/browser-storage';
import { PreviewPreferences, PREVIEW_PREFERENCES_KEY } from './preview-preferences';

describe('PreviewPreferences', () => {
  const root = document.documentElement;
  afterEach(() => {
    localStorage.removeItem(PREVIEW_PREFERENCES_KEY);
    for (const attribute of [
      'data-preset',
      'data-design',
      'data-density',
      'data-theme',
      'data-energy',
    ]) {
      root.removeAttribute(attribute);
    }
  });

  it('restores all four independently before the preview renders', () => {
    localStorage.setItem(
      PREVIEW_PREFERENCES_KEY,
      JSON.stringify({
        preset: 'content',
        appearance: 'compact',
        theme: 'light',
        energy: true,
      }),
    );
    const preferences = TestBed.inject(PreviewPreferences);
    expect(preferences.preset()).toBe('content');
    expect(preferences.appearance()).toBe('compact');
    expect(preferences.theme()).toBe('light');
    expect(preferences.energy()).toBe(true);
    expect(root.dataset['energy']).toBe('on');
    expect(root.dataset['preset']).toBe('content');
    expect(root.dataset['density']).toBe('compact');
    expect(root.dataset['theme']).toBe('light');
    expect(root.hasAttribute('data-design')).toBe(false);
  });

  it('uses defaults for invalid data and preserves valid independent fields', () => {
    localStorage.setItem(
      PREVIEW_PREFERENCES_KEY,
      JSON.stringify({
        preset: 'invalid',
        appearance: 'standard',
        theme: 'invalid',
      }),
    );
    const preferences = TestBed.inject(PreviewPreferences);
    expect(preferences.preset()).toBe(appIdentity.previewDefaults.preset);
    expect(preferences.appearance()).toBe('standard');
    expect(preferences.theme()).toBe(appIdentity.previewDefaults.theme);
    localStorage.setItem(PREVIEW_PREFERENCES_KEY, '{invalid');
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: PREVIEW_PREFERENCES_KEY,
        storageArea: localStorage,
      }),
    );
    expect(preferences.preset()).toBe(appIdentity.previewDefaults.preset);
    expect(preferences.appearance()).toBe(appIdentity.previewDefaults.appearance);
    expect(preferences.theme()).toBe(appIdentity.previewDefaults.theme);
  });

  it('persists only validated choices, restores native cross-tab changes and never echoes them', () => {
    const preferences = TestBed.inject(PreviewPreferences);
    preferences.setPreset('business');
    preferences.setAppearance('compact');
    preferences.setTheme('dark');
    preferences.setEnergy('on');
    preferences.setEnergy('invalid');
    preferences.setPreset('invalid');
    preferences.setTheme('invalid');
    expect(JSON.parse(localStorage.getItem(PREVIEW_PREFERENCES_KEY)!)).toEqual({
      preset: 'business',
      appearance: 'compact',
      theme: 'dark',
      energy: true,
    });
    const remote = JSON.stringify({ preset: 'content', appearance: 'standard', theme: 'light' });
    localStorage.setItem(PREVIEW_PREFERENCES_KEY, remote);
    const save = vi.spyOn(Storage.prototype, 'setItem');
    try {
      window.dispatchEvent(
        new StorageEvent('storage', { key: PREVIEW_PREFERENCES_KEY, storageArea: localStorage }),
      );
      expect(preferences.preset()).toBe('content');
      expect(root.dataset['theme']).toBe('light');
      expect(root.hasAttribute('data-density')).toBe(false);
      expect(preferences.energy()).toBe(appIdentity.previewDefaults.energy);
      expect(root.hasAttribute('data-energy')).toBe(appIdentity.previewDefaults.energy);
      expect(save).not.toHaveBeenCalled();
      localStorage.removeItem(PREVIEW_PREFERENCES_KEY);
      window.dispatchEvent(
        new StorageEvent('storage', { key: PREVIEW_PREFERENCES_KEY, storageArea: localStorage }),
      );
      expect(preferences.preset()).toBe(appIdentity.previewDefaults.preset);
      expect(preferences.appearance()).toBe(appIdentity.previewDefaults.appearance);
      expect(preferences.theme()).toBe(appIdentity.previewDefaults.theme);
      expect(root.hasAttribute('data-theme')).toBe(appIdentity.previewDefaults.theme !== 'system');
      expect(save).not.toHaveBeenCalled();
    } finally {
      save.mockRestore();
    }
  });

  it('remains functional when storage access is not available', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BrowserStorage,
          useValue: { get: () => null, set: () => false, changes: () => EMPTY },
        },
      ],
    });
    const preferences = TestBed.inject(PreviewPreferences);
    expect(preferences.preset()).toBe(appIdentity.previewDefaults.preset);
    preferences.setPreset('content');
    preferences.setAppearance('standard');
    preferences.setTheme('dark');
    expect(root.dataset['preset']).toBe('content');
    expect(root.dataset['theme']).toBe('dark');
    expect(preferences.appearance()).toBe('standard');
  });
});
