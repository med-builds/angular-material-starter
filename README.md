# Angular Material Starter

A reusable, minimal Angular 22 application using Angular Material (Material 3)
and Tailwind CSS v4. Standalone, zoneless, default OnPush, Vitest. Official
support and built-in features first. Add only what a real feature needs.

## Run locally

```sh
npm ci
npm start
npm run build
npm test -- --watch=false
```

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

## Design system

| Concern              | Single source of truth                                     |
| -------------------- | ---------------------------------------------------------- |
| Runtime and build    | Angular CLI (standalone, zoneless, default OnPush, Vitest) |
| Tokens and controls  | `src/material-theme.scss` and generated palettes           |
| Layout and utilities | `src/styles.css`, mapped to Material system tokens         |
| Material defaults    | `src/app/core/design-system.ts`                            |

The separate Sass and plain CSS entries never import each other. Tailwind's
built-in color, radius, shadow, text-size and breakpoint scales are cleared.
The only custom tokens and type utilities are the small baseline declared in
`styles.css`; add more when used. Window sizes are 37.5rem, 52.5rem, 75rem
and 100rem (600, 840, 1200 and 1600px at a 16px browser default). Automatic light/dark
and higher contrast use Material's system colors. The fonts are Roboto and
Material Symbols Outlined, as configured by Angular Material's schematic.

Combined browser requirements: Chrome/Edge 123+, Safari 17.5+ and Firefox 128+
(Tailwind v4 requires Firefox 128, even though `light-dark()` alone works earlier).
No Tailwind config file, legacy animations package, alternate component library,
or manual theme manager.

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
[Angular routing](https://angular.dev/guide/routing/loading-strategies),
[Angular Tailwind setup](https://angular.dev/guide/tailwind),
[Material theming](https://github.com/angular/components/blob/main/guides/theming.md),
[Material palette schematic](https://github.com/angular/components/blob/main/src/material/schematics/ng-generate/theme-color/README.md),
[Tailwind theme variables](https://tailwindcss.com/docs/theme),
[Tailwind browser compatibility](https://tailwindcss.com/docs/compatibility).
