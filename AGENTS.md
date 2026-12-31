# Angular starter conventions

Read README.md before changes. Search official documentation for the installed
Angular, Material, Tailwind and other dependencies first.

- Use stable Angular 22, TypeScript 6.0, native APIs and Material/CDK first.
  Keep default standalone, zoneless and OnPush; use `@Service()`, `inject()`,
  native signals, Signal Forms, and `httpResource()` where appropriate. Use
  `injectAsync()` for genuinely deferred auto-provided services.
- Keep Material Sass and Tailwind CSS separate. Use stock Material 3 controls;
  the optional Expressive foundation (shape, emphasized type and web motion)
  is enabled by the root attribute, not native Expressive component support.
  `src/material-theme.scss` and its Sass partials own design token values and
  Material overrides. Tailwind CSS exposes aliases and layout; no feature-local
  theme, token redefinitions, literal inline styles or Material wrappers.
  Stylelint and ESLint enforce stylesheet and template governance. Use an
  exceptional local stylesheet via `styleUrl` and existing tokens, not inline CSS.
- Self-host fonts; no external font stylesheet. Keep optional capabilities in
  short recipes until needed. Never add speculative services or dependencies.
- Features own pages, UI, models and data access; lint enforces dependency
  direction. UI never imports data services. Share stable feature-neutral
  patterns after their second genuine consumer; do not force duplication.
  Reuse the starter confirmation and empty-state compositions, and native
  Material primitives and central overlay options. See docs/components.md.
- Organize shared and layout components in cohesive folders with adjacent tests.
  Core authentication has config/data-access/guards/models, with no UI dependency.
  Authentication is opt-in via docs/auth.md: backend-owned OIDC and session,
  same-origin API and native XSRF. No token storage or simulated production identity.
  The explicitly enabled mock-auth demo (docs/mock-auth.md) uses MSW handlers
  and MSW Serve only; optional lazy auth forms accept sample identities only.
  Never confuse the demo cookie with real authorization.
- Copy the tested BrowserStorage recipe into core only when a real feature
  needs non-sensitive state. Never store credentials.
- Use relative `/api/...` paths; Angular dev proxy and production gateway
  preserve the same contract. No baked API origins or generic interceptor.
- Run `npm run check` and browser tests before shipping. Treat hosted CI
  failures as unresolved, not successful runs. Report initial and lazy
  first-navigation bundle costs.
