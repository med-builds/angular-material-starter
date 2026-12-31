import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthSession } from './auth-session';
import { provideSessionAuth } from '../config/session-auth-config';

const user = { id: 'test-user', displayName: 'Test person', roles: ['USER'] };
const authenticated = { authenticated: true, user };

describe('AuthSession', () => {
  function configure(enabled: boolean): [AuthSession, HttpTestingController] {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting(), ...(enabled ? [provideSessionAuth()] : [])],
    });
    const auth = TestBed.inject(AuthSession);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    return [auth, http];
  }

  async function stable(): Promise<void> {
    await TestBed.inject(ApplicationRef).whenStable();
    TestBed.tick();
  }

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('does not request authentication when disabled', () => {
    const [auth, http] = configure(false);
    expect(auth.state()).toEqual({ kind: 'disabled' });
    auth.refresh();
    http.expectNone('/api/auth/session');
  });

  it('loads current user metadata from the backend without retaining tokens', async () => {
    const [auth, http] = configure(true);
    expect(auth.state()).toEqual({ kind: 'loading' });
    const request = http.expectOne('/api/auth/session');
    expect(request.request.method).toBe('GET');
    expect(request.request.cache).toBe('no-store');
    expect(request.request.credentials).toBe('same-origin');
    expect(request.request.redirect).toBe('error');
    expect(request.request.transferCache).toBe(false);
    request.flush({
      ...authenticated,
      accessToken: 'ignored',
      user: { ...user, refreshToken: 'ignored' },
    });
    await stable();
    expect(auth.state()).toEqual({ kind: 'authenticated', user });
  });

  it('distinguishes anonymous, expired, unavailable and malformed session responses', async () => {
    const [auth, http] = configure(true);
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    await stable();
    expect(auth.state()).toEqual({ kind: 'anonymous' });

    auth.refresh();
    TestBed.tick();
    http.expectOne('/api/auth/session').flush(null, { status: 401, statusText: 'Unauthorized' });
    await stable();
    expect(auth.state()).toEqual({ kind: 'anonymous' });

    auth.refresh();
    TestBed.tick();
    http.expectOne('/api/auth/session').flush(null, { status: 503, statusText: 'Unavailable' });
    await stable();
    expect(auth.state()).toEqual({ kind: 'unavailable' });

    auth.refresh();
    TestBed.tick();
    http.expectOne('/api/auth/session').flush({ authenticated: true, user: { id: 'test-user' } });
    await stable();
    expect(auth.state()).toEqual({ kind: 'unavailable' });
  });

  it('revalidates before trusting previously loaded identity', async () => {
    const [auth, http] = configure(true);
    http.expectOne('/api/auth/session').flush(authenticated);
    await stable();
    auth.refresh();
    expect(auth.state()).toEqual({ kind: 'loading' });
    TestBed.tick();
    http.expectOne('/api/auth/session').flush({ authenticated: false });
    await stable();
    expect(auth.state()).toEqual({ kind: 'anonymous' });
  });

  it('posts logout with native XSRF, avoids double submission, and rechecks the server', async () => {
    const [auth, http] = configure(true);
    http.expectOne('/api/auth/session').flush(authenticated);
    await stable();
    document.cookie = 'XSRF-TOKEN=csrf-unit-test; path=/';
    try {
      const pending = auth.signOut();
      const request = http.expectOne('/api/auth/logout');
      expect(request.request.method).toBe('POST');
      expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('csrf-unit-test');
      expect(request.request.headers.has('Authorization')).toBe(false);
      expect(auth.state()).toEqual({ kind: 'loading' });
      await auth.signOut();
      http.expectNone('/api/auth/logout');
      request.flush(null, { status: 204, statusText: 'No Content' });
      await Promise.resolve();
      TestBed.tick();
      http.expectOne('/api/auth/session').flush({ authenticated: false });
      expect(await pending).toBe(true);
      await stable();
      expect(auth.state()).toEqual({ kind: 'anonymous' });
      expect(auth.signOutFailed()).toBe(false);
    } finally {
      document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/';
    }
  });

  it('never claims success after a failed logout', async () => {
    const [auth, http] = configure(true);
    http.expectOne('/api/auth/session').flush(authenticated);
    await stable();
    const pending = auth.signOut();
    http.expectOne('/api/auth/logout').flush(null, { status: 403, statusText: 'Forbidden' });
    await Promise.resolve();
    TestBed.tick();
    http.expectOne('/api/auth/session').flush(authenticated);
    expect(await pending).toBe(false);
    await stable();
    expect(auth.state()).toEqual({ kind: 'authenticated', user });
    expect(auth.signOutFailed()).toBe(true);
  });

  it('rejects apparent logout success when the server still reports an authenticated session', async () => {
    const [auth, http] = configure(true);
    http.expectOne('/api/auth/session').flush(authenticated);
    await stable();
    const pending = auth.signOut();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await Promise.resolve();
    TestBed.tick();
    http.expectOne('/api/auth/session').flush(authenticated);
    expect(await pending).toBe(false);
    expect(auth.signOutFailed()).toBe(true);
    expect(auth.state()).toEqual({ kind: 'authenticated', user });
  });
});
