# Coding agent instructions

These rules apply to the entire repository. This is a reusable Angular starter, not a product-specific application. Keep it small, maintainable and ready for real features.

## Before changing code

- Read `README.md`, the relevant files in `docs/` and the existing implementation. Check the installed versions in `package.json` and the lockfile.
- Consult official documentation before introducing APIs, tokens or patterns. Use the installed Angular and Material versions, not assumptions from older releases.
- Prefer built-in framework and library capabilities. Reuse existing code before introducing an abstraction, dependency, provider or service. Keep optional capabilities in `docs/recipes.md` until a feature needs them.
- Keep application patterns independent of the visual preset. Reuse layout utilities and interaction-state compositions; keep optional capabilities behind feature boundaries and demo-only examples out of regular builds. Keep changes within the request. Do not upgrade dependencies, rewrite unrelated features, introduce speculative infrastructure or weaken validation and tests to make checks pass.

## Development commands

Use Node 24.15+ within the 24.x line and npm. The repository uses a lockfile; install with `npm ci`.

```sh
npm ci                             # install exactly the locked dependencies
npm start                          # serve the default starter at localhost:4200
npm run check                      # format, lint, style probes, HTTP, unit tests, build
npx playwright install chromium    # first-time browser setup
npm run test:e2e                   # Playwright starts its own test servers
npm run build -- --stats-json      # production bundle profile
```

For focused work, use `npm test -- --watch=false`, `npm run lint`, `npm run lint:styles` or `npm run format:check`. The hosted Chromium fallback is `npm run test:e2e:hosted`. Do not change the test command or CI settings to bypass failures.

## Angular 22 and TypeScript 6

- Use strict TypeScript, inferred types when clear, and `unknown` rather than `any` at untyped boundaries. Keep models explicit and transformations pure. Use explicit type-only imports as required by `verbatimModuleSyntax`.
- Use standalone components, zoneless change detection and the default OnPush strategy. Do not re-declare `standalone: true`, OnPush or zoneless providers. Use concise 2025 file names with no redundant `.component` suffix.
- Prefer `@Service()` and `inject()` for new singleton services, `DOCUMENT` from Angular core, and `injectAsync()` only for genuinely lazy services such as dialog/snackbar dependencies.
- Use `signal()`, `computed()` and `linkedSignal()` where appropriate. Avoid duplicating derived state, using effects to synchronize state, and manually subscribing where built-in reactive APIs suffice. Use RxJS for genuine stream interop, with the async pipe or `takeUntilDestroyed()` where appropriate.
- Use `input()`, `output()`, `model()` for two-way bindings, signal queries and decorator `host` metadata. Import specific standalone directives and pipes instead of CommonModule or Material module barrels.
- Use native `@if`, `@for` with stable keys and `@switch`. Keep template logic simple. Use inline templates for small components; external templates for larger ones. Prefer class bindings over `ngClass`.
- Use stable Signal Forms for new forms, including schema validation, submission and focus behavior. Prefer reactive forms only when existing code or a real requirement warrants them.
- Use `httpResource()` for reactive HTTP reads, `resource()` for suitable cancellable async reads, and HttpClient for explicit writes. Preserve automatic request cancellation and native XSRF; do not introduce a custom HTTP or state framework.
- Lazy-load routes; use `@defer` when a heavy component is genuinely conditional. Use `NgOptimizedImage` for suitable static images. Keep accessible route focus and page titles. Use stable public APIs; do not add experimental features by default.

## Architecture and dependency rules

Keep one cohesive folder per feature. Use adjacent tests and subfolders when needed, not flat directories containing unrelated files.

| Area                  | Owns                                                        | May import                       |
| --------------------- | ----------------------------------------------------------- | -------------------------------- |
| Root wiring           | Application providers and routes                            | Core, layout, shared, features   |
| `core/`               | Cross-cutting configuration, auth, storage, design defaults | Core                             |
| `layout/`             | Shell and navigation                                        | Core, shared, layout             |
| `shared/`             | Feature-neutral UI and helpers                              | Shared                           |
| `features/<feature>/` | Pages, data access, models and UI                           | Same feature, core, shared       |
| Feature `ui/`         | Presentational components                                   | Same feature's UI/models, shared |

- Pages coordinate state and UI. Feature UI uses inputs/outputs and does not inject core or feature data services. Models and data access do not depend on pages or UI.
- Never import another feature, even through a barrel or lazy import. ESLint/JS Boundaries checks this. Do not bypass it.
- Reuse shared confirmation and empty-state compositions. Extract additional shared code only when a second real consumer needs the same semantics. Do not wrap Material primitives or create a parallel component library.

## Design system

Source of truth:

- `src/material-theme.scss` and Sass partials under `src/styles/`: Material theme, visual tokens and public component overrides.
- `src/styles.css`, `material-tokens.css`, `expressive.css`: Tailwind layout, token aliases and responsive utility definitions.
- `src/app/core/design-system/material-defaults.ts`: shared Material behavior and overlay/form defaults.
- `src/app/core/config/app-identity.ts`: central app name, brand assets, storage namespace and preview defaults. Use its brand and page-title helpers; do not duplicate app names or icon paths in templates or `index.html`.
- `src/presets/`: fixed CLI entries. Preview settings live in core/presets; do not import the preview preferences into fixed entries.

Rules:

- Preserve separate Sass and plain CSS entries, their cascade layer order and root theme scope so CDK overlays inherit the same tokens.
- Generate palettes with the official Material schematic. Never hand-edit the generated palettes. Use `mat.theme()`, `mat.theme-overrides()` and documented `mat.*-overrides()`; verify token names against the installed package before using them.
- Do not use private Material classes (including `.mat-mdc-*`), `::ng-deep`, literal colors, feature-local tokens/themes, `mat.system-classes()` or duplicate visual scales. Keep Tailwind utilities mapped to central tokens; use typography roles `type-*` and M3 breakpoints `medium`, `expanded`, `large`, `xlarge`. Do not add a Tailwind config file.
- Prefer utilities for feature layout and spacing. Avoid arbitrary visual values and literal inline styles. If layout truly requires local CSS, use a lintable `styleUrl` with existing tokens.
- Preserve the five independent identities: Essential, Business, Product, Content and Intelligence. All share the same foundation; do not fork controllers or copy feature implementations for a new visual treatment.
- Expressive (`data-design="expressive"`) and Energy (`data-energy="on"`) must remain independently removable. Expressive supplies foundation tokens, not native Expressive components. Energy signals real focus, progress or request state; no idle animation, fake AI, synthetic statuses or decorative effects without purpose. Read [presets](docs/presets.md) and [Expressive](docs/expressive.md) before changing either.
- Keep fonts and icons self-hosted, use native CSS and Angular motion facilities when necessary, and never add `@angular/animations` or a custom spring engine.

## Accessibility and interaction

- Meet WCAG 2.2 AA. Use native HTML and Material/CDK first. Provide accessible names, state, errors and meaningful labels; do not rely on icons or color alone. Use Angular Aria only when existing controls cannot satisfy a real interaction.
- Preserve keyboard operability, focus visibility and restoration, dialog focus management, live announcements, reduced motion and system/high/forced contrast. Prefer concise, action-specific confirmation and clear recovery over generic copy.
- Check responsive reflow at 320px and 200% text enlargement, including RTL layouts when relevant. Keep touch actions at least 48px and avoid hiding important actions behind hover.
- Keep screens task-first, clear and restrained; avoid filler text and generic decorative dashboards. Use the [Material guidelines](https://m3.material.io/) and [Google AI-era design research](https://design.google/library/google-ai-era-visual-identity) for appropriate visual decisions.

## Backend, auth and storage

- Call same-origin relative `/api/...` paths; the development proxy and production gateway preserve them. Do not bake backend origins into the bundle or add a generic URL/auth interceptor.
- Keep sessions and authorization on the backend. Angular guards aid navigation, not API authorization. Never store passwords, access tokens, refresh tokens or personal secrets in browser storage or logs.
- Authentication is optional; use the [session contract](docs/auth.md). Enable form routes only when the backend supports them. The [MSW mock adapter](docs/mock-auth.md) is for sample credentials and explicit demo/test builds only. Do not simulate production identities or real API results.
- Reuse the tested BrowserStorage service for genuine non-sensitive preferences, not as a speculative cache or state manager. Fixed presets do not instantiate preview storage.

## Verification and delivery

- Add or update relevant unit and browser regression tests. Cover the changed happy path, incorrect input, recovery and meaningful edge cases.
- Run `npm run check` before shipping. Run the relevant Playwright suite for UI/behavior changes; test light/dark, high contrast, keyboard, touch and responsive layouts as applicable. Inspect actual browser output rather than relying on screenshots of mockups.
- Keep test fixtures separate from production. Report initial and first-navigation lazy bundle sizes and font payload when performance or design dependencies change. Keep the 500 kB initial warning budget; do not hide startup cost by moving code into chunks.
- Report actual results, unresolved blockers and checks not run. A configured workflow is not evidence that CI passed. Do not disable accessibility checks, skip valid tests or increase budgets to mask regressions.
- Follow the requested branch and commit workflow; do not overwrite unrelated changes or rewrite history without explicit instructions.

## Official references

[Angular style guide](https://angular.dev/style-guide) · [Angular AI guidance](https://angular.dev/ai/develop-with-ai) · [Angular versions](https://angular.dev/reference/versions) · [Angular Material theming](https://material.angular.dev/guide/theming) · [Tailwind v4 theme](https://tailwindcss.com/docs/theme) · [Playwright best practices](https://playwright.dev/docs/best-practices)
