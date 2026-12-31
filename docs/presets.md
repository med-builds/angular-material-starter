# Application presets

One application foundation, five entry points. No preset-specific components
outside the layout and the optional reference feature.

| Application  | Entry                              | Included                                                                                                      | Default appearance  |
| ------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------- |
| Essential    | `src/presets/essential/main.ts`    | Minimal shell, router and empty Home; no Projects or authentication implementation                            | Standard            |
| Business     | `src/presets/business/main.ts`     | Desktop sidebar, responsive project table/list, filters, forms, confirmation and same-origin session auth     | Compact             |
| Product      | `src/presets/product/main.ts`      | Responsive consumer shell, tonal project overview/card list, forms, confirmation and same-origin session auth | Expressive          |
| Content      | `src/presets/content/main.ts`      | Editorial reading shell, adaptive list-detail, filters and forms; auth disabled by default                    | Standard            |
| Intelligence | `src/presets/intelligence/main.ts` | Task search, supporting overview pane, forms and same-origin session auth                                     | Expressive + Energy |

The Projects feature is a removable local example, not a production data source.
The three workspace entries enable the existing real BFF auth contract. Connect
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

npm start -- --configuration content
npm run build -- --configuration production,content

npm start -- --configuration intelligence
npm run build -- --configuration production,intelligence
```

Choose the target in your deployment workflow. The existing default build/start
runs the Projects example with both preset selectors and auth disabled. The
Essential entry excludes the Projects, auth implementation and mock preview
from its route graph. Business, Product, Content and Intelligence share the same lazy project feature;
the desktop table and reading pane are deferred until their layouts are selected. The
template's source files are intentionally still available to adopters; these
are CLI entry-point presets, not a project generator. No user preference or
browser toggle grants access to protected routes.

## Visual identity

Each application preset has a real, distinct M3 tonal palette, generated with
Angular Material's official schematic, and central public Material overrides.

| Preset       | Primary seed | Visual defaults (before optional Expressive additions)                                                            |
| ------------ | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| Essential    | `#56616D`    | Neutral slate, flat surface cards, 12px buttons/cards, 8px fields, 16px dialogs                                   |
| Business     | `#006B60`    | Teal with blue tertiary, 8px buttons/cards, 4px fields, 12px dialogs, subtle table surfaces                       |
| Product      | `#6846B5`    | Violet with warm orange tertiary, pill buttons, 16px cards, 12px fields, 28px dialogs                             |
| Content      | `#9C4730`    | Terracotta with forest tertiary, editorial serif headings, 16px actions/dialogs, 12px fields, paper-like reader   |
| Intelligence | `#2458C8`    | Cobalt with cyan-teal tertiary, Google Sans Flex display, 28px primary/search/dialog corners, neutral task canvas |

All corners reference Material system corner tokens rather than hardcoded feature
styles. Color roles and high-contrast variants are generated; do not hand-edit
palette files. The root `data-preset` switches palettes and component override
sets with no separate component tree. `src/styles/_material-presets.scss` owns
the four alternate palettes, profile typography and five component override sets;
`src/material-theme.scss` owns the base Product palette and common type/density
values. Expressive's optional shape and motion additions apply after the preset
defaults; turning it off restores that preset's own shapes, not a generic
theme. Overlays inherit the same root context.

Regenerate any palette with the official schematic (keep the trailing slash):

```sh
npx ng generate @angular/material:theme-color --primary-color="#56616D" --secondary-color="#64686B" --tertiary-color="#65736A" --neutral-color="#66696B" --include-high-contrast=true --directory=src/styles/palettes/essential/ --force
npx ng generate @angular/material:theme-color --primary-color="#006B60" --secondary-color="#4A635E" --tertiary-color="#365D91" --include-high-contrast=true --directory=src/styles/palettes/business/ --force
npx ng generate @angular/material:theme-color --primary-color="#6846B5" --tertiary-color="#C35D35" --include-high-contrast=true --directory=src/ --force
npx ng generate @angular/material:theme-color --primary-color="#9C4730" --secondary-color="#77584C" --tertiary-color="#42663F" --neutral-color="#766B63" --include-high-contrast=true --directory=src/styles/palettes/content/ --force
npx ng generate @angular/material:theme-color --primary-color="#2458C8" --secondary-color="#52627D" --tertiary-color="#007D8A" --neutral-color="#676B73" --include-high-contrast=true --directory=src/styles/palettes/intelligence/ --force
```

## Identity and interaction

Each preset changes how the same feature is organized, not just its accent.
The underlying route, data, validation and Material controls stay shared.

- **Essential — calm, utility-first.** A narrower reading column, regular type,
  flat surface-level list with dividers, inline actions and an understated
  progress summary. Inspired by [Apple's design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/)
  and [Material lists and dividers](https://m3.material.io/components/lists/guidelines).
- **Business — structured workbench.** A tonal navigation pane, compact title
  and status summary, one table toolbar with search, filter and primary action,
  clear row boundaries and hover/focus feedback. On smaller screens the same
  data becomes a readable list; reduced density is precision-pointer-only.
  Based on [Material desktop layout](https://m3.material.io/foundations/desktop),
  [Material density](https://m3.material.io/foundations/layout/grids-spacing/density)
  and [Carbon data table guidance](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines).
  No Carbon dependencies are introduced.
- **Product — expressive studio.** A broader content canvas, high-contrast type
  roles, a primary tonal hero with a clearly contained tertiary progress
  panel, responsive feed of project cards with anchored actions. Auth uses
  a split composition on expanded screens, whereas Business/Essential stay
  focused in a single column. Based on [M3 canonical layouts](https://m3.material.io/foundations/layout/canonical-layouts)
  and [Google's Expressive research](https://design.google/library/expressive-material-design-google-research).

- **Content — editorial reader.** Terracotta on warm paper tones, a native
  system serif for headlines, Roboto body text, a constrained reading measure,
  and a Material single-selection index with a focused detail pane. On compact
  windows, a native select replaces the sidebar. Selection preserves the
  current item when still present; after filtering/deleting it falls back to
  the first valid result using Angular's [linkedSignal](https://angular.dev/guide/signals/linked-signal).
  Based on [Material list-detail](https://m3.material.io/foundations/layout/canonical-layouts)
  and [WCAG reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).
  The project descriptions are the reference reading content, not a fictional
  CMS or documentation backend. No authentication is enabled by default.

- **Intelligence — calm, task-first workspace.** Cobalt and cyan, neutral
  surfaces, Google Sans Flex display roles, and a single search field with
  native Material filter chips. A live result count and reversible filters keep
  the user in control; the supporting overview uses actual workspace totals
  independently of search. On small screens the overview follows the results.
  Energy is reserved for actual focus, progress or requests, and is independently
  removable. Inspired by [Google's AI-era visual identity](https://design.google/library/google-ai-era-visual-identity),
  [Gemini's adaptive interfaces](https://design.google/library/the-next-interface-gemini),
  and [Material search and filter chips](https://m3.material.io/components/chips/guidelines).
  No inference, generated content, or AI backend is implied.

The centralized Tailwind `essential:`, `business:`, `product:`, `content:` and `intelligence:` variants
scope layout and existing semantic utilities to the root identity. Component
tokens remain exclusively in the Material theme. No extra UI framework,
animation engine, feature-controller duplication or decorative illustrations.
Expressive is independent: Standard/Compact keep the selected identity's
palette and structure. Primary touch actions remain at least 48px visibly.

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

Both `npm start` (the default starter) and the [public demo](https://angular-material-starter.vercel.app/) expose four
native selection controls on the single Projects page. Use them to compare
layouts and appearances on exactly the same reference data and working
controls. Preset, Appearance, Theme (System/Light/Dark) and Energy are independent.
The default preview restores the four validated choices synchronously during
Angular initialization using `BrowserStorage` and a single namespaced
localStorage record. Native cross-tab storage events synchronize preferences.
Storage restrictions or malformed settings fall back safely; no identity,
auth token or project data is persisted. System follows OS preferences;
manual Light/Dark sets only the root `data-theme` attribute, preserving
high contrast, reduced motion and overlay inheritance. Named preset entries
do not register the preview preferences or selector. Switching application
layout does not reset appearance, theme, energy or current-session project edits. The Essential **preview**
retains the sample project controls for comparison but hides the account action; the actual
Essential build has neither. Content preview and named build also omit the account action. The selector and demo adapter are not part of any fixed named build.

## Official guidance

[Angular build and serve configurations](https://angular.dev/reference/configs/workspace-config) ·
[Angular lazy routes](https://angular.dev/best-practices/performance/lazy-loaded-routes) ·
[Material adaptive layouts](https://m3.material.io/foundations/layout/canonical-layouts) ·
[Material public theming API](https://github.com/angular/components/blob/main/guides/theming.md) ·
[Tailwind theme variables](https://tailwindcss.com/docs/theme).

## Optional AI-era energy layer

[Google's AI-era brand research](https://design.google/library/google-ai-era-visual-identity)
uses luminous color and motion to communicate meaningful assistance. This starter
adapts that principle rather than cloning Gemini or implying AI functionality.

Energy is independent of the five presets, Expressive, and System/Light/Dark.
It is off by default. Select **Energy → On** in the preview; the choice persists
with the other preview preferences. In a fixed app, set `data-energy="on"` on
`html` or call `applyEnergy(document, true)` during configuration.

The only owner of energy tokens is `src/styles/_material-energy.scss`.
Preset-specific hue shifts derive from the generated Material role colors.
Use `design-energy-meter` with `data-has-progress="true"` for actual measured
progress and `design-energy-activity` with `aria-busy="true"` for a real
operation in flight. Both work without the energy layer: Material progress,
live status text, errors, focus and native controls remain authoritative.
High contrast and forced colors remove the gradient and its arrival motion.
When motion is allowed, an actual in-flight request introduces the full-width
rail with one short color transition using the existing Material effects
duration/easing. It is never a fabricated progress percentage or an idle
loop. Reduced motion retains static feedback and the live status.

### Shared display typography

[Google Sans Flex research](https://design.google/library/google-sans-flex-font)
describes using variable axes and optical sizing to communicate the right
identity without sacrificing clarity. For Product with Energy enabled and for the dedicated Intelligence profile,
Material's public `mat.theme()` configuration uses a
self-hosted Google Sans Flex display instance for brand roles. Body and label
roles keep Roboto Variable. Essential, Business and Content retain their
existing type. Non-Latin or extended characters fall back to Roboto/system
fonts; the Latin file includes everyday French accents.

Measured Google Fonts API variants (Latin WOFF2, December 2026):
weight 400–700 at default optical size 51,080 bytes; variable optical size
plus weight 136,252 bytes; weight 400–700 fixed to optical size 36 **56,320
bytes**. The last is used for display roles rather than shipping the full
multi-axis font (over 1 MB). No external request, preload or dependency is
added. The browser only requests it when Intelligence or Product Energy display text uses it.
Source: [Google Fonts CSS API](https://developers.google.com/fonts/docs/css2),
[exact font request](https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@36,400..700&display=swap),
[OFL license](https://github.com/google/fonts/blob/main/ofl/googlesansflex/OFL.txt).
The license is distributed in `public/licenses/google-sans-flex/OFL.txt`.

To remove the energy layer, remove its Sass import and both mixins from
`src/material-theme.scss`. The optional attributes/classes become inert. Shared
font definitions live in `_material-typography.scss`; remove the font and license
only if neither Intelligence nor a remaining feature uses them. Fixed apps need no preview
selector, additional runtime service, AI SDK or spring animation engine.

## Icon vocabulary and identity

[Google's AI-era identity research](https://design.google/library/google-ai-era-visual-identity)
emphasizes distinct silhouettes and recognizes the role of context rather than
repeating one decorative symbol. [Google's sparkle research](https://design.google/library/ai-sparkle-icon-research-pozos-schmidt)
also warns that AI iconography alone does not explain an action. We keep stock
Material Symbols Outlined and visible words on all project actions and statuses.
The Content reader leaves secondary Edit/Delete controls text-only to keep the
reading pane quiet; its primary and status cues use the same vocabulary.

The shared `_material-symbols.scss` owns the stroke/filled state tokens: Essential
and Content use lighter strokes, Business and baseline Product use 400 weight,
and Expressive Product uses 500. Higher contrast increases the weight to 500.
Only a completed project has the filled check-circle; planned and active have
distinct outlined symbols. Energy enables a small fill/weight transition on
real state changes; reduced motion uses the same static states. See the
[subset and removal recipe](recipes.md#material-components-and-icons).

## Intelligence: AI-era workspace

Based on [Designing Google for the AI Era](https://design.google/library/google-ai-era-visual-identity),
[Gemini visual design](https://design.google/library/gemini-ai-visual-design),
[The Next Interface](https://design.google/library/the-next-interface-gemini),
and [Material canonical supporting panes](https://m3.material.io/foundations/layout/canonical-layouts).

- One cool cobalt/cyan identity with generated neutral surfaces. Keep content
  on quiet backgrounds; use energy only for measured progress, actual request
  state, or interaction with the search surface.
- One actual project search/filter, a flat result list, and a supporting
  overview with computed counts. On narrow windows the overview stacks
  below the main workflow. No invented chat, generated data, confidence,
  recommendation, sparkle icon or AI endpoint.
- Google Sans Flex display roles are part of the preset itself, independent
  of Energy. Body and label roles remain Roboto Variable. Stock controls,
  publicly compiled Material token overrides and existing focus indicators
  support the same project and auth workflows.
- The named Intelligence build enables Expressive and Energy by default.
  Change either in its entry point; no preview/storage provider is imported.
  In the selectable preview all four settings remain independent and saved.
  Energy off removes gradients and motion cues, not the profile's typeface
  or palette. OS contrast/reduced motion still takes precedence.
- This is an application design identity, not a Google-branded product,
  a Gemini clone, or a claim of native Angular Material Expressive support.
