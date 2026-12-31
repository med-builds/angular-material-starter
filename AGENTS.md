# Angular starter conventions

Read README.md before changes. Search official documentation for the installed
Angular, Material, Tailwind and other dependencies first.

- Use stable Angular 22, TypeScript 6.0, native APIs and Material/CDK first.
  Keep default standalone, zoneless and OnPush; use `@Service()`, `inject()`,
  native signals, Signal Forms, and `httpResource()` where appropriate.
- Keep Material Sass and Tailwind CSS separate. Use stock Material 3 controls;
  the isolated Expressive-inspired shape/type preset is opt-in CSS, not native
  Expressive support. No wrappers, private Material selectors, or decorative CSS.
  Stylelint enforces stylesheet governance.
- Self-host fonts; no external font stylesheet. Keep optional capabilities in
  short recipes until needed. Never add speculative services or dependencies.
- Features own pages, UI, models and data access; lint enforces dependency
  direction. UI never imports data services. Share stable feature-neutral
  patterns after their second genuine consumer; do not force duplication.
- Copy the tested BrowserStorage recipe into core only when a real feature
  needs non-sensitive state. Never store credentials.
- Use relative `/api/...` paths; Angular dev proxy and production gateway
  preserve the same contract. No baked API origins or generic interceptor.
- Run `npm run check` and browser tests before shipping. Treat hosted CI
  failures as unresolved, not successful runs. Report initial and lazy
  first-navigation bundle costs.
