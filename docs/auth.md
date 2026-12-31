# Session authentication

The starter targets same-origin applications backed by Spring Boot or an equivalent backend-for-frontend (BFF). The backend owns identity, OAuth/OIDC tokens, session cookies and authorization. Angular reads only a server-confirmed account projection. See [RFC 10017](https://www.rfc-editor.org/rfc/rfc10017.html) for the BFF pattern.

Authentication is disabled in the default starter and the Essential and Content fixed presets. Business, Product and Intelligence register the real session contract. The public Vercel demo uses a separate [sample-only mock](mock-auth.md); it is not an identity provider.

## Enable the session contract

After your backend implements the [API contract](#same-origin-api-contract), register the provider in `src/app/app.config.ts` (or in the selected bootstrap configuration):

```ts
import { configureApplication } from './core/config/application-config';
import { provideSessionAuth } from './core/auth/config/session-auth-config';
import { routes } from './app.routes';

const config = configureApplication(routes);

export const appConfig = {
  providers: [
    ...config.providers,
    provideSessionAuth({
      loadAccount: () => import('./layout/account/account-control').then((m) => m.AccountControl),
    }),
  ],
};
```

The account control loads only when enabled by the application, regardless of the visual preset. Styling changes never hide an authenticated user’s sign-out action. The workspace entries already register this provider in `src/presets/workspace.ts`. If you need no auth, omit the provider; the implementation and session requests are then absent from the disabled runtime.

By default, the Sign in action opens the backend's OIDC login route. To use the optional local forms, set `formRoutes: true` in the provider and implement the additional endpoints below. Do not set `sampleAccount: true` for real users.

## Protect a feature route

```ts
import { requireSession } from './core/auth/guards/require-session';

// In app.routes.ts (example feature):
{
  path: 'workspace',
  canActivate: [requireSession],
  loadChildren: () =>
    import('./features/workspace/workspace.routes').then((m) => m.workspaceRoutes),
}
```

Keep a public sign-in destination unguarded. `requireSession` revalidates the session, waits for loading, and grants navigation only for an authenticated identity. Other states redirect to the public page, or to `/auth/sign-in` when forms are enabled.

The current sample return flow allows the account page or the public home; explicitly validate any additional internal return paths your app needs. Do not blindly navigate to a query-string return URL.

**The backend must authorize every protected API request.** Client guards do not enforce server authorization. See [Angular route guards](https://angular.dev/guide/routing/route-guards).

## Same-origin API contract

| Method and path         | Backend behavior                                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/auth/session` | Return the session JSON below with `Cache-Control: no-store`. Supply a fresh readable XSRF cookie when needed. A 401 also represents an anonymous session. |
| `GET /api/auth/login`   | Browser navigation, not AJAX. Redirect to the server's OIDC authorization endpoint and handle the callback server-side. Return to a trusted frontend path. |
| `POST /api/auth/logout` | Validate XSRF, invalidate the backend session and return 204. Do not redirect the AJAX request to the identity provider.                                   |
| Other `/api/...`        | Return 401 for unauthenticated access, 403 for denied access; authorize on the server.                                                                     |

Anonymous response:

```json
{ "authenticated": false }
```

Authenticated response:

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

The ID and display name must be nonempty strings; `email` is optional and `roles` is a string array for presentation only. The parser drops unneeded properties and rejects malformed responses.

The session service uses `httpResource()` with a 10-second timeout, same-origin mode and credentials, no-store, and no transfer cache. Unexpected redirects and backend failures are unavailable, not invented anonymous/authenticated states. After logout it re-reads the server session; a failed network response alone never proves logout succeeded. If another feature receives a 401, revalidate the session or navigate to sign-in; do not retry an unsafe write blindly.

## Optional account forms

With `formRoutes: true`, the lazy `features/auth/` routes include sign-in, registration, verification, forgotten password, reset and the guarded account page.

| POST path                       | JSON body                   |
| ------------------------------- | --------------------------- |
| `/api/auth/login`               | `email`, `password`         |
| `/api/auth/register`            | `email`, `password`         |
| `/api/auth/verify-email`        | `email`, `code`             |
| `/api/auth/resend-verification` | `email`                     |
| `/api/auth/forgot-password`     | `email`                     |
| `/api/auth/reset-password`      | `email`, `code`, `password` |

The mock contract returns 204 on success, 400 for invalid input, 401 for invalid credentials, 403 for invalid XSRF, 409 for conflicting/unverified accounts and 422 for invalid codes. Use compatible responses; Angular's default HttpClient supplies the XSRF header on same-origin mutating calls.

Real account systems need actual identity verification, password policy and hashing, code delivery/expiry, abuse controls, anti-enumeration responses and server-side session revocation. These frontend forms and the mock do not implement those guarantees. Use the provider's own login/account flows instead when using Spring Security OAuth2 Login.

## Connect Spring Security

Use your installed Spring Security version and the official [OAuth2 Login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/advanced.html), [SPA CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) and [logout](https://docs.spring.io/spring-security/reference/servlet/authentication/logout.html) guides.

1. Configure a confidential backend OIDC client with authorization code and PKCE as supported by the provider/framework. The issuer, secrets and tokens stay on the backend.
2. Keep login initiation and callback under the proxied prefix. For example, configure authorization base URI `/api/auth/authorization` and redirection endpoint `/api/auth/callback/*`. Register the exact public redirect URI `{baseUrl}/api/auth/callback/{registrationId}`.
3. Configure public session/login and OIDC initiation/callback endpoints, enforce authorization everywhere necessary and return status codes for API requests. Do not redirect fetch calls to sign-in.
4. Use a host-only HttpOnly session cookie, Secure in HTTPS production and an appropriate SameSite policy (often Lax for top-level OIDC callbacks). Rotate sessions at sign-in and invalidate them at logout.
5. Keep CSRF enabled. Use `csrf(csrf -> csrf.spa())` on releases supporting it, or the documented `CookieCsrfTokenRepository` and SPA request handler on earlier versions. The readable `XSRF-TOKEN` cookie uses path `/`; Angular attaches the `X-XSRF-TOKEN` header. Refresh the token on the session endpoint after login/logout.
6. Implement POST-only logout with a 204 success response. Application logout is not automatically IdP-wide logout; handle any OIDC single logout on the server.
7. Deploy behind a same-origin gateway that routes `/api/**`, including OIDC callbacks, to the backend. Trust forwarded host/protocol headers only from your gateway. The development proxy targets localhost:8080.

For a SPA without a same-origin backend, use the identity provider's documented authorization code + PKCE SDK in a separate adapter. Do not mix an unrelated bearer interceptor into this cookie-session design or persist credentials/tokens in browser storage.

## Accessibility and verification

The forms use native Material controls and stable Signal Forms, with labels, contextual input types, password visibility control, paste/autofill, single verification-code input and visible progress feedback. Real-account emails carry through router state rather than query strings. The mock explicitly accepts fictitious sample details only.

Route changes focus the page heading; submission focuses the first invalid field. Live messages, dynamic error space and named actions expose errors and busy states. The Product preset uses a split form layout on expanded windows; Intelligence uses a quiet single-column composition. All layouts preserve the same form behavior.

```sh
npm run check
npm run test:e2e
```

The `auth-smoke` test fixture (port 4202) exercises the real session service, guard and account control with controlled HTTP responses. The mock tests exercise registration, login, reset and logout through the actual proxy and sample backend. Browser accessibility tests cover keyboard, focus, form errors, reflow, touch targets, theme and contrast. Automated checks supplement actual VoiceOver/TalkBack and device testing.

These checks are not proof that a real Spring Boot implementation or IdP is configured. Test the actual login/callback, sessions, CSRF, expired-session handling, authorization and logout before deploying authenticated features.

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Accessible authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum) · [Signal Forms](https://angular.dev/guide/forms/signals/overview) · [Sign-in forms](https://web.dev/articles/sign-in-form-best-practices).
