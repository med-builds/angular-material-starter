# Optional session authentication

The starter targets same-origin Spring Boot-backed web applications. Its
authentication is **off by default**. The public showcase explicitly enables a [demo-only MSW mock backend](mock-auth.md), not a real identity provider. Only fictitious sample credentials are accepted; no real user accounts are involved.

The backend is the OAuth/OpenID Connect client. Keep access and refresh tokens,
client credentials, and session management on that server; Angular consumes
only a minimal, server-confirmed identity projection. This is the
[backend-for-frontend pattern described in RFC 10017](https://datatracker.ietf.org/doc/html/rfc10017).
Auth0, Keycloak, and other OIDC providers are deployment choices, not frontend
dependencies.

## Enable it

Once a genuine backend implements the contract below, add the following
provider in `src/app/app.config.ts`:

```ts
import { provideSessionAuth } from './core/auth/config/session-auth-config';

// In appConfig.providers:
provideSessionAuth({
  loadAccount: () =>
    import('./layout/account/account-control').then((m) => m.AccountControl),
}),
```

The account control loads only when enabled. Omit the provider to remove
session requests, account UI and its runtime implementation from the
production bundle. A feature with its own account UI can call
`provideSessionAuth()` without an account loader.

For routes that require a user, configure a functional guard:

```ts
import { requireSession } from './core/auth/guards/require-session';

// Inside the appropriate routes array:
{
  path: 'workspace',
  canActivate: [requireSession],
  loadChildren: () =>
    import('./features/workspace/workspace.routes').then((m) => m.workspaceRoutes),
}
```

Keep `/` a public destination with a sign-in action. The guard checks a fresh
server-provided session, waits for loading, and redirects unavailable or
anonymous sessions to the public page. **Client route guards do not authorize
API access**: [Angular explicitly requires server-side authorization](https://angular.dev/guide/routing/route-guards).
Configure roles and permissions on your backend. Do not template a particular
business role hierarchy into the starter.

The existing shell retains one public page while disabled. Authentication is
independent of the standard/Expressive design preset.

## Optional account forms

The starter also includes a lazy-loaded form-based authentication feature:
sign-in, registration, email verification, password recovery/reset, and a
guarded account page. Enable `formRoutes: true` alongside the account loader
only if your backend implements the form endpoints below. The default OIDC
provider redirect is unchanged when this flag is omitted. The public mock
sets `sampleAccount: true` to show sample-only instructions and validation;
never enable that flag for actual accounts.

| Method and path                    | Request body          |
| ---------------------------------- | --------------------- |
| POST /api/auth/login               | email, password       |
| POST /api/auth/register            | email, password       |
| POST /api/auth/verify-email        | email, code           |
| POST /api/auth/resend-verification | email                 |
| POST /api/auth/forgot-password     | email                 |
| POST /api/auth/reset-password      | email, code, password |

All use native Angular XSRF, same-origin cookies and status responses.
The mock returns 204 on success, 400 for invalid input, 401 for invalid
credentials, 403 for invalid CSRF, 409 for conflicting/unverified accounts,
and 422 for invalid verification/reset codes. Real deployments must
implement genuine delivery, rate limiting, credential verification and
server-side session revocation; the mock is not a production security model.
Use the OIDC provider-owned login and account flows instead if using
Spring Security OAuth2 login.

## Same-origin API contract

| Method and path         | Backend behavior                                                                                                                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/auth/session` | Always return the current session status (200 with the JSON below; 401 is also treated as anonymous). Use `Cache-Control: no-store`. Ensure a current XSRF cookie is available, including after authentication/logout.                    |
| `GET /api/auth/login`   | Browser navigation, not AJAX. Redirect to the server's configured OIDC authorization endpoint and handle the callback server-side. Return to a fixed trusted frontend destination such as `/`.                                            |
| `POST /api/auth/logout` | Validate the CSRF token, invalidate the backend session, and return 204. Do not redirect the AJAX request to an identity provider. Angular fetches the session again, then returns to the public route only after anonymity is confirmed. |
| Other `/api/...`        | Spring Security authorizes each request; return 401 for unauthenticated access and 403 for denied access.                                                                                                                                 |

Anonymous:

```json
{ "authenticated": false }
```

Authenticated:

```json
{
  "authenticated": true,
  "user": {
    "id": "server-owned-stable-user-id",
    "displayName": "Example user",
    "email": "user@example.test",
    "roles": ["USER"]
  }
}
```

`email` may be omitted. `id` and `displayName` must be nonempty strings;
`roles` is a string array and is for presentation only. The client parser fails
closed on malformed responses, discards unneeded properties, and does not
persist identity data. Failed/unreachable backend calls are unavailable,
not an invented anonymous or authenticated result. Session/POST requests are
same-origin, reject redirects and have a bounded timeout. Session reads bypass
browser cache and Angular transfer cache; the server must also emit no-store.
On an API 401 while a feature is open, revalidate the session (or navigate
to the public sign-in destination); never retry unsafe writes blindly.

## Spring Security backend integration

Use the project's supported Spring Security release and the official
[OAuth2 login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/advanced.html),
[SPA CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)
and [logout](https://docs.spring.io/spring-security/reference/servlet/authentication/logout.html)
guidance. On releases that support the default SPA integration, use
`csrf(csrf -> csrf.spa())`; on earlier releases, use the equivalent documented
`CookieCsrfTokenRepository` and SPA request handler. Never disable CSRF.

Backend setup checklist:

1. Configure a real OAuth2 client registration (authorization code grant with
   OpenID Connect; use PKCE according to the provider/framework). The issuer,
   client secret and token handling are backend-only. Register the exact public
   redirect URI.
2. Keep the authorization init and callback under the proxied prefix, for example
   configure Spring's authorization endpoint base URI
   `/api/auth/authorization` and redirection endpoint `/api/auth/callback/*`.
   Register `{baseUrl}/api/auth/callback/{registrationId}` and make
   `/api/auth/login` redirect to the chosen registration server-side. Do not
   accept unchecked external return URLs.
3. Permit the session/login and OIDC initiation/callback endpoints, enforce
   authorization for all remaining protected endpoints, and return 401/403
   status codes for API requests instead of redirecting a fetch to login.
4. Use a host-only session cookie with HttpOnly, Secure in HTTPS production
   and appropriate SameSite (commonly Lax for top-level OIDC callbacks);
   rotate the session on authentication and invalidate it on logout.
   The separate `XSRF-TOKEN` cookie must be readable by the browser at path
   `/` so Angular's existing HttpClient sends `X-XSRF-TOKEN` on relative
   mutating requests. Materialize or refresh the CSRF token at the session
   endpoint.
5. Configure Spring's POST-only logout URL and a status-returning logout
   success handler with HTTP 204. Local application logout is not necessarily
   IdP-wide single logout. Configure a separate server-operated flow if
   OIDC single logout is required.
6. In the session endpoint, map the verified server identity to the app's
   account ID and permissions. Do not return OAuth tokens or secrets.
7. Deploy behind a same-origin gateway routing `/api/**` to Spring Boot,
   including the OAuth callback. Ensure forwarded host/protocol headers are
   trusted only from that gateway and URL generation uses the deployed origin.
   The existing Angular local proxy targets Spring Boot on port 8080.
   The Vercel showcase uses only explicitly enabled mock auth endpoints; other APIs return 404. Disable and remove the mock when wiring a real backend.

For integrations without a same-origin backend (for example a pure SPA), choose
the provider's official Authorization Code + PKCE SDK and documented storage
policy in a separate adapter. Do not combine cookie-session auth with an
unrelated bearer-token interceptor. Never persist credentials, OAuth secrets,
access tokens or refresh tokens in localStorage/sessionStorage.

## Verification

Run the standard quality gate and browser suite. The auth fixture at port
4202 uses the actual account control, service and guards with explicitly
controlled HTTP test responses only. It tests enabled/disabled states,
authenticated/anonymous/unavailable identity, guarded navigation, native XSRF
logout and failure handling. The default starter build remains authentication-free; the public showcase uses the separate mock-auth build. A separate local HTTP contract check verified an actual 303 browser redirect,
CSRF cookie/header and POST sign-out in Chromium, Firefox and WebKit. It used
only a disposable test server, not a real identity provider. The backend
contract and identity provider login/callback are **not**
a deployed identity system; verify end to end with the actual Spring Boot
application and configured OIDC provider before shipping authenticated data.

## Accessibility

Auth screens use native Material form controls, not custom inputs. The form
has an accessible name and description, contextual input types/hints, visible
48dp action heights (56dp for Expressive primary actions), and allows pasting
and browser autofill for real-account integrations. Email values already entered
are carried into subsequent auth screens using router navigation state, avoiding
retyping or putting real addresses into URLs. Demo credentials and
verification codes can be filled with one action; demo autofill is intentionally
disabled to avoid storing real credentials against a public mock.

Route changes focus the page heading without opening the mobile keyboard.
Signal Forms focuses the first invalid input after submission; Material labels,
hints and errors supply the native accessible associations. Errors expand rather
than overlap their next field, server feedback is announced, and password display
uses a named keyboard-operable action. Session changes restore useful focus
instead of leaving focus on a removed button. The auth pages avoid duplicate
header sign-in/sign-out controls.

The test-only `@axe-core/playwright` suite checks WCAG 2.2 A/AA rule tags,
320px reflow, light/dark and increased contrast on mobile and desktop, visible
touch target dimensions, enlarged text, keyboard order, focus and error
associations. Automated checks supplement, not replace, physical-device
VoiceOver/TalkBack and other assistive-technology testing. References:
[WCAG 2.2](https://www.w3.org/TR/WCAG22/),
[accessible authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum),
[Angular Signal Forms focus management](https://angular.dev/guide/forms/signals/field-state-management),
and [web.dev sign-in forms](https://web.dev/articles/sign-in-form-best-practices).

The editorial auth composition uses a single Material primary-container panel
on expanded displays with a plain form alongside; compact screens omit the
panel. Its geometry is mapped to the existing Expressive shape scale, and
turning the preset off restores standard M3 corners and type. Submission
feedback uses the Material button's native progress slot, not a custom loader.
Visual references: [Awwwards minimal design](https://www.awwwards.com/websites/minimal/),
[forms and input](https://www.awwwards.com/websites/forms-and-input/) and
[Google Design's Expressive research](https://design.google/library/expressive-material-design-google-research).
