# Material 3 Expressive foundations

The starter implements an optional foundation layer on stock Angular Material 22.3.x: expanded shapes, emphasized typography, web motion curves and public component token overrides. It is not a native Expressive component suite.

## Enable or disable Expressive

- In the selectable preview, choose **Appearance → Expressive** or **Standard**. Saved preview preferences take precedence over the initial HTML attribute.
- In a fixed entry, set appearance with `applyAppearance(document, 'expressive')` or pass it to `bootstrapWorkspace()`. For Standard, use `'standard'`.
- At the theme level, `data-design="expressive"` on `html` activates the layer; removing it restores the baseline preset tokens. To change the preview default permanently, edit `previewDefaults.appearance` in [app-identity.ts](../src/app/core/config/app-identity.ts); fixed entries set appearance explicitly.

Feature templates remain functional in both modes. Material colors, preset identity, overlays and accessibility preferences are independent of Expressive. Energy is a [separate setting](presets.md#optional-ai-era-energy-layer).

## Token ownership

| File                                                                   | Responsibility                                                                                     |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [`src/material-theme.scss`](../src/material-theme.scss)                | Central Material theme and layer order                                                             |
| [`_material-expressive.scss`](../src/styles/_material-expressive.scss) | Supplemental shapes, emphasized weights/tracking, standard and Expressive motion, public overrides |
| [`expressive.css`](../src/styles/expressive.css)                       | Tailwind aliases and semantic utilities                                                            |

The Sass and Tailwind CSS entries never import each other. Material owns baseline colors, shapes, elevation, type and accessibility; the optional layer extends those roles. All values live at the root so Material controls, lazy routes and CDK overlays inherit the same configuration.

## Shapes and typography

| Shape utility          | Expressive radius | Standard fallback |
| ---------------------- | ----------------- | ----------------- |
| `rounded-none`         | 0                 | Same              |
| `rounded-xs`           | 4 px              | Same              |
| `rounded-sm`           | 8 px              | Same              |
| `rounded-md`           | 12 px             | Same              |
| `rounded-lg`           | 16 px             | Same              |
| `rounded-lg-increased` | 20 px             | 16 px             |
| `rounded-xl`           | 28 px             | Same              |
| `rounded-xl-increased` | 32 px             | 28 px             |
| `rounded-2xl`          | 48 px             | 28 px             |
| `rounded-full`         | 9999 px           | Same              |

Values for the supplemental corners are in rem; the table uses the default 16px root size.

Use the 15 responsive `type-{display|headline|title|body|label}-{lg|md|sm}-emphasized` utilities for selective emphasis. They inherit Material size, family and line height and adjust tracking and weight (500 for display, headline, title-large and body; 700 for title-medium, title-small and labels). Standard mode uses the corresponding baseline role. The exact values are in the Sass partial.

## Motion

The six semantic utilities implement the [Material web spring-to-curve approximations](https://m3.material.io/styles/motion/overview/specs).

| Utility suffix    | Intended property            | Standard / Expressive duration |
| ----------------- | ---------------------------- | ------------------------------ |
| `fast-spatial`    | Small movement, scale, shape | 350 / 350 ms                   |
| `default-spatial` | Movement, scale, shape       | 500 / 500 ms                   |
| `slow-spatial`    | Larger spatial change        | 750 / 650 ms                   |
| `fast-effects`    | Color, opacity, elevation    | 150 / 150 ms                   |
| `default-effects` | Color, opacity, elevation    | 200 / 200 ms                   |
| `slow-effects`    | Longer effects               | 300 / 300 ms                   |

Choose the transition property explicitly:

```html
<div class="transition-transform motion-default-spatial">...</div>
<div class="transition-colors motion-fast-effects">...</div>
```

The `motion-*` utilities apply both duration and easing; `ease-*` aliases also expose the functions. Spatial curves may overshoot; effects curves do not. All six durations become 0ms when reduced motion is requested. These are native CSS timings, not a JS physics engine, and do not replace Material's internal motion.

## Adapt stock Material controls

Public Sass mixins apply these app-owned adaptations:

- `mat.card-overrides()`: 20px elevated, filled and outlined card shapes.
- `mat.dialog-overrides()`: 32px shape and emphasized subhead weight.
- `mat.menu-overrides()`: 16px shape.
- `mat.button-overrides()` for the opt-in `design-primary-action`: 56px filled action, title-medium label, rounded-to-medium pressed shape and fast spatial transition. Ordinary buttons and FABs retain their preset behavior.

Use the primary action class selectively; it is inert in Standard. The adaptations follow Material's [button guidance](https://m3.material.io/components/buttons/overview) and [medium button tokens](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonMediumTokens.kt). Focus and high-contrast tokens remain intact.

The starter does not ship a new Expressive component library (split buttons, connected groups, FAB menus, floating toolbar, wavy loading indicators or 35-shape morphing library). Use native Material/CDK first. Introduce a stable Angular Aria interaction only for a demonstrated feature need and test keyboard/focus behavior.

## Remove Expressive from the build

Standard mode is sufficient to turn Expressive off without changing templates. To remove its CSS entirely in an adopted application:

1. Set the default appearance to Standard, remove the Expressive preview choice and stop setting the root `data-design` attribute.
2. Replace emphasized and extended-corner utility usages with their baseline equivalents, or retain the existing fallback aliases. Remove `design-primary-action` where no longer useful.
3. The Sass mixin also owns **standard motion** tokens used by Energy and the icon transitions. If keeping those features or any `motion-*` utilities, retain the standard timing and reduced-motion block in a central Sass partial and remove the Expressive-only declarations. Only remove the entire mixin when no timing consumers remain.
4. Remove the unused Expressive `@use` and mixin include from `src/material-theme.scss`, and the unused `expressive.css` import from `src/styles.css`. Delete the corresponding files only after all imports and utility consumers are removed.
5. Update the preview controls and Expressive-specific tests to reflect the adopted app. Run the quality gate and browser suite; retain the [smoke fixture](adopting.md#test-only-fixtures) as a design-system canary.

## References

[Material 3 Expressive overview](https://m3.material.io/blog/building-with-m3-expressive) · [Shape scale](https://m3.material.io/styles/shape/corner-radius-scale) · [Typography tokens](https://m3.material.io/styles/typography/type-scale-tokens) · [Motion specs](https://m3.material.io/styles/motion/overview/specs) · [Angular Material theming](https://material.angular.dev/guide/theming) · [Expressive support issue](https://github.com/angular/components/issues/31206) · [Emphasized type tokens issue](https://github.com/angular/components/issues/33557).
