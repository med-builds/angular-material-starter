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
- `src/app/core/design-system.ts`: Material dependency injection defaults. Add only
  options that a feature actually needs.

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
