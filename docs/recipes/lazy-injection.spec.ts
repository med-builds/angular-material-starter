import { injectAsync } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('Native lazy service injection', () => {
  it('loads an auto-provided service only when requested and reuses the DI singleton', async () => {
    const loader = vi.fn(() =>
      import('../../src/app/core/storage/browser-storage').then((m) => m.BrowserStorage),
    );
    const getStorage = TestBed.runInInjectionContext(() => injectAsync(loader));

    expect(loader).not.toHaveBeenCalled();
    const first = await getStorage();
    const second = await getStorage();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    const { BrowserStorage } = await import('../../src/app/core/storage/browser-storage');
    expect(first).toBe(TestBed.inject(BrowserStorage));
  });
});
