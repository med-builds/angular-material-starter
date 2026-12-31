# Application presets

Choose a visual identity independently of appearance, theme preference and Energy. The presets share the same Angular application foundation, Material controls and feature logic.

## Choose a preset

| Preset       | Identity                                                      | Fixed entry includes                                       | Default appearance  |
| ------------ | ------------------------------------------------------------- | ---------------------------------------------------------- | ------------------- |
| Essential    | Neutral slate, quiet typography, flat surfaces                | Empty Home and minimal shell                               | Standard            |
| Business     | Deep teal, compact controls, structured navigation            | Responsive Projects table/list and session auth            | Compact             |
| Product      | Violet and warm orange, tonal surfaces, pill actions          | Responsive project cards and session auth                  | Expressive          |
| Content      | Terracotta and forest green, serif display type, reading pane | Projects list-detail with no auth                          | Standard            |
| Intelligence | Cobalt and cyan, neutral surfaces, Google Sans Flex           | Search, filter chips, supporting overview and session auth | Expressive + Energy |

The default preview lets you compare the same working Projects feature in every identity. Essential's actual fixed entry contains only the empty Home; the other four share the lazy Projects feature.

To use a fixed preset, choose its Angular CLI configuration:

```sh
npm ci
npm start -- --configuration intelligence
npm run build -- --configuration production,intelligence
```

Replace `intelligence` with `essential`, `business`, `product` or `content`. The entries live in `src/presets/<name>/main.ts`; the build configurations are in `angular.json`.

Fixed builds omit the preview preferences provider and selectors. Business, Product and Intelligence enable a real backend session contract, not mock authentication. Connect a backend following [auth.md](auth.md), or remove the provider in `src/presets/workspace.ts`. The others do not enable auth. In the interactive demo, authentication remains enabled across all visual selections because it belongs to the entry, not the palette. See [adopting the starter](adopting.md) for removing the reference feature.

## Customize the palettes

Angular Material generates accessible tonal palettes. Keep the generated files intact. `src/material-theme.scss` owns the base Product palette; `src/styles/_material-presets.scss` sets alternative palettes, typography and public Material component overrides. The root `data-preset` selects the values. [Expressive](expressive.md) applies after preset defaults.

The original seed colors are below. Replace them with your brand values as needed:

| Preset       | Primary   | Secondary | Tertiary  | Neutral   | Output directory                    |
| ------------ | --------- | --------- | --------- | --------- | ----------------------------------- |
| Essential    | `#56616D` | `#64686B` | `#65736A` | `#66696B` | `src/styles/palettes/essential/`    |
| Business     | `#006B60` | `#4A635E` | `#365D91` | Generated | `src/styles/palettes/business/`     |
| Product      | `#6846B5` | Generated | `#C35D35` | Generated | `src/`                              |
| Content      | `#9C4730` | `#77584C` | `#42663F` | `#766B63` | `src/styles/palettes/content/`      |
| Intelligence | `#2458C8` | `#52627D` | `#007D8A` | `#676B73` | `src/styles/palettes/intelligence/` |

For example, regenerate Intelligence:

```sh
npx ng generate @angular/material:theme-color \
  --primary-color="#2458C8" \
  --secondary-color="#52627D" \
  --tertiary-color="#007D8A" \
  --neutral-color="#676B73" \
  --include-high-contrast=true \
  --directory=src/styles/palettes/intelligence/ --force
```

Choose the corresponding directory and seeds from the table; omit options marked Generated. Keep the trailing slash. The schematic writes `_theme-colors.scss` with both tonal palettes and high-contrast overrides.

## Layout and component identity

The `essential:`, `business:`, `product:`, `content:` and `intelligence:` Tailwind variants apply layout changes under the root preset attribute. Use them sparingly with existing semantic utilities. Components retain shared behavior.

- **Essential:** a narrow, readable column with inline actions, simple dividers and minimal visual emphasis. The preview's form and card shapes follow the regular Material corner scale.
- **Business:** a desktop navigation pane, search/filter toolbar and Material table. On compact windows the same data becomes a list. Compact appearance is precision-pointer-only.
- **Product:** a tonal primary overview and tertiary progress panel, responsive cards, rounded primary actions and one prominent visual focal point. Optional auth forms use a split layout on expanded windows.
- **Content:** an editorial serif, warm surfaces and a single-selection index with detail pane. Compact windows use a native select. Selection stays valid through filtering and deletion via `linkedSignal()`.
- **Intelligence:** a single prominent search, native filter chips, live result count and reversible filters. A supporting overview shows actual totals regardless of search and stacks below results on mobile. Stock controls and the self-hosted display typeface also shape the optional auth forms.

Design references: [Apple design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/), [Carbon data tables](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines), [Material adaptive layouts](https://m3.material.io/foundations/layout/canonical-layouts), [filter chips](https://m3.material.io/components/chips/guidelines), [Google's Expressive research](https://design.google/library/expressive-material-design-google-research) and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Appearance and theme

| Choice       | Root setting                       | Behavior                                                                                    |
| ------------ | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| Standard     | No `data-design` or `data-density` | Preset's stock Material styles                                                              |
| Expressive   | `data-design="expressive"`         | Optional [shape, type and motion foundation](expressive.md)                                 |
| Compact      | `data-density="compact"`           | Reduced form/table density inside `.design-density` at 840px+ with a fine pointer and hover |
| System theme | No `data-theme`                    | OS light/dark preference                                                                    |
| Light / Dark | `data-theme="light"` or `"dark"`   | Explicit color scheme                                                                       |

Use `applyAppearance(document, 'standard')`, `applyColorScheme(document, 'system')` or the corresponding options from `src/app/core/design-system/appearance.ts`. In a fixed entry set the desired defaults before bootstrap, or pass appearance to `bootstrapWorkspace()` for a workspace preset. Changing appearance does not change palette or layout. High contrast and reduced motion continue to honor system preferences.

The default preview reads `previewDefaults` from [app-identity.ts](../src/app/core/config/app-identity.ts): Product, Expressive, System and Energy Off. The four choices persist independently in the validated `<app-id>:preview:v1` BrowserStorage record. A fixed entry overrides the preview preset and appearance with its explicit CLI selection. Invalid or inaccessible storage falls back safely; native storage events synchronize other tabs. No account identity, tokens or project data are persisted by preview preferences. An explicit theme preference can be implemented in a fixed app using [the theme recipe](recipes.md#manual-theme-preference).

## Optional AI-era energy layer

[Google's AI-era visual identity](https://design.google/library/google-ai-era-visual-identity) uses selective color and motion to communicate meaningful states. The starter applies that idea to real UI activity, not fake intelligence. Intelligence is an independent visual identity, not a Google-branded product or an AI backend.

Turn **Energy** on or off in the preview. Intelligence's fixed entry enables it by default. In a fixed application call `applyEnergy(document, true)` or set `data-energy="on"` before bootstrap. Energy does not toggle Expressive or change the selected palette.

`src/styles/_material-energy.scss` derives gradients from each preset's Material color roles:

| Hook                                               | Meaning                        |
| -------------------------------------------------- | ------------------------------ |
| `design-energy-meter` + `data-has-progress="true"` | Actual measured progress       |
| `design-energy-activity` + `aria-busy="true"`      | Genuine operation in flight    |
| `design-intelligence-search:focus-within`          | Focused search in Intelligence |

The measured progress bar, live status and errors remain authoritative with Energy off. Request feedback uses one brief full-width color transition, not fabricated percentage progress or indefinite animation. High contrast and forced colors remove gradients; reduced motion uses static feedback.

### Display typography

Intelligence always uses self-hosted Google Sans Flex for display roles, and Product uses it when Energy is enabled. Both retain Roboto Variable for body and label roles. Other presets keep their own typography.

`src/styles/_material-typography.scss` registers a 56,320-byte Latin WOFF2 with optical size 36 and weight 400–700. Unsupported glyphs fall back to Roboto/system fonts. The asset is requested only when its roles are used; no runtime Google Fonts calls. See [Google Sans Flex](https://design.google/library/google-sans-flex-font), the [font request](https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@36,400..700&display=swap) and the bundled [OFL license](../public/licenses/google-sans-flex/OFL.txt).

Icon weight and fill communicate recognizable states; the [icon recipe](recipes.md#material-components-and-icons) describes the self-hosted subset.

### Remove Energy

1. Disable Energy in the preview or remove the initializer/attribute in the fixed entry. Remove the preview setting if it is no longer needed.
2. Remove the Energy Sass import and `energy.assets()` and `energy.theme()` includes from `src/material-theme.scss`; remove unused hooks and Energy-only tests.
3. Keep the shared display font if Intelligence or another feature uses it. Remove the font registration, asset, license and typography references together only when no consumers remain.

If removing [Expressive at build time](expressive.md#remove-expressive-from-the-build), retain standard motion tokens used by Energy and icons or remove those transitions too. Keep reduced-motion safeguards.

## References

[Angular CLI configurations](https://angular.dev/reference/configs/workspace-config) · [Material theming](https://material.angular.dev/guide/theming) · [Tailwind theme variables](https://tailwindcss.com/docs/theme) · [Gemini's visual design](https://design.google/library/gemini-ai-visual-design) · [The Next Interface](https://design.google/library/the-next-interface-gemini).
