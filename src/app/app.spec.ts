import { HttpClient, httpResource } from '@angular/common/http';
import { ApplicationRef, Injector, signal } from '@angular/core';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { appIdentity, brandName, pageTitle } from './core/config/app-identity';

describe('Starter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [...appConfig.providers, provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the shell and lazy Projects page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(await TestBed.inject(Router).navigateByUrl('/')).toBe(true);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-shell header')?.textContent).toContain(brandName());
    expect(root.querySelector('app-shell main app-projects-page h1')?.textContent).toContain(
      'Projects',
    );
    expect(document.title).toBe(pageTitle('Projects'));
    expect(document.head.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      appIdentity.faviconUrl,
    );
  });

  it('redirects unmatched URLs to the single page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/unknown/deep-link');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('main h1').textContent).toContain('Projects');
    expect(TestBed.inject(Router).url).toBe('/');
    expect(document.title).toBe(pageTitle('Projects'));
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
});
