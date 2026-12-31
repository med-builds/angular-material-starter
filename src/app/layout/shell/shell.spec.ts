import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSessionAuth } from '../../core/auth/config/session-auth-config';
import { STARTER_PRESET, type StarterPreset } from '../../core/presets/starter-preset';
import { Shell } from './shell';

@Component({ selector: 'app-test-account', template: 'Account example' })
class TestAccount {}

describe('Shell account UI', () => {
  it('only loads the configured account control for a preset that displays it', async () => {
    const preset = signal<StarterPreset>('essential');
    const loadAccount = vi.fn(async () => TestAccount);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideSessionAuth({ loadAccount }),
        { provide: STARTER_PRESET, useValue: preset },
      ],
    });
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    expect(loadAccount).not.toHaveBeenCalled();

    preset.set('product');
    await fixture.whenStable();
    expect(loadAccount).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Account example');

    preset.set('content');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain('Account example');
    expect(loadAccount).toHaveBeenCalledTimes(1);
  });

  it('reports an account control loading failure without breaking the shell', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideSessionAuth({
          loadAccount: () => Promise.reject(new Error('Unavailable')),
        }),
        { provide: STARTER_PRESET, useValue: signal<StarterPreset>('product') },
      ],
    });
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Account UI unavailable',
    );
    expect(fixture.nativeElement.querySelector('main')).not.toBeNull();
  });
});
