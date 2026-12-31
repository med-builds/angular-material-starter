import { randomBytes, timingSafeEqual } from 'node:crypto';
import { parseCookie, stringifySetCookie } from 'cookie';
import { http, HttpResponse } from 'msw/http';

// Mock only: the session marker demonstrates a cookie-backed UI. It is not
// a credential, does not identify a real person, and grants no data access.
const sessionCookie = 'starter-demo-session';
const csrfCookie = 'XSRF-TOKEN';
const marker = 'demo-v1';
const maxAge = 3600;
const tokenPattern = /^[a-f0-9]{48}$/;
const newToken = () => randomBytes(24).toString('hex');

export function createAuthHandlers({ secure = false } = {}) {
  const cookie = (name, value, httpOnly, age = maxAge) =>
    stringifySetCookie({ name, value, httpOnly, secure, path: '/', sameSite: 'lax', maxAge: age });

  function headers(cookies = []) {
    const result = new Headers({ 'Cache-Control': 'no-store', Vary: 'Cookie' });
    for (const value of cookies) result.append('Set-Cookie', value);
    return result;
  }

  return [
    http.get('*/api/auth/session', ({ request }) => {
      // Read the actual incoming cookie header so no server process or virtual
      // cookie jar shares a demo identity between different browsers.
      const cookies = parseCookie(request.headers.get('cookie') ?? '');
      const issued = tokenPattern.test(cookies[csrfCookie] ?? '')
        ? []
        : [cookie(csrfCookie, newToken(), false)];
      const session =
        cookies[sessionCookie] === marker
          ? { authenticated: true, user: { id: 'demo-user', displayName: 'Demo user', roles: [] } }
          : { authenticated: false };
      return HttpResponse.json(session, { headers: headers(issued) });
    }),
    http.get('*/api/auth/login', () => {
      const responseHeaders = headers([
        cookie(sessionCookie, marker, true),
        cookie(csrfCookie, newToken(), false),
      ]);
      responseHeaders.set('Location', '/');
      return new HttpResponse(null, { status: 303, headers: responseHeaders });
    }),
    http.post('*/api/auth/logout', ({ request }) => {
      const cookies = parseCookie(request.headers.get('cookie') ?? '');
      const expected = cookies[csrfCookie] ?? '';
      const actual = request.headers.get('x-xsrf-token') ?? '';
      if (
        !tokenPattern.test(expected) ||
        !tokenPattern.test(actual) ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
      ) {
        return HttpResponse.json(
          { error: 'CSRF token missing or invalid' },
          { status: 403, headers: headers() },
        );
      }
      return new HttpResponse(null, {
        status: 204,
        headers: headers([cookie(sessionCookie, '', true, 0), cookie(csrfCookie, '', false, 0)]),
      });
    }),
    http.all('*/api/auth/:action', ({ params }) => {
      const allowed =
        params.action === 'logout'
          ? 'POST'
          : ['session', 'login'].includes(params.action)
            ? 'GET'
            : null;
      if (!allowed)
        return HttpResponse.json({ error: 'Not found' }, { status: 404, headers: headers() });
      const responseHeaders = headers();
      responseHeaders.set('Allow', allowed);
      return HttpResponse.json(
        { error: 'Method not allowed' },
        { status: 405, headers: responseHeaders },
      );
    }),
  ];
}
