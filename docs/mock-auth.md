# Mock authentication backend

The public starter opts into a **demo-only** mock backend, using the same
Angular session service and optional auth pages that a real same-origin
backend can implement. It accepts fictitious `example.test` accounts only,
sends no emails, and provides no authorization for real data. The header
remains clean; the forms identify the sample-account restriction.

## Run locally

In two terminals:

```sh
npm run mock:auth       # http://localhost:8080
npm run start:mock-auth # http://localhost:4200
```

- **Sign in:** choose Use sample account, or enter `demo@example.test` and
  `sample-password`.
- **Create account:** enter a new example.test address and a made-up password
  of eight or more characters. Verify with sample code `123456`, then sign in.
- **Forgot password:** request a reset for the sample address, enter code
  `123456` and set a new sample password. The reset is single-use.
- **My account:** inspect server-confirmed sample identity, reset password,
  and sign out. Direct account navigation requires a session.
- Use only made-up details. No real accounts, email messages or databases are
  involved. One registered sample profile is scoped to its browser cookie
  and expires after one hour. A password digest is a mock fixture, not a
  production password storage system. A second browser starts independently.

## Library and structure

- [Mock Service Worker](https://mswjs.io/) 3 defines HTTP responses once.
- [@msw/serve](https://mswjs.io/ecosystem/serve) runs those handlers as a real
  loopback HTTP server without Express, Hono or Fastify.
- The Vercel functions use MSW's [getResponse adapter](https://mswjs.io/ecosystem/serve/integrations/custom)
  and documented Web fetch exports.
- The cookie library handles serialization. HttpOnly cookies represent the
  browser-specific sample profile and session; the readable XSRF cookie is
  checked against Angular's native X-XSRF-TOKEN header on every POST.
  Hosted cookies are Secure. The mock reads actual request headers, not
  shared process state.

```text
src/app/features/auth/       # lazy optional auth pages, form model and data access
src/app/core/auth/           # reusable session service, guard and config
demo/auth/frontend/          # alternate bootstrap, no mock notice in header
demo/auth/server/            # MSW handlers, local server, hosted adapter, tests
api/auth/                    # Vercel function entries
```

MSW and cookie parsing are **server-only**. The Angular app makes ordinary
HTTP requests; no browser interception, token storage or mock library in
the Angular JS bundle. The default starter does not activate the auth routes
or account control.

## Enable the hosted demo

Set the non-secret environment variable `STARTER_MOCK_AUTH=true` (Production)
in the demo Vercel project only and redeploy. The build uses the optional
mock-auth entry; all mock API functions return 404 unless enabled.

Disable the flag and redeploy to return to the ordinary auth-disabled starter.
For a real app, choose the actual backend adapter (see [authentication setup](auth.md)),
route /api to the real backend and remove the mock function entries, demo
build/serve configurations, test/scripts, mock folder and exclusive server
dependencies. Clear demo cookies when migrating the origin. Never enable the
mock backend for an application with real user data.

## Test

```sh
npm run test:mock-auth
npm run check
npm run test:e2e
npm run build:mock-auth
```

The HTTP and browser suites exercise sample login, CSRF, isolated cookies,
registration, code verification, reset, invalid submissions, guarded account,
session persistence, and logout through the actual Angular proxy and MSW server.
