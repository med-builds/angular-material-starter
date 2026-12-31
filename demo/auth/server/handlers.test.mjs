import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '@msw/serve';
import { parseSetCookie, stringifyCookie } from 'cookie';
import { createAuthHandlers } from './handlers.mjs';
import hostedSession from '../../../api/auth/session.mjs';
import hostedLogin from '../../../api/auth/login.mjs';
import hostedLogout from '../../../api/auth/logout.mjs';
import hostedRegister from '../../../api/auth/register.mjs';

let server;
let origin;
before(async () => {
  server = createServer(...createAuthHandlers());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

function client() {
  const jar = {};
  async function request(action, body, includeCsrf = true) {
    const headers = { cookie: stringifyCookie(jar) };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (includeCsrf && jar['XSRF-TOKEN']) headers['X-XSRF-TOKEN'] = jar['XSRF-TOKEN'];
    const response = await fetch(origin + '/api/auth/' + action, {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      redirect: 'manual',
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    for (const value of response.headers.getSetCookie()) {
      const c = parseSetCookie(value);
      if (c.maxAge === 0) delete jar[c.name];
      else jar[c.name] = c.value;
    }
    return response;
  }
  return { request, jar };
}
const sample = { email: 'demo@example.test', password: 'sample-password' };

test('anonymous session issues CSRF, GET login opens sign-in UI without creating a session', async () => {
  const c = client();
  const response = await c.request('session');
  assert.deepEqual(await response.json(), { authenticated: false });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(c.jar['XSRF-TOKEN'], /^[a-f0-9]{48}$/);
  const redirect = await c.request('login');
  assert.equal(redirect.status, 303);
  assert.equal(redirect.headers.get('location'), '/auth/sign-in');
  assert.equal(c.jar['starter-demo-session'], undefined);
});

test('sample login validates credentials and CSRF, persists isolated identity, logs out', async () => {
  const c = client();
  await c.request('session');
  assert.equal((await c.request('login', sample, false)).status, 403);
  assert.equal((await c.request('login', { ...sample, password: 'incorrect' })).status, 401);
  assert.equal((await c.request('login', { ...sample, email: 'real@example.com' })).status, 400);
  const login = await c.request('login', sample);
  assert.equal(login.status, 204);
  const marker = login.headers
    .getSetCookie()
    .map(parseSetCookie)
    .find((c) => c.name === 'starter-demo-session');
  assert.equal(marker.httpOnly, true);
  assert.deepEqual(await (await c.request('session')).json(), {
    authenticated: true,
    user: { id: 'demo-user', displayName: 'Demo user', email: sample.email, roles: [] },
  });
  assert.deepEqual(await (await client().request('session')).json(), { authenticated: false });
  assert.equal((await c.request('logout')).status, 405);
  assert.equal((await c.request('logout', {}, false)).status, 403);
  assert.equal((await c.request('logout', {})).status, 204);
  assert.deepEqual(await (await c.request('session')).json(), { authenticated: false });
});

test('registration, verification and reset are browser-scoped with code and password checks', async () => {
  const c = client();
  const registration = { email: 'new@example.test', password: 'sample-new-password' };
  await c.request('session');
  assert.equal((await c.request('register', registration)).status, 204);
  assert.equal((await c.request('register', registration)).status, 409);
  assert.equal((await c.request('login', registration)).status, 409);
  assert.equal(
    (await c.request('verify-email', { email: registration.email, code: '000000' })).status,
    422,
  );
  assert.equal(
    (await c.request('verify-email', { email: registration.email, code: '123456' })).status,
    204,
  );
  assert.equal((await c.request('login', registration)).status, 204);
  assert.equal((await c.request('logout', {})).status, 204);
  await c.request('session');
  const other = client();
  await other.request('session');
  assert.equal((await other.request('login', registration)).status, 401);
  assert.equal((await c.request('forgot-password', { email: registration.email })).status, 204);
  const reset = { email: registration.email, code: '123456', password: 'sample-reset-password' };
  assert.equal((await c.request('reset-password', { ...reset, code: '000000' })).status, 422);
  assert.equal((await c.request('reset-password', reset)).status, 204);
  assert.equal((await c.request('reset-password', reset)).status, 422);
  assert.equal((await c.request('login', registration)).status, 401);
  assert.equal((await c.request('login', reset)).status, 204);
});

test('unrelated APIs stay unhandled; hosted functions are explicitly opt-in and use Secure cookies', async () => {
  assert.equal((await fetch(origin + '/api/projects')).status, 404);
  assert.equal((await client().request('unknown')).status, 404);
  const old = process.env.STARTER_MOCK_AUTH;
  try {
    delete process.env.STARTER_MOCK_AUTH;
    assert.equal(
      (await hostedSession.fetch(new Request('https://example.test/api/auth/session'))).status,
      404,
    );
    assert.equal(
      (
        await hostedRegister.fetch(
          new Request('https://example.test/api/auth/register', { method: 'POST' }),
        )
      ).status,
      404,
    );
    process.env.STARTER_MOCK_AUTH = 'true';
    const result = await hostedSession.fetch(new Request('https://example.test/api/auth/session'));
    const [csrf] = result.headers.getSetCookie().map(parseSetCookie);
    assert.equal(csrf.secure, true);
    const login = await hostedLogin.fetch(
      new Request('https://example.test/api/auth/login', {
        method: 'POST',
        headers: {
          cookie: stringifyCookie({ [csrf.name]: csrf.value }),
          'X-XSRF-TOKEN': csrf.value,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sample),
      }),
    );
    assert.equal(login.status, 204);
    const cookies = login.headers.getSetCookie().map(parseSetCookie);
    assert.ok(cookies.every((c) => c.secure));
    const logout = await hostedLogout.fetch(
      new Request('https://example.test/api/auth/logout', {
        method: 'POST',
        headers: {
          cookie: stringifyCookie(Object.fromEntries(cookies.map((c) => [c.name, c.value]))),
          'X-XSRF-TOKEN': cookies.find((c) => c.name === 'XSRF-TOKEN').value,
        },
      }),
    );
    assert.equal(logout.status, 204);
  } finally {
    if (old === undefined) delete process.env.STARTER_MOCK_AUTH;
    else process.env.STARTER_MOCK_AUTH = old;
  }
});
