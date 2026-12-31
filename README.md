# Angular Material Starter

A reusable, minimal Angular 22 application using Angular Material (Material 3)
and Tailwind CSS v4. Standalone, zoneless, default OnPush, Vitest. Official
support and built-in features first. Add only what a real feature needs.

[Live starter demo](https://angular-material-starter.vercel.app)

## Run locally

Use Node 24 (the `.nvmrc` and package engine agree with CI and Vercel).

```sh
npm ci
npm start
npm run build
npm test -- --watch=false
npm run format:check
npm run check
npx playwright install chromium
npm run test:e2e
```

## Continuous verification

The GitHub Actions quality workflow runs `npm ci` and `npm run check` on
standard hosted Ubuntu runners for public repositories, for pull requests,
main-branch pushes, and manual runs. The job also installs Chromium and runs
the Playwright smoke suite. Private repositories skip the job by
default to avoid runner costs. Set the repository variable
`ENABLE_PRIVATE_CI` to `true` only if you choose to use private runner minutes.
The Vercel project builds `main` automatically; configure a new host only
when the app needs one. Dependabot opens grouped dependency-update PRs; it
never merges them automatically. TypeScript upgrades stay inside the
[Angular 22 compatibility range](https://angular.dev/reference/versions).

## Start a new application from this starter

This is a public GitHub template. Choose **Use this template** to create a
new public or private repository. Alternatively clone/copy the source into
a new repository. Choose your project name and brand palette,
keep the architecture and design-system boundaries, and replace the Home
sample with the first real feature. Run `npm ci` and `npm run check` before
starting feature work. See [GitHub's template repository guide](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository).

## Architecture

```
src/
├── _theme-colors.scss
├── material-theme.scss
├── styles.css
├── styles/
│   ├── material-tokens.css
│   ├── _material-expressive.scss
│   └── expressive.css
└── app/
    ├── app.ts
    ├── app.config.ts
    ├── app.routes.ts
    ├── core/
    │   ├── browser-storage.ts
    │   ├── design-system.ts
    │   └── theme-preference.ts
    ├── layout/
    │   ├── shell.ts
    │   └── not-found.ts
    ├── shared/
    │   └── ui/
    └── features/
        └── home/
            ├── data-access/
            ├── models/
            ├── ui/
            ├── pages/
            │   └── home-page.ts
            └── home.routes.ts
```

Each feature follows this structure; empty directories have a `.gitkeep`.
Pages use their feature's UI, data-access and models. Presentational UI uses
models and shared UI; it does not inject data services. Features never import
from other features. Core and shared never import from features. Routes and
pages load through the Angular router's built-in lazy loading. Home demonstrates
a working Signal Forms field with required and non-blank Material validation
and a trimmed local validation result; it does not persist project data or use
a backend.

## App-wide configuration

`app.config.ts` wires the framework's built-in providers:

- Angular CLI's browser global error listeners and the default error handler.
- Router input binding, anchor scrolling, back/forward scroll restoration and
  lazy feature routing. Give each feature route a descriptive title. The last
  wildcard route displays a lazy not-found page. The shell has a keyboard
  skip link and focuses main content after the first routed page change.
- Universal Material outlined, dynamic-subscript form fields.

Angular already provides `HttpClient` with Fetch and standard XSRF protection.
No empty `provideHttpClient()` call, base URL, interceptor, API service or
network request is needed. Add the provider with actual features only when a
product needs custom HTTP behavior.

TypeScript 6 and Angular 22 enable strict typing and strict templates by default.
Keep the CLI's standalone, zoneless, OnPush and compiler defaults rather than
repeating them. Use the existing Prettier and Vitest configuration;
`npm run check` performs formatting verification, tests and a production build.
The generated palette is excluded from formatting and never hand-edited.

## Angular 22 native patterns

The starter follows stable, public Angular 22 APIs instead of rebuilding them.

| Applied in the starter     | Native API                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Component runtime          | Implicit standalone, zoneless and OnPush                                                                             |
| Root service and injection | `@Service()`, `inject()`, `DOCUMENT`                                                                                 |
| State                      | `signal`, readonly state and `linkedSignal` for a validation result that resets on edit                              |
| Forms                      | `form`, `FormField`, `FormRoot`, built-in validation, submission state and invalid-field focus                       |
| Routing                    | Lazy routes, route titles, `currentNavigation()`, component input binding and built-in scroll restoration            |
| HTTP                       | Default `HttpClient`; regression tests prove `httpResource` cancels stale reads and mutations retain XSRF protection |
| Templates and tests        | `@if`, `@for`, Vitest, `TestBed.tick()`, and Material/CDK harnesses                                                  |

Use `computed` for derived state; `linkedSignal` for writable state that must
reset with its source. Prefer `httpResource` for real HTTP reads and `resource`
for other cancellable asynchronous reads. Use explicit `HttpClient` mutations.
Prefer actual feature-local signals, `input()`, `output()`, `model()` and
signal queries when those features need them. Use `@switch` with
`@default never;` for exhaustive union handling when appropriate.

For a large or rarely used dependency, consider stable `injectAsync()` or
`@defer` only when measured loading or feature requirements justify it.
The unit suite exercises `injectAsync()` with an auto-provided service,
confirming on-demand resolution and singleton reuse. For a future report-export
feature, the idiomatic pattern is:

```ts
// Inside a component, for a real, separately defined @Service() ReportExporter.
private readonly getExporter = injectAsync(() =>
  import('./data-access/report-exporter').then((m) => m.ReportExporter),
);

async exportReport() {
  const exporter = await this.getExporter();
  await exporter.exportReport();
}
```

This is a future-feature example, not an extra service in the starter.
Keep small services needed on initial render eagerly injected; delaying the
theme preference would add latency and a possible color-scheme flash.
Angular Aria is stable in v22; use native elements or Material/CDK first,
then Angular Aria for custom widgets when needed. Do not pre-install it.
Experimental platform navigation and developer-preview error boundaries
are deliberately excluded from the reusable baseline.

See the [Angular 22 release guide](https://angular.dev/events/v22) and
[official Angular agent skills](https://angular.dev/ai/agent-skills) for future
projects. No artificial data sources or showcase components are required.

## Design system

| Concern                    | Single source of truth                                         |
| -------------------------- | -------------------------------------------------------------- |
| Runtime and build          | Angular CLI (standalone, zoneless, default OnPush, Vitest)     |
| Tokens and controls        | `src/material-theme.scss` and generated palettes               |
| Layout and utilities       | `src/styles/material-tokens.css`, imported by `src/styles.css` |
| Optional Expressive tokens | `src/styles/_material-expressive.scss` and `expressive.css`    |
| Material defaults          | `src/app/core/design-system.ts`                                |

The separate Sass and plain CSS entries never import each other. Tailwind's
built-in color, radius, shadow, text-size and breakpoint scales are cleared.
The source declares the reusable M3 color, corner and elevation scales and all
15 Material typography roles, plus the approved Expressive steps. Tailwind
emits utilities only when used; feature code must reuse these tokens. Window sizes are 37.5rem, 52.5rem, 75rem
and 100rem (600, 840, 1200 and 1600px at a 16px browser default). Automatic light/dark
and higher contrast use Material's system colors. The fonts are Roboto and
Material Symbols Outlined, as configured by Angular Material's schematic.

Combined browser requirements: Chrome/Edge 123+, Safari 17.5+ and Firefox 128+
(Tailwind v4 requires Firefox 128, even though `light-dark()` alone works earlier).
No Tailwind config file, legacy animations package, alternate component library,
or manual theme manager.

## Browser storage

`core/browser-storage.ts` is the only production-code access to Web Storage.
It is an auto-provided Angular `@Service()` using `DOCUMENT` for browser
context. Features inject it directly; theme preferences already use it.

```ts
private readonly storage = inject(BrowserStorage);

// Retained across sessions:
this.storage.set('display-density', 'compact');
const density = this.storage.get('display-density');

// Isolated to the current browser tab/session:
this.storage.set('draft-step', '2', 'session');
this.storage.remove('draft-step', 'session');
```

Reads return a string or `null`; writes and removals return whether they
succeeded. `changes(key, area)` observes native storage events from other
documents (not the document making the write), including removal and clearing.
Use Angular's `takeUntilDestroyed()` to scope a subscription to its consumer.
It does not maintain a second cache or broadcast messages. Browser privacy
restrictions, unavailable storage on the server, and quota errors do not crash
the app. A failed write never claims persistence.
Use feature-owned serialization and validation for structured values; do not
store secrets, authentication tokens or sensitive personal data. There is no
global clear, storage cache, or state-management framework.

## Color scheme

System is the default. The optional shell setting offers System, Light and Dark,
persisting the preference when local storage is available and synchronizing
it across open tabs through native storage events. All three use the
same Material tokens, including high contrast. `data-theme` controls the color
scheme independently of `data-design` (Expressive). For a system-only app,
remove the shell selector and its `ThemePreference` injection; CSS follows
the operating system automatically. No separate dark palette or theme bundle.

## Optional Material 3 Expressive

Angular Material 22.3.6 supports M3, but not a native M3 Expressive component
library. The starter adds a small opt-in token layer over stock Material.
The default is Expressive; choose the design in `src/index.html`:

```html
<html lang="en" data-design="expressive"></html>
```

Remove the data attribute to use standard M3 instead. This is a CSS-only
choice, not a new Angular service, component wrapper, or runtime dependency.

- `material-theme.scss`: base palette, type, density, focus and high contrast.
  It includes the optional Sass mixin only inside the Expressive root selector.
- `styles/_material-expressive.scss`: app-owned shape and emphasis values and
  official Material card overrides. Change each Expressive value here once.
- `styles/material-tokens.css`: base M3 aliases, responsive limits, and type roles.
- `styles/expressive.css`: Tailwind aliases for the optional tokens. They fall
  back to ordinary M3 corners and weight when Expressive is off, so feature
  templates work unchanged in either design.

The extension provides larger corner steps (20, 32 and 48px at a 16px root
font), an emphasized medium headline (500 weight), and 20px elevated/outlined
card corners. Standard M3 colors, layout, typography scale, focus, contrast and
motion are unchanged. Use container colors and one or two emphasized elements
per screen; no decorative styling, spring engine, or custom component library.

Use `mat.theme-overrides()` for system tokens and `mat.*-overrides()` for
component tokens. To remove the Expressive implementation entirely, remove
its Sass import and scoped mixin; the CSS aliases retain their M3 fallbacks.
Tailwind emits only the utilities referenced by features.

## Ready-to-use Material defaults

All shared option values live in `core/design-system.ts`. The root installs
only form-field defaults; other presets use type-only imports to stay out of
the startup bundle. Register the relevant public Material provider in the
feature that actually uses it:

| Feature       | Preset / built-in provider   | Policy                                                  |
| ------------- | ---------------------------- | ------------------------------------------------------- |
| Forms         | root form-field provider     | Outlined fields, dynamic hints                          |
| Dialogs       | `dialogDefaults`             | Max 560px, mobile-safe width, stock focus and dismissal |
| Notifications | `snackbarDefaults`           | 5 seconds for informational messages                    |
| Tooltips      | `tooltipDefaults`            | 300ms show, immediate hide, 1500ms touch hide           |
| Pagination    | `paginatorDefaults`          | 10 per page, 10/25/50 sizes, first/last controls        |
| Date and time | `provideNativeDateAdapter()` | Native date adapter; choose app locale when needed      |

For a lazy dialog feature, configure the service and preserve Material's
built-in options with the public config class:

```ts
import { MAT_DIALOG_DEFAULT_OPTIONS, MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { dialogDefaults } from '../../../core/design-system';

// Add to the lazy feature route or component providers:
const providers = [
  MatDialog,
  {
    provide: MAT_DIALOG_DEFAULT_OPTIONS,
    useValue: { ...new MatDialogConfig(), ...dialogDefaults },
  },
];
```

For other lazy features, follow the same native-provider approach:

- `MAT_SNACK_BAR_DEFAULT_OPTIONS`: provide `MatSnackBar` in the same scope and
  merge a new `MatSnackBarConfig` with the informational preset. For a snackbar
  with an action or important information, pass `duration: 0` so it remains
  available until dismissed.
- `MAT_TOOLTIP_DEFAULT_OPTIONS`: use the complete tooltip preset.
- `MAT_PAGINATOR_DEFAULT_OPTIONS`: use the paginator preset.
- Dates/times: import and call `provideNativeDateAdapter()` from
  `@angular/material/core` where needed. Do not introduce a date library
  unless the app requires it.

Leave authentication, API endpoints, application state, translations, SSR/PWA,
analytics, custom interceptors, hosting and app-specific release pipelines
to the app that needs them. The generic quality workflow is reusable; copied
repositories are not automatically connected to the demo deployment.
No speculative services or feature modules belong in the common baseline.

## Feature and deployment conventions

- Prefer native Signal Forms for new forms, reusing Material errors. Use
  `httpResource` for reactive reads and `HttpClient` for explicit mutations.
  Keep API contracts and state in the feature's data-access and models folders.
- Use relative API paths when the frontend and backend share an origin.
  For an app with different build-time endpoints, use Angular CLI's
  `ng generate environments` and built-in file replacements. Client environment
  values are public; keep secrets on the server. No placeholder environment,
  generic API wrapper or auth interceptor is needed in this starter.
- The static Vercel deployment rewrites direct client routes to the SPA
  entry point (its not-found screen is client-side, not an HTTP 404). Configure
  equivalent SPA fallback on another host. The small baseline policy in
  `vercel.json` prevents cross-origin framing, plugin embeds and foreign
  base URLs, and sets safe content-type/referrer headers. It is **not a complete
  script/style CSP**; configure and test a full CSP for each app's APIs, fonts,
  sign-in flow, hosting and Angular-generated styles. Do not put secrets in
  frontend configuration.
- Use built-in Vitest tests with Material harnesses for component behavior;
  the dev-only Playwright suite verifies keyboard navigation, deep links,
  theme persistence, system colors, validation and layout/token guardrails
  in Chromium. Keep the test suite small and add regression coverage for
  real features rather than a generic test framework.

## Recreate the baseline with official schematics

```sh
ng new angular-material-starter --style=tailwind
cd angular-material-starter
ng add @angular/material
ng generate @angular/material:theme-color --primary-color="#3F51B5" --include-high-contrast=true --directory=src/
```

The palette is generated rather than hand-edited. The trailing directory slash
ensures the schematic writes in `src/`. To regenerate the palette use the final
command with `--force`.

## Governance

- Import standalone Material primitives directly; no thin wrappers or Material
  module barrels. Customize via official `mat.*-overrides()` only as needed.
- Features use Tailwind layout and existing Material tokens with no hardcoded
  visual colors, private Material selectors, `::ng-deep`, or decorative styling.
- Do not add unused providers, services, animation engines or dependencies.
  Extract an identical shared pattern after three concrete uses.
- Keep Tailwind Preflight unless a real browser shows an outlined-field notch
  problem. Verify dark/high-contrast colors, responsive layout at 600px,
  and the absence of default Tailwind utilities such as `bg-gray-200` and `text-3xl`.

Official references: [Angular style guide](https://angular.dev/style-guide),
[Angular HTTP setup](https://angular.dev/guide/http/setup),
[Angular services](https://angular.dev/guide/di/creating-and-using-services),
[Dependent signal state](https://angular.dev/guide/signals/linked-signal),
[Angular resources](https://angular.dev/guide/signals/resource),
[Lazy service injection](https://angular.dev/guide/di/lazy-loading-services),
[Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API),
[Native storage event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event),
[Angular subscription cleanup](https://angular.dev/api/core/rxjs-interop/takeUntilDestroyed),
[Angular error handling](https://angular.dev/best-practices/error-handling),
[Angular route input binding](https://angular.dev/api/router/withComponentInputBinding),
[Angular router scrolling](https://angular.dev/api/router/withInMemoryScrolling),
[Angular routing](https://angular.dev/guide/routing/loading-strategies),
[Angular Tailwind setup](https://angular.dev/guide/tailwind),
[Angular accessibility](https://angular.dev/best-practices/a11y),
[Angular Signal Forms](https://angular.dev/guide/forms/signals/overview),
[Angular HTTP resources](https://angular.dev/guide/http/http-resource),
[Angular build environments](https://angular.dev/tools/cli/environments),
[Angular security](https://angular.dev/best-practices/security),
[Material testing harnesses](https://angular.dev/guide/testing/using-component-harnesses),
[Playwright test web server](https://playwright.dev/docs/test-webserver),
[Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json),
[Material theming](https://github.com/angular/components/blob/main/guides/theming.md),
[Material palette schematic](https://github.com/angular/components/blob/main/src/material/schematics/ng-generate/theme-color/README.md),
[Tailwind theme variables](https://tailwindcss.com/docs/theme),
[Tailwind browser compatibility](https://tailwindcss.com/docs/compatibility),
[Material shape scale](https://m3.material.io/styles/shape/overview-principles),
[Angular Material Expressive support discussion](https://github.com/angular/components/issues/31206).
