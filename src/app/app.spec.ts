import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { App } from './app';
import { appConfig } from './app.config';

describe('Starter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the shell and lazy Home page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(true);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-shell mat-toolbar')?.textContent).toContain('Starter');
    expect(
      root.querySelector('app-shell main app-home-page h1.type-headline-md-emphasized')
        ?.textContent,
    ).toContain('Home');
    expect(root.querySelector('mat-form-field input')).not.toBeNull();
    expect(root.querySelector('app-home-page button')?.textContent).toContain('Save');
    expect(document.title).toBe('Home | Starter');
  });

  it('enables Angular router input binding', () => {
    expect(TestBed.inject(Router).componentInputBindingEnabled).toBe(true);
  });

  it('provides the built-in HTTP client without a service wrapper', () => {
    const client = TestBed.inject(HttpClient);
    const http = TestBed.inject(HttpTestingController);
    let result: { ready: boolean } | undefined;

    client.get<{ ready: boolean }>('/api/example').subscribe((value) => (result = value));
    const request = http.expectOne('/api/example');
    expect(request.request.method).toBe('GET');
    request.flush({ ready: true });
    expect(result).toEqual({ ready: true });
    http.verify();
  });

  it('provides outlined and dynamic form field defaults at the root', () => {
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
  });
});
