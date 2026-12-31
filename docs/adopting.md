# Adopt the starter

This guide covers the decisions to make when turning the starter into an application. See [the README](../README.md) for a quick start.

## Start with one preset

Use GitHub's template and select an entry in [presets.md](presets.md). Essential is the smallest starting point: an empty Home and no auth or Projects feature. Business, Product, Content and Intelligence share the removable Projects reference feature; Business, Product and Intelligence enable the real session-auth contract.

Choose the build configuration in your deployment workflow. The fixed entries exclude preview controls and preview preferences from production bundles, but keep the starter source available to adapt.

A [GitHub template](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository) copies files once. Review relevant upstream fixes and apply them deliberately. If multiple real applications need the same stable tokens or lint policies, extract a versioned package with Angular/Material peer ranges and consumer tests. Do not introduce a shared package or custom schematic prematurely.

## Establish your identity

- Edit [`src/app/core/config/app-identity.ts`](../src/app/core/config/app-identity.ts):
  - `id`: a unique app identifier for preview preference storage.
  - `name` / optional `shortName`: the full application name and shorter shell/page-title label. Omit the short name to use the full name.
  - `logoUrl`: relative path to an optional logo in `public/` (or `null` for text-only branding).
  - `faviconUrl`: relative path under `public/`.
  - `previewDefaults`: preset, appearance, theme and Energy used when saved preview choices are absent or invalid.

  The app initializes the title and favicon, uses the configured UI label throughout the shell and builds route titles with `pageTitle()`. No service, remote config or duplicate branding in `index.html` is needed. The fixed CLI entries retain their explicit preset/appearance defaults; they do not load preview preferences. Workspace/package names are separate build-time configuration.

- Generate your brand palettes using the official Material schematic. For the base Product palette:

  ```sh
  npx ng generate @angular/material:theme-color --primary-color="#3F51B5" --include-high-contrast=true --directory=src/ --force
  ```

  For other presets, use the commands in [presets.md](presets.md). Do not hand-edit generated palettes.

- Keep Material Sass and Tailwind CSS independent. Theme values and component overrides live in the central Sass entry and its partials; use live Material-token aliases in Tailwind. Overlays inherit the root `html` theme.
- Keep M3 responsive breakpoints at 37.5/52.5/75/100rem (600/840/1200/1600px at the default font size), typography roles and stock accessible controls.
- Choose Standard, Expressive or Compact. The optional [Expressive layer](expressive.md) can be disabled or stripped out; [Energy](presets.md#optional-ai-era-energy-layer) is independently removable. Neither requires a custom component library or animation engine.
- Keep self-hosted fonts; extend the small icon subset only as needed using [the icon recipe](recipes.md#material-components-and-icons). Keep Tailwind Preflight unless a real browser test demonstrates a conflict.

Use browsers that meet Angular's [baseline](https://angular.dev/reference/versions), Tailwind's [compatibility requirements](https://tailwindcss.com/docs/compatibility) and CSS `light-dark()` support (Chrome/Edge 123+, Safari 17.5+, Firefox 128+ as combined minimums). These are compatibility floors, not a claim that every minimum browser has been tested.

## Replace the reference feature

The default Projects example in `src/app/features/projects/` uses local signals to demonstrate search, filtering, CRUD, Signal Forms, contextual confirmation, snackbars and progress. It has no project API or persistence.

1. Replace the appropriate root lazy route and remove the Projects feature if you no longer need it. Keep the relevant route in the fixed entry's configuration, or replace it with your own feature routes. Adapt `tests/projects.spec.ts`, the preset tests and root-route tests to the new behavior.
2. Replace the demo's wildcard redirect with a not-found page once your application has more than one navigable page.
3. Put pages, data access, models and UI in cohesive feature folders, with tests beside the code. Material primitives are imported directly. Reuse shared confirmation, interaction states and defaults from [components.md](components.md); add abstractions only for stable, feature-neutral semantics shared by real consumers.
4. Register the centralized Material form defaults only where needed, at a lazy route or a common parent. Prefer stable Angular APIs: signals and computed state, Signal Forms, `httpResource()` for reactive reads and HttpClient for writes. Use `injectAsync()` and `@defer` for genuinely deferred work.
5. For non-sensitive browser preferences, reuse the [storage and theme recipe](recipes.md#manual-theme-preference).

See [AGENTS.md](../AGENTS.md) for the developer conventions. Boundary and style linting enforce the directory rules, public Material APIs, centralized token ownership and no literal inline styles. Arbitrary visual utility values in templates still require code review.

## Choose the application pattern

Visual presets are independent of features. Use [the layout and state compositions](components.md) for a consumer app, workspace, learning experience, dashboard or public application. The hosted demo has a separate [App patterns page](https://angular-material-starter.vercel.app/patterns) with deliberately local samples; its route and code are absent from regular and fixed builds. Delete `demo/patterns/` together with the sample demo route/preview and adapt browser tests when no longer needed.

Add [SSR/SSG, PWA, realtime or streaming AI](capabilities.md) only when the adopted product requires them. The base app installs none of these additional capabilities.

## Connect your backend

Angular calls relative `/api/...` URLs, using the default HttpClient:

```ts
private readonly http = inject(HttpClient);
readonly projects = httpResource<Project[]>(() => '/api/projects');
```

The development proxy in `src/proxy.conf.json` preserves paths and forwards them to localhost:8080 without matching `/api-docs`. In production, serve the SPA and reverse-proxy the same URLs to your backend before the SPA fallback. This supports promoting one build across environments without an API-base-URL interceptor or baked environment URL.

Follow [auth.md](auth.md) to enable and test server-owned sessions, native XSRF, guards and the account UI. Without a real backend, use the explicitly enabled [mock-auth demo](mock-auth.md) for local testing only. The public Vercel demo exposes sample auth endpoints; other API routes return 404. See [deployment recipes](recipes.md#containers-and-production-gateway) for nginx/container guidance.

## Maintain quality

```sh
npm run check
npx playwright install chromium
npm run test:e2e
npm run build -- --stats-json
```

The initial Angular budget is 500 kB warning and 1 MB error. Review both initial JS/CSS and the lazy chunks needed for the first page, plus font requests; deferral is not a reason to ignore first-navigation cost.

Run the browser matrix as needed:

```sh
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e -- --browser=all
```

Linux WebKit is useful engine coverage but does not replace testing real Safari and iOS devices.

### Test-only fixtures

Keep the Material smoke fixture as a design-system canary during palette, token and dependency changes. It exercises forms, notches, dialogs, menu focus, selection, pagination, responsive behavior, dark/high contrast, all Expressive token roles and reduced motion. Serve it with `npm start -- --configuration material-smoke` (Playwright uses port 4201).

When real feature tests provide equivalent coverage, remove `tests/fixtures/material/`, `tests/material.spec.ts`, `tsconfig.material-smoke.json`, the matching build and serve configurations and Playwright web server.

The auth fixture (`auth-smoke`, Playwright port 4202) exercises the server contract and guard independently. Apps without auth can remove its fixture, tests, entry configurations, `tsconfig.auth-smoke.json` and Playwright web server together. Remove mock-demo files and tests only when no longer needed. None of these test-only fixtures are imported by production entries.

### CI and deployment

The Quality workflow runs install, check and Chromium tests on public repositories. Private repositories opt in with `ENABLE_PRIVATE_CI=true`; verify hosting and billing settings before enabling. Earlier GitHub hosted jobs were blocked by an account billing issue ([run](https://github.com/med-builds/angular-material-starter/actions/runs/52951565038)), not a verified green runner. The public Vercel demo runs the same quality checks and a hosted Chromium suite. Check the actual deployment results rather than assuming a workflow is green.

Vercel's `STARTER_SHOWCASE=true` setting enables the hosted browser suite; `STARTER_MOCK_AUTH=true` enables only the sample auth demo. Adopters should not enable the mock in production. `npm run test:e2e:hosted` is a Linux Chromium fallback for environments where browser CDN downloads are unavailable. Use the standard Playwright browser install for local development and working GitHub runners.

Dependabot groups updates and restricts TypeScript to the range supported by Angular. Recheck compatibility, bundle budgets and the actual browser flows whenever updating dependencies.
