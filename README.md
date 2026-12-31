# Angular Material Starter

A single Angular 22 browser application using standalone components, default
OnPush change detection and zoneless execution, Angular Material 3 and Tailwind CSS v4.
Material 3 Expressive is a visual design guideline, not a separate component library.

## Run locally

```sh
npm ci
npm start
npm run build
npm test -- --watch=false
```

## Design system

- `src/material-theme.scss`: Material's theme, system typography classes, accessible
  color schemes, and component overrides. Roboto Flex and Material Symbols Rounded
  are loaded in `src/index.html`.
- `src/_theme-colors.scss`: generated palettes and high-contrast overrides. Regenerate
  rather than editing the file by hand.
- `src/styles.css`: Tailwind layout utilities and token aliases; no Sass imports.
  Compact is the default; use `medium:` (600px), `expanded:` (840px), `large:`
  (1200px) and `xlarge:` (1600px).
- `src/app/core/design-system.ts`: Shared, typed Material default options. Lazy features opt into the native
  provider tokens they use; the shell does not import unrelated UI libraries.

Use Material's standalone components directly. Use `mat-font-*` for typography
and Tailwind for responsive flex/grid and spacing, for example
`rounded-lg bg-surface-container p-4 shadow-1`. Do not add legacy Tailwind color,
radius, text-size or shadow scales. Prefer public Material overrides instead of
private selectors or component wrappers.

Regenerate the brand palettes using the official schematic (the trailing slash
keeps the generated file inside `src/`):

```sh
npx ng generate @angular/material:theme-color --primary-color="#3F51B5" --tertiary-color="#00897B" --include-high-contrast=true --directory=src/ --force
```

References: [Angular CLI and Tailwind](https://angular.dev/guide/tailwind),
[Angular Material theming](https://material.angular.dev/guide/theming),
[Material system variables](https://material.angular.dev/guide/system-variables),
[Tailwind theme variables](https://tailwindcss.com/docs/theme),
[Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive).

## Interactive starter

The application shell has desktop navigation and a Material mobile drawer,
route titles and keyboard focus restoration, plus a persisted system/light/dark
appearance selector using a native HTML popover with Material buttons. All
showcase pages are lazy-loaded routes.

- **Overview** — responsive cards and a primary action.
- **Foundations** — live Material color, typography, shape, elevation and all five breakpoints.
- **Actions** — button variants, FABs, icon actions, badges, menus and selection.
- **Forms** — outlined fields, validation, autocomplete, chips, dates, times, selection and sliders.
- **Layout & navigation** — cards, tabs, expansion, stepper, grid and dividers.
- **Data display** — sortable/filterable paginated table, selection list and expandable tree.
- **Feedback & overlays** — dialog, bottom sheet, snackbar, tooltip and progress.

The showcase uses local example state only; no backend or authentication is
configured. Keep the shell and design-system files, then replace the example
routes and features with your application.

Shared, typed settings configure outlined/dynamic form fields, notification
duration, dialog maximum width, paginator defaults, and tooltip delay. The
forms feature opts into Material’s native date adapter. Each feature installs
only its required providers; `core/snackbar-defaults.ts` reuses the snackbar
providers across three features. Material retains its own focus management; strong focus
indicators are enabled using its public Sass mixin. No additional UI library
or custom control wrappers are required.
