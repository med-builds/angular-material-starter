# Angular Material Starter

A reusable, minimal Angular 22 application using Angular Material (Material 3)
and Tailwind CSS v4. Standalone, zoneless, default OnPush, Vitest. Official
support and built-in features first. Add only what a real feature needs.

[Live starter demo](https://angular-material-starter.vercel.app)

## Run locally

```sh
npm ci
npm start
npm run build
npm test -- --watch=false
npm run format:check
npm run check
```

## Continuous verification

The GitHub Actions quality workflow runs `npm ci` and `npm run check` on
standard hosted Ubuntu runners for public repositories, for pull requests,
main-branch pushes, and manual runs. Private repositories skip the job by
default to avoid runner costs. Set the repository variable
`ENABLE_PRIVATE_CI` to `true` only if you choose to use private runner minutes.
The Vercel project builds `main` automatically; configure a new host only
when the app needs one.

## Start a new application from this starter

For one-click reuse, enable **Template repository** in the repository's GitHub
Settings → General, then choose **Use this template** when creating a new
repository. The template can remain private. Alternatively clone/copy the
source into a new repository. Choose your project name and brand palette,
keep the architecture and design-system boundaries, and replace the Home
sample with the first real feature. Run `npm ci` and `npm run check` before
starting feature work. See [GitHub's template repository guide](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository).

## Architecture

```
src/
├── _theme-colors.scss
├── material-theme.scss
├── styles.css
└── app/
    ├── app.ts
    ├── app.config.ts
    ├── app.routes.ts
    ├── core/
    │   └── design-system.ts
    ├── layout/
    │   └── shell.ts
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
the Material field and button; it does not perform a save or use a backend.

## App-wide configuration

`app.config.ts` wires the framework's built-in providers:

- Angular CLI's browser global error listeners and the default error handler.
- The official HTTP client (default Fetch backend, standard XSRF protection).
  No base URL, authorization interceptor, third-party client, network request
  or API service is created by the starter.
- Router input binding, anchor scrolling, back/forward scroll restoration and
  lazy feature routing. Give each feature route a descriptive title.
- Universal Material outlined, dynamic-subscript form fields.

TypeScript 6 and Angular 22 enable strict typing and strict templates by default.
Keep the CLI's standalone, zoneless, OnPush and compiler defaults rather than
repeating them. Use the existing Prettier and Vitest configuration;
`npm run check` performs formatting verification, tests and a production build.
The generated palette is excluded from formatting and never hand-edited.

## Design system

| Concern              | Single source of truth                                     |
| -------------------- | ---------------------------------------------------------- |
| Runtime and build    | Angular CLI (standalone, zoneless, default OnPush, Vitest) |
| Tokens and controls  | `src/material-theme.scss` and generated palettes           |
| Layout and utilities | `src/styles.css`, mapped to Material system tokens         |
| Material defaults    | `src/app/core/design-system.ts`                            |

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

## Material 3 and Expressive

Angular Material 22.3.6 supports M3, but not a native M3 Expressive component
library. The starter applies Expressive discipline only through tokens and
built-in Material components:

- Use M3 color and container roles for emphasis.
- Use the M3 typography scale and `type-headline-md-emphasized` (weight 500)
  where emphasis is warranted.
- Use the existing M3 corner scale; the explicit Expressive steps are
  `--radius-lg-increased` (20px), `--radius-xl-increased` (32px) and
  `--radius-2xl` (48px) at a 16px root font. Elevated and outlined Material
  cards use an official 20px shape override. No card is instantiated on Home.
- Strong focus indicators use Material's official Sass mixin; motion stays
  Material-native. No spring engine, shape morphing, decorative styling or
  additional component library.
- Use `mat.theme-overrides()` for system tokens and `mat.*-overrides()` for
  component tokens. Limit emphasis to one or two elements per screen.
  Unused Tailwind utilities are generated only when a feature uses them.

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
analytics, custom interceptors, hosting and CI/CD to the app that needs them.
No speculative services or feature modules belong in the common baseline.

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
[Angular error handling](https://angular.dev/best-practices/error-handling),
[Angular route input binding](https://angular.dev/api/router/withComponentInputBinding),
[Angular router scrolling](https://angular.dev/api/router/withInMemoryScrolling),
[Angular routing](https://angular.dev/guide/routing/loading-strategies),
[Angular Tailwind setup](https://angular.dev/guide/tailwind),
[Material theming](https://github.com/angular/components/blob/main/guides/theming.md),
[Material palette schematic](https://github.com/angular/components/blob/main/src/material/schematics/ng-generate/theme-color/README.md),
[Tailwind theme variables](https://tailwindcss.com/docs/theme),
[Tailwind browser compatibility](https://tailwindcss.com/docs/compatibility),
[Material shape scale](https://m3.material.io/styles/shape/overview-principles),
[Angular Material Expressive support discussion](https://github.com/angular/components/issues/31206).
