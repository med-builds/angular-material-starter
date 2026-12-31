# Mock authentication backend

The public starter can opt into a **demo-only** mock backend to exercise the
same session contract and UI as a future Spring Security/OIDC deployment.
This is not authentication for real users, does not protect data, and accepts
no credentials. The account UI clearly identifies the demo session.

## Library and structure

- [Mock Service Worker](https://mswjs.io/) 3 defines the HTTP responses once.
- [`@msw/serve`](https://mswjs.io/ecosystem/serve) runs those handlers as a real
  local HTTP server; its standalone server requires no Express/Hono/Fastify.
- The Vercel functions use MSW's documented
  [`getResponse()` adapter](https://mswjs.io/ecosystem/serve/integrations/custom)
  with the same handlers and Web Request/Response APIs.
- The `cookie` library serializes and parses cookies. The mock reads actual
  incoming cookie headers, not shared process-level identity state.

```text
demo/auth/
├── frontend/
│   ├── main.ts                  # optional build entry using real AuthSession
│   ├── demo-account/            # visible mock-only notice
│   └── styles.css               # extends the existing Tailwind source scan
└── server/
    ├── handlers.mjs             # one MSW definition of the session contract
    ├── handlers.test.mjs        # real HTTP server tests and hosted adapter tests
    ├── local-server.mjs         # @msw/serve, loopback only
    └── vercel-handler.mjs       # MSW getResponse adapter
api/auth/                        # thin Vercel function entries
```

MSW and cookie parsing are **server-only** dependencies. No service worker,
interceptor, mock handler, or mock library is part of the browser bundle.
The default Angular configuration still excludes authentication completely.

## Run locally

In two terminals:

```sh
npm run mock:auth       # http://localhost:8080, the existing Angular API proxy
npm run start:mock-auth # http://localhost:4200, one page with the demo sign-in
```

Click **Sign in** to receive the demo session, refresh to verify the cookie
persists, then **Sign out**. No password, database, external provider, or
account creation. Regular projects data remains local and resets on reload.

The three handlers implement the documented [session contract](auth.md):
session JSON and a fresh XSRF cookie, login redirect, CSRF-checked POST logout
that expires both cookies. The fixed, expiring HttpOnly demo session marker
is only for UI simulation, is not a real credential, and has no authorization
meaning. Hosted demo cookies use Secure. Other API paths are unhandled/404.

## Enable the hosted demo

In the demo Vercel project only, set the non-secret environment variable
`STARTER_MOCK_AUTH=true` (Production) and redeploy. The build uses the optional
`mock-auth` entry; the three API Functions reject requests with 404 unless
the same environment flag is enabled. No changes to the default app config.

Disable the flag and redeploy to return to the ordinary auth-disabled starter.
For a real app, enable its actual backend adapter instead (see
[authentication setup](auth.md)), route `/api` to the real backend and remove
the mock function entries (`api/auth/`), demo build/serve configs, test/script
entries, this mock folder and its exclusive server dependencies. Clear any
demo cookies when switching an existing hosted origin to real authentication.
Never enable this demo backend in an application that uses or protects real data.

## Test

```sh
npm run test:mock-auth
npm run check
npm run test:e2e
npm run build:mock-auth
```

The standard gate exercises MSW Serve over HTTP: anonymous state, fresh CSRF,
actual redirect headers, independent clients, invalid logout rejection,
cookie expiration, and disabled hosted adapter. The ordinary auth browser
suite verifies the real Angular package against the same contract with
controlled test responses.
