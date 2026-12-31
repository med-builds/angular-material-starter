import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '@msw/serve';
import { parseSetCookie, stringifyCookie } from 'cookie';
import { createAuthHandlers } from './handlers.mjs';
import hostedSession from '../../../api/auth/session.mjs';
import hostedLogin from '../../../api/auth/login.mjs';
import hostedLogout from '../../../api/auth/logout.mjs';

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

const setCookies = (response) =>
  response.headers.getSetCookie().map((value) => parseSetCookie(value));
const cookieHeader = (cookies) =>
  stringifyCookie(Object.fromEntries(cookies.map(({ name, value }) => [name, value])));

test('anonymous session is uncached and obtains a readable CSRF cookie', async () => {
  const response = await fetch(origin + '/api/auth/session');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { authenticated: false });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const [csrf] = setCookies(response);
  assert.equal(csrf.name, 'XSRF-TOKEN');
  assert.match(csrf.value, /^[a-f0-9]{48}$/);
  assert.equal(csrf.httpOnly, undefined);
  assert.equal(csrf.path, '/');
});

test('login redirects to the demo, uses separate cookies, and never shares identity between browsers', async () => {
  const response = await fetch(origin + '/api/auth/login', { redirect: 'manual' });
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/');
  const cookies = setCookies(response);
  const marker = cookies.find(({ name }) => name === 'starter-demo-session');
  assert.equal(marker.httpOnly, true);
  assert.equal(marker.sameSite, 'lax');
  assert.equal(marker.maxAge, 3600);
  const session = await fetch(origin + '/api/auth/session', {
    headers: { cookie: cookieHeader(cookies) },
  });
  assert.deepEqual(await session.json(), {
    authenticated: true,
    user: { id: 'demo-user', displayName: 'Demo user', roles: [] },
  });
  const unrelated = await fetch(origin + '/api/auth/session');
  assert.deepEqual(await unrelated.json(), { authenticated: false });
});

test('logout is POST-only, requires matching CSRF, then clears both cookies', async () => {
  const login = await fetch(origin + '/api/auth/login', { redirect: 'manual' });
  const cookies = setCookies(login);
  const cookie = cookieHeader(cookies);
  const csrf = cookies.find(({ name }) => name === 'XSRF-TOKEN').value;

  assert.equal((await fetch(origin + '/api/auth/logout', { headers: { cookie } })).status, 405);
  assert.equal(
    (await fetch(origin + '/api/auth/logout', { method: 'POST', headers: { cookie } })).status,
    403,
  );
  assert.equal(
    (
      await fetch(origin + '/api/auth/logout', {
        method: 'POST',
        headers: { cookie, 'X-XSRF-TOKEN': 'a'.repeat(48) },
      })
    ).status,
    403,
  );
  assert.deepEqual(
    await (await fetch(origin + '/api/auth/session', { headers: { cookie } })).json(),
    { authenticated: true, user: { id: 'demo-user', displayName: 'Demo user', roles: [] } },
  );

  const logout = await fetch(origin + '/api/auth/logout', {
    method: 'POST',
    headers: { cookie, 'X-XSRF-TOKEN': csrf },
  });
  assert.equal(logout.status, 204);
  const expired = setCookies(logout);
  assert.deepEqual(
    expired.map(({ name, maxAge }) => ({ name, maxAge })),
    [
      { name: 'starter-demo-session', maxAge: 0 },
      { name: 'XSRF-TOKEN', maxAge: 0 },
    ],
  );
  assert.deepEqual(await (await fetch(origin + '/api/auth/session')).json(), {
    authenticated: false,
  });
});

test('other APIs remain unhandled, and the hosted adapter defaults to off', async () => {
  assert.equal((await fetch(origin + '/api/projects')).status, 404);
  assert.equal((await fetch(origin + '/api/auth/unknown')).status, 404);

  const old = process.env.STARTER_MOCK_AUTH;
  try {
    delete process.env.STARTER_MOCK_AUTH;
    const disabled = await hostedSession.fetch(
      new Request('https://example.test/api/auth/session'),
    );
    assert.equal(disabled.status, 404);
    process.env.STARTER_MOCK_AUTH = 'true';
    const login = await hostedLogin.fetch(new Request('https://example.test/api/auth/login'));
    assert.equal(login.status, 303);
    const cookies = setCookies(login);
    assert.equal(cookies.length, 2);
    assert.ok(cookies.every(({ secure }) => secure === true));
    const session = await hostedSession.fetch(
      new Request('https://example.test/api/auth/session', {
        headers: { cookie: cookieHeader(cookies) },
      }),
    );
    assert.equal((await session.json()).authenticated, true);
    const logout = await hostedLogout.fetch(
      new Request('https://example.test/api/auth/logout', {
        method: 'POST',
        headers: {
          cookie: cookieHeader(cookies),
          'X-XSRF-TOKEN': cookies.find(({ name }) => name === 'XSRF-TOKEN').value,
        },
      }),
    );
    assert.equal(logout.status, 204);
    assert.equal(setCookies(logout).length, 2);
  } finally {
    if (old === undefined) delete process.env.STARTER_MOCK_AUTH;
    else process.env.STARTER_MOCK_AUTH = old;
  }
});
