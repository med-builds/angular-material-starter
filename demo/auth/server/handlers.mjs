import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { parseCookie, stringifySetCookie } from 'cookie';
import { http, HttpResponse } from 'msw/http';

// Only fictitious sample identities. Browser-scoped fixtures are deliberately
// not an identity database or an authorization system; never use with real data.
const names = {
  session: 'starter-demo-session',
  profile: 'starter-demo-profile',
  reset: 'starter-demo-reset',
  csrf: 'XSRF-TOKEN',
};
const maxAge = 3600;
const tokenPattern = /^[a-f0-9]{48}$/;
const emailPattern = /^[a-z0-9._+-]+@example\.test$/i;
const digest = (value) => createHash('sha256').update(value).digest('hex');
const validEmail = (value) =>
  typeof value === 'string' && value.length <= 120 && emailPattern.test(value);
const validPassword = (value) =>
  typeof value === 'string' && value.length >= 8 && value.length <= 128;
const sample = { email: 'demo@example.test', password: digest('sample-password'), verified: true };
const code = '123456';
const newToken = () => randomBytes(24).toString('hex');
const read = (request) => parseCookie(request.headers.get('cookie') ?? '');
const readProfile = (cookies) => {
  try {
    const profile = JSON.parse(cookies[names.profile] ?? 'null');
    return profile &&
      validEmail(profile.email) &&
      /^[a-f0-9]{64}$/.test(profile.password) &&
      typeof profile.verified === 'boolean'
      ? profile
      : null;
  } catch {
    return null;
  }
};
const findAccount = (cookies, email) => {
  const profile = readProfile(cookies);
  return profile?.email === email ? profile : email === sample.email ? sample : null;
};
const sessionEmail = (cookies) =>
  cookies[names.session] === 'demo-v1' ? sample.email : cookies[names.session];

export function createAuthHandlers({ secure = false } = {}) {
  const cookie = (name, value, httpOnly = true, age = maxAge) =>
    stringifySetCookie({ name, value, httpOnly, secure, path: '/', sameSite: 'lax', maxAge: age });
  const csrf = () => cookie(names.csrf, newToken(), false);
  const expire = (name) => cookie(name, '', name !== names.csrf, 0);
  const profile = (data) => cookie(names.profile, JSON.stringify(data));
  function headers(cookies = []) {
    const result = new Headers({ 'Cache-Control': 'no-store', Vary: 'Cookie' });
    for (const value of cookies) result.append('Set-Cookie', value);
    return result;
  }
  const fail = (status) =>
    HttpResponse.json({ error: 'Request could not be completed' }, { status, headers: headers() });
  const success = (cookies = []) =>
    new HttpResponse(null, { status: 204, headers: headers(cookies) });
  const post = (action, handle) =>
    http.post('*/api/auth/' + action, async ({ request }) => {
      const cookies = read(request);
      const expected = cookies[names.csrf] ?? '';
      const actual = request.headers.get('x-xsrf-token') ?? '';
      if (
        !tokenPattern.test(expected) ||
        !tokenPattern.test(actual) ||
        !timingSafeEqual(Buffer.from(expected), Buffer.from(actual))
      )
        return fail(403);
      if (action === 'logout') return handle(cookies, {});
      try {
        const body = await request.json();
        if (!body || !validEmail(body.email)) return fail(400);
        return handle(cookies, { ...body, email: body.email.toLowerCase() });
      } catch {
        return fail(400);
      }
    });

  return [
    http.get('*/api/auth/session', ({ request }) => {
      const cookies = read(request);
      const issued = tokenPattern.test(cookies[names.csrf] ?? '') ? [] : [csrf()];
      const account = findAccount(cookies, sessionEmail(cookies));
      return HttpResponse.json(
        account?.verified
          ? {
              authenticated: true,
              user: { id: 'demo-user', displayName: 'Demo user', email: account.email, roles: [] },
            }
          : { authenticated: false },
        { headers: headers(issued) },
      );
    }),
    http.get('*/api/auth/login', () => {
      const result = headers();
      result.set('Location', '/auth/sign-in');
      return new HttpResponse(null, { status: 303, headers: result });
    }),
    post('login', (cookies, { email, password }) => {
      const account = findAccount(cookies, email);
      if (!validPassword(password) || !account || account.password !== digest(password))
        return fail(401);
      if (!account.verified) return fail(409);
      return success([cookie(names.session, email), csrf()]);
    }),
    post('register', (cookies, { email, password }) => {
      if (!validPassword(password)) return fail(400);
      if (findAccount(cookies, email)) return fail(409);
      return success([
        profile({ email, password: digest(password), verified: false }),
        expire(names.session),
      ]);
    }),
    post('verify-email', (cookies, { email, code: supplied }) => {
      const account = readProfile(cookies);
      if (account?.email !== email || account.verified || supplied !== code) return fail(422);
      return success([profile({ ...account, verified: true })]);
    }),
    post('resend-verification', (cookies, { email }) => {
      const account = readProfile(cookies);
      return success(account?.email === email && !account.verified ? [profile(account)] : []);
    }),
    post('forgot-password', (cookies, { email }) => {
      const account = findAccount(cookies, email);
      // Same response for an unknown account; only a known account receives
      // the sample reset state. No messages are ever sent.
      return success([
        account?.verified ? cookie(names.reset, email, true, 600) : expire(names.reset),
      ]);
    }),
    post('reset-password', (cookies, { email, password, code: supplied }) => {
      const account = findAccount(cookies, email);
      if (!validPassword(password)) return fail(400);
      if (cookies[names.reset] !== email || !account?.verified || supplied !== code)
        return fail(422);
      return success([
        profile({ ...account, password: digest(password) }),
        expire(names.reset),
        expire(names.session),
      ]);
    }),
    post('logout', () => success([expire(names.session), expire(names.csrf)])),
    http.all('*/api/auth/:action', ({ params }) => {
      const allowed =
        params.action === 'session'
          ? 'GET'
          : params.action === 'login'
            ? 'GET, POST'
            : [
                  'logout',
                  'register',
                  'verify-email',
                  'resend-verification',
                  'forgot-password',
                  'reset-password',
                ].includes(params.action)
              ? 'POST'
              : null;
      if (!allowed) return fail(404);
      const result = headers();
      result.set('Allow', allowed);
      return HttpResponse.json({ error: 'Method not allowed' }, { status: 405, headers: result });
    }),
  ];
}
