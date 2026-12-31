# Mock authentication backend

The optional mock uses the real Angular session service and forms against an isolated HTTP fixture. It accepts fictitious `@example.test` accounts only. No emails are sent, no real accounts are created and no authorization for real data is provided.

## Run locally

Install dependencies with `npm ci`. Start two terminals:

```sh
npm run mock:auth       # http://localhost:8080
npm run start:mock-auth # http://localhost:4200
```

Open [localhost:4200](http://localhost:4200). The default `npm start` command, without the mock configuration, does not enable these auth routes.

## Try the flows

| Flow           | Sample inputs                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Sign in        | `demo@example.test` / `sample-password`, or select **Use demo account**                            |
| Register       | A new `@example.test` email and invented password (8–128 characters)                               |
| Verify email   | Code `123456`, then sign in                                                                        |
| Reset password | Request a code for a verified sample address, enter `123456` and set a new invented password       |
| Account        | View the sample identity, reset password or sign out; direct account navigation requires a session |

One registered sample profile is scoped to the browser cookie and lasts up to one hour. Reset state expires after 10 minutes and is consumed on success. A separate browser context starts independently. Never enter real personal details or passwords.

The mock cookies and password digest are deliberately disposable test fixtures, not a secure production identity or password storage implementation. HttpOnly and XSRF handling do not make a mock an authorization system.

## Implementation

| Path                                           | Purpose                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `src/app/core/auth/`, `src/app/features/auth/` | Shared Angular session service, guard and form feature            |
| `demo/auth/frontend/`                          | Explicit opt-in bootstrap with form routes and sample identity    |
| `demo/auth/server/`                            | [MSW](https://mswjs.io/) handlers, HTTP server and contract tests |
| `api/auth/`                                    | Vercel function entries using the same handlers                   |

[`@msw/serve`](https://mswjs.io/ecosystem/serve) runs the handlers as an actual local HTTP server. The Vercel adapter uses MSW's [Fetch response API](https://mswjs.io/ecosystem/serve/integrations/custom). Cookies are parsed and serialized server-side, with a readable XSRF cookie checked against the Angular request header on each POST. Hosted cookies are Secure.

No mock library runs in the Angular browser bundle, and no browser interception or proprietary mock framework is needed.

## Enable the hosted demo

In the demo Vercel project only, set the non-secret environment variable `STARTER_MOCK_AUTH=true` and redeploy. The build selects the mock-auth entry and API functions; those functions return 404 when disabled.

Disable the flag and redeploy to return to the ordinary auth-disabled starter. For a real application, use the [server session contract](auth.md), proxy `/api` to the real backend and remove the demo adapter. Delete the exclusive mock scripts, configurations, tests, Vercel function entries and dependencies only when unused. Clear sample cookies when migrating the origin.

## Verify the mock

```sh
npm run test:mock-auth
npm run check
npm run test:e2e
npm run build:mock-auth
```

Tests cover sample authentication, XSRF, browser-isolated cookies, invalid submissions, registration, verification, reset, guarded access and logout. They verify the demo contract, not production authentication.
