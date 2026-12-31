import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideSessionAuth } from '../../core/auth/config/session-auth-config';
import { STARTER_PRESET, type StarterPreset } from '../../core/presets/starter-preset';
import { Shell } from './shell';

@Component({ selector: 'app-test-account', template: 'Account example' })
class TestAccount {}

describe('Shell account UI', () => {
  it('keeps the configured account control available across visual presets', async () => {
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
    expect(loadAccount).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Account example');

    preset.set('product');
    await fixture.whenStable();
    expect(loadAccount).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('Account example');

    preset.set('content');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Account example');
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

describe('Shell route layout', () => {
  it('can use an adaptive rail and feature-owned destinations with any visual preset', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: STARTER_PRESET, useValue: signal<StarterPreset>('product') },
      ],
    });
    const fixture = TestBed.createComponent(Shell);
    fixture.componentRef.setInput('layout', 'rail');
    fixture.componentRef.setInput('navigation', {
      label: 'Learning navigation',
      items: [{ label: 'Lessons', path: '/lessons' }],
    });
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.layout-workspace')).not.toBeNull();
    expect(
      host.querySelector('nav[aria-label="Learning navigation"] a')?.getAttribute('href'),
    ).toBe('/lessons');
    fixture.componentRef.setInput('layout', 'reading');
    await fixture.whenStable();
    expect(host.querySelector('.layout-reading')).not.toBeNull();
    expect(host.querySelector('nav')).toBeNull();
  });
});
