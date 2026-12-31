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

- `src/material-theme.scss`: Material's theme, generated system tokens, accessible
  color schemes, and component overrides. Roboto Flex and Material Symbols Rounded
  are loaded in `src/index.html`.
- `src/_theme-colors.scss`: generated palettes and high-contrast overrides. Regenerate
  rather than editing the file by hand.
- `src/styles.css`: Tailwind layout utilities and token aliases; no Sass imports.
  Compact is the default; use `medium:` (37.5rem), `expanded:` (52.5rem),
  `large:` (75rem) and `xlarge:` (100rem). These correspond to 600/840/1200/1600px at a 16px browser default font size.
- `src/app/core/design-system.ts`: Shared, typed Material default options. `provideDesignSystem()` registers
  the universal form-field policy at the root; other features opt into their own native providers on demand.

Use Material's standalone components directly. Use `type-*` for typography
(including responsive variants such as `medium:type-headline-lg`) and Tailwind for responsive flex/grid and spacing, for example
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
appearance selector using a native HTML select (no popover dependency). All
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
forms feature opts into Material’s native date adapter. Root form-field defaults
are inherited; each lazy feature installs only its other required providers.
`core/snackbar-defaults.ts` reuses the snackbar providers across three features.
Material retains its own focus management, including the strong focus indicator
Sass mixin. No additional UI library or custom control wrappers are required.

## Browser and design-system guardrails

- The Material Sass entry and Tailwind CSS entry are separate. The theme
  defines `--mat-sys-*`; custom Tailwind `@utility type-*` classes consume its
  font and tracking tokens, and unused utilities are omitted by Tailwind.
- Material's global `mat.system-classes()` mixin is intentionally not emitted.
  The 15 typography roles have responsive utility variants; no legacy
  Tailwind color, radius, shadow, font-size or breakpoint scales are enabled.
- The combined documented baseline for the selected stack is Chrome/Edge 123+,
  Safari 17.5+ and Firefox 128+ (Tailwind v4's Firefox requirement is stricter
  than `light-dark()` alone). The native appearance selection supports this
  baseline without requiring the newer Popover API. OS light/dark and contrast
  preferences remain automatic in System mode.
- Use Material components directly and official Sass override mixins.
  Import standalone primitives, not Material NgModule barrels. Keep focus
  indicators; avoid private Material selectors, `::ng-deep`, and important
  utility overrides.
- Use Tailwind utilities for feature layout rather than component CSS files.
  Extract a shared non-Material component only after three concrete uses; no
  speculative UI library, Storybook or accessibility dependency.
- M3 Expressive is a visual guideline, not a second framework. Limit each
  view to one or two focal moments, use tonal surfaces and pill actions, and
  avoid heavy borders, shadows and visual noise. Use native CSS motion or
  Angular's `animate.enter` and `animate.leave` only when useful; no legacy
  Angular animations package.

Official references: [Angular version compatibility](https://angular.dev/reference/versions),
[Tailwind compatibility](https://tailwindcss.com/docs/compatibility),
[Tailwind custom utilities](https://tailwindcss.com/docs/functions-and-directives#utility-directive),
[Material theming guide](https://github.com/angular/components/blob/main/guides/theming.md),
[Material palette schematic](https://github.com/angular/components/blob/main/src/material/schematics/ng-generate/theme-color/README.md),
[Material 3 Expressive tracking issue](https://github.com/angular/components/issues/31206).
