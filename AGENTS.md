# Angular starter conventions

Read README.md before changes. Search official documentation for the installed
Angular, Material, Tailwind and other dependencies first.

- Use stable Angular 22, TypeScript 6.0, native APIs and Material/CDK first.
  Keep default standalone, zoneless and OnPush; use `@Service()`, `inject()`,
  native signals, Signal Forms, and `httpResource()` where appropriate.
- Keep Material Sass and Tailwind CSS separate. Stock Material 3 only; use
  official override mixins as concrete features need them. No wrappers,
  private Material selectors, custom Expressive implementation or decorative CSS.
- Self-host fonts; no external font stylesheet. Keep optional capabilities in
  short recipes until needed. Never add speculative services or dependencies.
- Features own pages, UI, models and data access; lint enforces dependency
  direction. UI never imports data services. Share stable feature-neutral
  patterns after their second genuine consumer; do not force duplication.
- Use the separate BrowserStorage service for non-sensitive state. No raw
  storage access in feature code or credentials in storage.
- Use relative `/api/...` paths; Angular dev proxy and production gateway
  preserve the same contract. No baked API origins or generic interceptor.
- Run `npm run check` and browser tests before shipping. Treat hosted CI
  failures as unresolved, not successful runs. Report initial and lazy
  first-navigation bundle costs.
