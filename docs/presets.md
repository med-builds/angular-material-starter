# Application presets

One application foundation, three entry points. No preset-specific components
outside the layout and the optional reference feature.

| Application | Entry                           | Included                                                                                                      | Default appearance |
| ----------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------ |
| Essential   | `src/presets/essential/main.ts` | Minimal shell, router and empty Home; no Projects or authentication implementation                            | Standard           |
| Business    | `src/presets/business/main.ts`  | Desktop sidebar, responsive project table/list, filters, forms, confirmation and same-origin session auth     | Compact            |
| Product     | `src/presets/product/main.ts`   | Responsive consumer shell, tonal project overview/card list, forms, confirmation and same-origin session auth | Expressive         |

The Projects feature is a removable local example, not a production data source.
The two workspace entries enable the existing real BFF auth contract. Connect
a real Spring Boot backend before using authentication; no mock code is imported
in these builds. If you do not need auth, remove its provider from
`src/presets/workspace.ts`. If you want form-based auth, follow [auth.md](auth.md)
and implement the server contract. Do not copy the demo adapter into production.

## Choose a preset

Use the repository template once, then choose the entry with Angular CLI:

```sh
npm ci
npm start -- --configuration essential
npm run build -- --configuration production,essential

npm start -- --configuration business
npm run build -- --configuration production,business

npm start -- --configuration product
npm run build -- --configuration production,product
```

Choose the target in your deployment workflow. The existing default build/start
runs the Projects example with both preset selectors and auth disabled. The
Essential entry excludes the Projects, auth implementation and mock preview
from its route graph. Business and Product share the same lazy project feature;
the desktop table is deferred until the Business layout is selected. The
template's source files are intentionally still available to adopters; these
are CLI entry-point presets, not a project generator. No user preference or
browser toggle grants access to protected routes.

## Visual identity

Each application preset has a real, distinct M3 tonal palette, generated with
Angular Material's official schematic, and central public Material overrides.

| Preset    | Primary seed | Visual defaults (before optional Expressive additions)                                      |
| --------- | ------------ | ------------------------------------------------------------------------------------------- |
| Essential | `#56616D`    | Neutral slate, low tonal cards, 12px buttons/cards, 8px fields, 16px dialogs                |
| Business  | `#006B60`    | Teal with blue tertiary, 8px buttons/cards, 4px fields, 12px dialogs, subtle table surfaces |
| Product   | `#6846B5`    | Violet with warm orange tertiary, pill buttons, 16px cards, 12px fields, 28px dialogs       |

All corners reference Material system corner tokens rather than hardcoded feature
styles. Color roles and high-contrast variants are generated; do not hand-edit
palette files. The root `data-preset` switches palettes and component override
sets with no separate component tree. `src/styles/_material-presets.scss` owns
the two alternate color-only themes and the three component override sets;
`src/material-theme.scss` owns the base Product palette and common type/density
values. Expressive's optional shape and motion additions apply after the preset
defaults; turning it off restores that preset's own shapes, not a generic
theme. Overlays inherit the same root context.

Regenerate any palette with the official schematic (keep the trailing slash):

```sh
npx ng generate @angular/material:theme-color --primary-color="#56616D" --secondary-color="#64686B" --tertiary-color="#65736A" --neutral-color="#66696B" --include-high-contrast=true --directory=src/styles/palettes/essential/ --force
npx ng generate @angular/material:theme-color --primary-color="#006B60" --secondary-color="#4A635E" --tertiary-color="#365D91" --include-high-contrast=true --directory=src/styles/palettes/business/ --force
npx ng generate @angular/material:theme-color --primary-color="#6846B5" --tertiary-color="#C35D35" --include-high-contrast=true --directory=src/ --force
```

## Appearance

Appearance is independent of the application preset. Set the default in
the selected entry with `applyAppearance(document, 'standard' | 'expressive' |
'compact')`, or configure the root attributes directly:

- Standard: no `data-design` or `data-density` attribute.
- Expressive: `data-design="expressive"`, using the optional [foundation](expressive.md).
- Compact: `data-density="compact"`. Public Material form-field and table
  override tokens reduce density only inside `.design-density` on desktop
  precision-pointer screens (expanded width and fine pointer with hover).
  Mobile/touch targets, dialogs, auth forms and accessibility preferences are
  unaffected. The centralized Tailwind `compact:` variant tightens project
  spacing under the same media conditions. No global density decrease.

Brand colors remain generated by the official Material palette schematic.
Light/dark and high contrast continue to follow system preferences; motion
still respects reduced-motion. Material owns all visual values, and Tailwind
consumes them. No new runtime dependency or alternate theme engine.

## Preview

Both `npm start` (the default starter) and the [public demo](https://angular-material-starter.vercel.app/) expose two
native selection controls on the single Projects page. Use them to compare
layouts and appearances on exactly the same reference data and working
controls. Selection is temporary and independent: switching application
layout does not reset appearance or project edits. The Essential **preview**
retains the sample project controls for comparison but hides the account action; the actual
Essential build has neither. The selector and demo adapter are not part of any fixed named build.

## Official guidance

[Angular build and serve configurations](https://angular.dev/reference/configs/workspace-config) ·
[Angular lazy routes](https://angular.dev/best-practices/performance/lazy-loaded-routes) ·
[Material adaptive layouts](https://m3.material.io/foundations/layout/canonical-layouts) ·
[Material public theming API](https://github.com/angular/components/blob/main/guides/theming.md) ·
[Tailwind theme variables](https://tailwindcss.com/docs/theme).
