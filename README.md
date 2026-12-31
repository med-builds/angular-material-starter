# Angular Material Starter

A deliberately small bootstrap for Angular 22 applications, primarily Spring Boot
backends. Stock Material 3 controls with an optional Material 3 Expressive
foundation preset, Tailwind CSS v4, standalone, zoneless, OnPush by
default, Vitest and strict templates. No UI wrappers or app-specific infrastructure.

[Live starter](https://angular-material-starter.vercel.app/) · [Application presets](docs/presets.md) · [Reusable components](docs/components.md) · [Optional authentication](docs/auth.md) · [Mock backend](docs/mock-auth.md) · [Optional recipes](docs/recipes.md)

## Start

Create a repository using GitHub's **Use this template**. Install Node 24.15 or later in the 24.x line (see [Angular's compatibility table](https://angular.dev/reference/versions)) and run:

```sh
npm ci
npm start                   # http://localhost:4200; /api forwarded to port 8080
npm run check               # formatting, architecture/style lint, Vitest, build
npx playwright install chromium
npm run test:e2e
```

The default starter homepage and public demo have five independent application presets (Essential, Business,
Product, Content, Intelligence), each with its own generated palette and Material token overrides,
and appearance choices (Standard, Expressive, Compact). Compare them on
the same working Projects feature. Adopters can build or serve a selected
entry using Angular CLI configurations; see [presets](docs/presets.md).

The single page in the default build is the removable Projects demo. Replace it with your first feature when adopting the starter. Change the name and generate
your brand's palette using the official schematic:

```sh
npx ng generate @angular/material:theme-color --primary-color="#6846B5" --include-high-contrast=true --directory=src/ --force
```

**Important:** a GitHub template copies files once; later fixes do not flow into
existing applications. Local lint and CI enforce the conventions of each checkout,
not synchronization with upstream. Do not build an internal library or schematic
for one project. Once multiple apps actually share stable tokens or policies,
extract a versioned design-token package and shareable lint configuration (with
Angular/Material peer ranges and consumer tests); upgrade them explicitly via
dependency PRs. Until then, review upstream changes and apply relevant fixes
deliberately. See [GitHub template behavior](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository).

## Core boundaries

| Concern                      | Owner                                                                      |
| ---------------------------- | -------------------------------------------------------------------------- |
| Runtime and build            | Angular CLI, stable Angular 22 and supported TypeScript 6.0                |
| Material tokens and controls | `src/material-theme.scss` (generated palette + optional foundation mixin)  |
| Layout                       | `src/styles.css` → `src/styles/material-tokens.css` (Tailwind v4)          |
| Component defaults           | `src/app/core/design-system/material-defaults.ts`                          |
| Non-sensitive browser state  | Tested [BrowserStorage service](src/app/core/storage/browser-storage.ts)   |
| API                          | Same-origin relative `/api/...`, Angular's default HttpClient              |
| Quality                      | Prettier, angular-eslint, JS Boundaries, Stylelint, Vitest, Playwright, CI |

```
src/app/
├── app.ts / app.config.ts / app.routes.ts
├── core/
│   ├── auth/
│   │   ├── config/
│   │   ├── data-access/
│   │   ├── guards/
│   │   └── models/
│   └── design-system/      # Material form and overlay defaults
├── layout/
│   ├── shell/
│   └── account/            # optional lazy-loaded auth account control
├── shared/ui/
│   ├── confirmation-dialog/
│   └── empty-state/
└── features/
    └── projects/
        ├── projects.routes.ts
        ├── data-access/
        ├── models/
        ├── pages/
        └── ui/
            ├── project-editor/
            └── project-list/
```

Every feature owns its pages, data access, models and presentational UI.
Pages use feature-local code plus core and shared. UI uses its own models/UI
and shared, **not** data access or core services. Features cannot import
another feature, directly or through a re-export or lazy import. Core/shared
cannot depend on features or layout. Root wiring is the entry point. The starter includes two shared compositions that are useful across apps and exercised by the demo: action-specific confirmation and empty states. Use native Material primitives for all other controls; see [the common component guide](docs/components.md).

The rules are checked by `ng lint` using an extension-aware TypeScript resolver
and [JS Boundaries](https://www.jsboundaries.dev/docs/). Unknown app folders are
errors. Share stable, feature-neutral code once a **second** real consumer
needs it; do not invent a wrapper based on hypothetical reuse. If the two
uses have different semantics, keep them separate. Keep empty directories only
as guides and add layers when actually needed.

## Material 3 design system

One design system, two independent stylesheet build entries. Edit a value
at its owner; the Tailwind files only expose those values as utility names.

```text
src/material-theme.scss               # central entry for the Material theme
  _theme-colors.scss                  # generated brand palettes (never hand-edit)
  styles/_material-expressive.scss    # optional shape, type, motion, overrides
src/styles.css                        # Tailwind entry, no system token values
  styles/material-tokens.css          # Material aliases and layout breakpoints
  styles/expressive.css               # optional aliases and semantic utilities
src/app/core/design-system/material-defaults.ts         # centralized Material behavioral defaults
```

Material owns the baseline colors, typography, shape, and elevation tokens.
The optional Sass foundation owns all supplemental shape, emphasized type,
standard/Expressive motion values, reduced-motion behavior and component
overrides. Plain CSS maps those same tokens with live `var()` references.
Tailwind alone owns layout/spacing utilities and responsive breakpoints (which
must be compile-time constants). The scope is the root `html` element, so
components, lazy features and CDK overlays inherit the same values.

- The Material Sass entry and Tailwind CSS entry never import one another.
- Material's generated tonal palettes and `mat.theme()` own colors, shapes,
  elevations and typography; `mat.strong-focus-indicators()` and generated
  high-contrast colors use official mixins.
- System light/dark follows the OS via `color-scheme: light dark`. The selectable
  starter preview provides an optional persistent override; fixed presets stay OS-only.
- Tailwind clears its default color, radius, shadow, typography (font family,
  weight, size, tracking and line height), and breakpoint scales. Production scans only application templates, not documentation or test
  fixtures. Utilities map to `--mat-sys-*`; use M3's 15 typography roles and
  window breakpoints 37.5/52.5/75/100rem (600/840/1200/1600px at 16px).
- No `mat.system-classes()`, hardcoded feature colors, `.mat-mdc-*`,
  `::ng-deep`, wrapper components or decorative CSS. Customize using documented
  `mat.theme-overrides()` and component `mat.*-overrides()` only when needed.
- Angular Material does not implement native M3 Expressive. The starter keeps
  an optional **M3 Expressive foundation preset**: the official 10-step
  shape scale, 15 emphasized type roles, standard/Expressive web spring
  curves, and public token-only adaptations of existing Material controls.
  The root in `src/index.html` opts in via `data-design="expressive"` by
  default; remove the attribute for stock M3, without modifying feature
  templates. No extra component library, JS spring engine, runtime provider
  or separate color palette. See [Expressive foundations](docs/expressive.md)
  for the exact scope, motion policy, opt-out and build-time removal.
- `npm run lint:styles` enforces the no-private-selectors, no-`::ng-deep`,
  and token-only color conventions for CSS/SCSS, including literal colors
  in Sass include arguments. The generated palette is the only exception.
  It also prevents feature-local token definitions and theme/mixin declarations,
  and prevents Tailwind mappings from declaring Material or Expressive token
  values or hardcoding their visual aliases. ESLint rejects inline component styles and literal template styling
  while allowing genuinely dynamic bindings (such as a calculated column width).
  29 positive/negative governance probes run in the gate. Feature stylesheets, when necessary,
  use `styleUrl` so Stylelint can check them. Arbitrary utility values inside
  templates still require code review: do not hardcode design values there.
- Roboto is bundled from the versioned Fontsource package as a global style entry. The production build
  and runtime do not contact Google Fonts. The Projects demo uses a 3.2 KB locally hosted, six-glyph Material Symbols subset;
  no full icon package or registry initializer. Intelligence and Product Energy typography is also self-hosted
  and only requested when used (see recipes).
- Keep Tailwind Preflight unless an actual browser shows a conflict; the browser
  suite protects the outlined field, colors, responsive layout and token resets.
  A separate test-only entry exercises stock menus and dialogs with keyboard
  navigation in light/dark and high contrast. It does not ship in production.

Combined minimum requirements: Chrome/Edge 123+, Safari 17.5+, Firefox 128+
([Angular 22 Baseline](https://angular.dev/reference/versions),
[Tailwind v4 browser support](https://tailwindcss.com/docs/compatibility),
and Material’s light-dark() CSS tokens). No separate dark CSS bundle or legacy
animations package. These are compatibility floors, not claims that every
minimum-version browser was tested.

Form-field defaults (outlined, dynamic hints), responsive dialog options and informational snackbar options are centralized in core.
Register it in a lazy feature route that contains forms, as the test fixture
demonstrates. The single Projects demo registers the defaults only at its lazy route.
For apps requiring defaults everywhere, register the same provider at a common
route or application level. No speculative dialog, tooltip or paginator presets
are installed.

## Angular 22 application patterns

Prefer stable native APIs, not teaching implementations of framework features:

- `@Service()` and `inject()` for services. `DOCUMENT` from Angular core.
- Use readonly signals, `computed()` and `linkedSignal()` for state.
- Use native `form`, `FormField`, `FormRoot`, required/pattern validation
  and built-in submission/focus. The test-only verification app includes a local
  form sample; production Home stays minimal.
- Use `httpResource()` for reactive HTTP reads, `resource()` for other
  cancellable reads, and default `HttpClient` for explicit writes.
- Use native route loading, page titles, router input binding and scroll
  restoration. Shell includes a skip link and accessible route focus.
- Use `input()`, `output()`, `model()` and signal queries when needed.
  Use `injectAsync()` or `@defer` only for genuinely deferred work.
  The unit suite proves lazy injection and singleton reuse.
- No developer-preview or experimental API in core. Use Angular Aria only
  when Material/CDK and native HTML do not cover a real accessibility need.

The tested [BrowserStorage service](src/app/core/storage/browser-storage.ts) provides
`get`, `set`, `remove` and `changes(key, area)` for local/session non-sensitive
string state. It is used by preview preferences only; fixed presets do not instantiate it. It never crashes when storage is
restricted, has no global clear or cache, and observes native changes from
other documents (not the writer). Its consumers own validation/serialization;
subscribe using `takeUntilDestroyed()`. Don't store secrets or tokens.

## Spring Boot integration

Angular calls relative paths only, for example:

```ts
private readonly http = inject(HttpClient);
readonly projects = httpResource<Project[]>(() => '/api/projects');
// Use this.http.post('/api/projects', value) for an explicit write.
```

`src/proxy.conf.json` forwards `/api/**` to `http://localhost:8080` via Angular's
dev server. It keeps the path intact and does not match `/api-docs`.
In production configure the web server/gateway to proxy those same relative
paths to Spring Boot, before handling the SPA fallback. No API URL interceptor,
environment-specific baked URL, or duplicated HTTP provider. This allows the
same production bundle to be promoted between environments. XSRF defaults are
available; integrate and test the server-side token contract per application.

The public Vercel demo opts into the [MSW mock authentication backend](docs/mock-auth.md), not a real Spring Boot deployment. Only the demo auth endpoints are available; all other API paths return 404 before the SPA fallback. Replace the mock with a real same-origin backend before shipping any authenticated application.

## Optional session authentication

Provider-independent `core/auth/` implements the Spring Security-compatible
session contract without tokens in the browser. Enable it only with a real
backend by registering `provideSessionAuth({ loadAccount: ... })` as shown
in [the authentication guide](docs/auth.md). The optional account UI loads
on demand; protected routes can use the functional `requireSession` guard.
The normal starter build does not request session data or import the auth implementation. The explicitly enabled [mock-auth demo](docs/mock-auth.md) uses sample credentials only and demonstrates sign-in, registration, verification, recovery, password reset and guarded account pages; no real user accounts. Authentication is independent of the Expressive theme.

## Projects demo (removable)

The app includes a working, lazy-loaded reference feature at `/`
([live demo](https://angular-material-starter.vercel.app/)). It supplies
three clearly labeled local examples, searchable and filterable by status, with
create/edit/delete, validation, confirmation dialogs, completion progress and an empty state.
Changes persist during the running app session but reset on reload;
the Projects feature itself has no backend, storage service or external API. The optional mock auth is a separate demo adapter.

```
features/projects/
├── projects.routes.ts        # lazy page + centralized form-field defaults
├── models/project.ts         # types and status labels
├── data-access/projects-store.ts # @Service, signals, immutable updates
├── ui/project-editor/project-editor.ts      # lazily imported Material dialog + Signal Forms
├── ui/project-list/project-list.ts        # input/output-only presentation
└── pages/projects-page.ts    # computed filtering and coordination
```

All styling uses Material tokens through existing Tailwind utilities. The page
imports Material primitives directly; no wrapped controls, local theme or new
dependency. The overview uses tonal containment, emphasized type and a medium
primary action with shape feedback in Expressive mode. Dialogs preserve keyboard focus. The shared confirmation names the target, uses the central Material error color variant for destructive actions, describes the consequence and focuses Cancel first. Successful mutations use native snackbars. Dialog and snackbar services are resolved via Angular 22 `injectAsync()` only when needed.

Replace the root lazy feature in `app.routes.ts`, remove the entire
`features/projects/` directory and adapt `tests/projects.spec.ts` and the
root-route tests when adopting the starter. The wildcard redirects old paths
to the single page; replace it with a not-found view when your app has
multiple navigable pages. All API paths outside the explicitly enabled mock-auth endpoints still return 404 on the demo deployment.

## Internal design-system fixture

The component fixture is only served for development and browser tests via
`ng serve --configuration material-smoke` (the Playwright config runs it on
port 4201). It demonstrates common native controls (forms, selection, native date input, menus, tabs, table and pagination), Signal Forms, theme presets and accessibility independently; none of its files ship in the production app.
The Vercel demo retains the existing `STARTER_SHOWCASE=true` setting solely
to run hosted browser checks, not to publish any separate showcase.

**Adopter lifecycle:** keep the fixture and its tests as a design-system
canary while changing palette, theme tokens or Material/Tailwind versions.
Once feature-level browser tests exercise the same form, menu, dialog,
focus, contrast, token and responsive behavior, you may remove
`tests/fixtures/material/`, `tests/material.spec.ts`,
`tsconfig.material-smoke.json`, the `material-smoke`
build and serve configurations and the second Playwright web server.
Remove the separate browser-fixture lint and formatting paths as well.
Remove the optional recipe source/tests (and their test/lint include globs)
only if your project will not use them. The regular app never imports any
of these files.

The independent authentication fixture is test-only on port 4202, exercising the optional session API and guard using HTTP test responses. It is not a real login provider. Keep or remove its test-only files, `auth-smoke` build and serve entries, third Playwright web server, auth fixture lint path and `tsconfig.auth-smoke.json` together if your application will not use authentication. See [authentication](docs/auth.md).

## Quality gates and verification

The GitHub Actions workflow is configured to run `npm ci`, `npm run check` and the
Chromium suite for public repositories (standard hosted runners). Private
repositories opt in with `ENABLE_PRIVATE_CI=true` to avoid unapproved costs.
Dependabot groups updates and excludes TypeScript outside Angular's supported
range. GitHub's check-run annotation confirmed that the account is locked
due to a billing issue, preventing runner assignment. See
[run 52951565038](https://github.com/med-builds/angular-material-starter/actions/runs/52951565038).
No paid runner or billing change is enabled; the Actions gate must be verified
again once the account is unlocked.

The existing free Vercel demo requires `npm run check` (format, boundary and
stylesheet lint, lint probes, unit tests, build) followed by the Chromium
suite before publishing the single page. `npm run test:e2e:hosted`
runs the same suite using a pinned Linux headless Chromium dev-only binary,
avoiding browser CDN downloads and system package installation on the
hosted build. Standard local and GitHub Actions use Playwright's bundled
browser; the alternate executable is limited to the hosted fallback.
Copied apps can omit the fallback and use their working Actions runner.

To check all three browser engines locally without changing the normal CI
budget, use Playwright's official browser switch:

```sh
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e -- --browser=all
```

WebKit on Linux is useful Safari-engine coverage, not a substitute for real
Safari/iOS testing. Use physical devices for platform-specific input, layout,
and accessibility checks before shipping features.

Production bundle stats: `npm run build -- --stats-json`. Angular's initial budget is
500 kB warning / 1 MB error; report both the initial bundle and lazy chunks
used by the first page (do not hide startup costs by moving code to chunks).

Bundle profile before the Projects demo (Dec 31, 2026, Angular 22.3.4 / Material 22.3.6):
the initial JS/CSS was 252.72 kB raw (66.82 kB estimated compressed),
down from 253.12 kB before centralizing the motion values and locking out
independent typography scales. Compared to the 250.15 kB build before the
complete Expressive foundations, the total increase is 2,570 bytes of CSS;
JavaScript and the 46,612-byte Latin Roboto WOFF2 are unchanged.
That earlier minimal startup measurement did not include the current single-page Projects feature.
The fixture and preview preferences are absent from the fixed-preset bundle.
The single-page build with authentication disabled has 299.65 kB initial
JS/CSS (79.02 kB estimated compressed); including the root feature and its
shared chunks, first-page JS/CSS is about 541.69 kB (128.80 kB estimated
compressed), compared with 581.84 kB before deferring overlay services.
The Latin Roboto font is unchanged (46.61 kB); editor, confirmation and snackbar
code load on demand. The optional auth implementation and test-only fixtures
are absent from the disabled production bundle.

Earlier baseline release verification: fresh cached `npm ci --offline`, formatting,
lint (including positive and forbidden cross-feature/core/UI import probes),
12 Vitest tests (including optional recipe tests), stylesheet and template
governance probes, 16 Chromium tests, and a production build passed. The
browser fixture verifies light/dark × normal/high contrast, outlined label
notches, dialog focus trapping/return, keyboard menus, Signal Forms and M3
breakpoints, all 10 shape and 15 emphasized typography styles, six motion
curves in both presets, reduced motion, overlay inheritance and preset independence. The dev proxy was verified against a disposable loopback HTTP
server for exact/nested paths, body/query preservation and error status
propagation. This is not an end-to-end Spring Boot or container verification;
Docker/nginx remain deployment-specific recipes.

Additional adoption verification (Dec 31, 2026): a fresh default-branch
checkout passed a lockfile install and the full static/unit/build gate.
The same 16 browser cases passed on Chromium, Firefox 162.0.1 and Linux
WebKit 27.2 (48 passing cases overall). A disposable copy was rebranded
using the Material palette schematic, then the optional Expressive styles
and root attribute were removed; the check/build still passed and the
production CSS contained no Expressive or motion preset custom properties.
No production feature code needed to change. After centralizing token ownership
and strengthening typography lockout, all 48 browser cases and 27 styling
governance probes passed again.

## Official documentation

[Angular 22](https://angular.dev/events/v22) · [Compatibility](https://angular.dev/reference/versions) ·
[Services](https://angular.dev/guide/di/creating-and-using-services) · [Lazy DI](https://angular.dev/guide/di/lazy-loading-services) ·
[Signal Forms](https://angular.dev/guide/forms/signals/overview) · [HTTP resources](https://angular.dev/guide/http/http-resource) ·
[Dev proxy](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server) · [Angular accessibility](https://angular.dev/best-practices/a11y) ·
[angular-eslint](https://github.com/angular-eslint/angular-eslint) · [Boundaries](https://www.jsboundaries.dev/docs/guides/typescript-support/) ·
[Material theming](https://github.com/angular/components/blob/main/guides/theming.md) ·
[Material Expressive support discussion](https://github.com/angular/components/issues/31206) ·
[Tailwind theme](https://tailwindcss.com/docs/theme) · [Fontsource Angular](https://fontsource.org/docs/guides/angular) ·
[Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) · [Playwright](https://playwright.dev/docs/test-webserver).
