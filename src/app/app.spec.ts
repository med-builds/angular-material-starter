import { HttpClient, httpResource } from '@angular/common/http';
import { ApplicationRef, Injector, signal } from '@angular/core';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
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
    expect(root.querySelector('app-home-page button')?.textContent).toContain('Validate');
    expect(document.title).toBe('Home | Starter');
  });

  it('validates the form through public Material harnesses', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const input = await loader.getHarness(MatInputHarness);
    const field = await loader.getHarness(MatFormFieldHarness);
    const submit = await loader.getHarness(MatButtonHarness.with({ text: 'Validate' }));
    await submit.click();
    expect(await field.getTextErrors()).toContain('Enter a project name.');
    await input.setValue('   ');
    await submit.click();
    expect(await field.getTextErrors()).toContain('Enter a non-blank project name.');
    await input.setValue('  New app  ');
    expect(await field.getTextErrors()).toEqual([]);
    await submit.click();
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain(
      'Validated locally: New app',
    );
    await input.setValue('Edited app');
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent.trim()).toBe('');
  });

  it('renders unmatched URLs with a page title', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/unknown/deep-link');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('main h1').textContent).toContain('Page not found');
    expect(document.title).toBe('Page not found | Starter');
  });

  it('enables Angular router input binding', () => {
    expect(TestBed.inject(Router).componentInputBindingEnabled).toBe(true);
  });

  it('uses stable httpResource for reactive reads and cancels stale requests', async () => {
    const backend = TestBed.inject(HttpTestingController);
    const id = signal(1);
    const project = httpResource<{ name: string }>(() => `/api/projects/${id()}`, {
      injector: TestBed.inject(Injector),
    });

    TestBed.tick();
    const first = backend.expectOne('/api/projects/1');
    expect(project.isLoading()).toBe(true);

    id.set(2);
    TestBed.tick();
    expect(first.cancelled).toBe(true);
    const second = backend.expectOne('/api/projects/2');
    second.flush({ name: 'Current project' });
    await TestBed.inject(ApplicationRef).whenStable();

    expect(project.hasValue()).toBe(true);
    expect(project.value()).toEqual({ name: 'Current project' });
    backend.verify();
  });

  it('injects the default HTTP client for mutations with standard XSRF protection', () => {
    document.cookie = 'XSRF-TOKEN=starter-test; path=/';
    try {
      const client = TestBed.inject(HttpClient);
      const backend = TestBed.inject(HttpTestingController);
      let result: { saved: boolean } | undefined;
      client
        .post<{ saved: boolean }>('/api/example', { name: 'New project' })
        .subscribe((value) => (result = value));

      const request = backend.expectOne('/api/example');
      expect(request.request.method).toBe('POST');
      expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('starter-test');
      request.flush({ saved: true });
      expect(result).toEqual({ saved: true });
      backend.verify();
    } finally {
      document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/';
    }
  });

  it('provides outlined and dynamic form field defaults at the root', () => {
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
  });
});
