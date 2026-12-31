# Material 3 Expressive foundations

The starter implements the **foundation token systems** of Material 3 Expressive
on stock Angular Material 22.3.6; it is not the native Expressive component
suite. The default root in `src/index.html` has `data-design="expressive"`.
Remove that single attribute for standard M3. Classes and feature templates
work unchanged in either preset. No persistence service, JS animation engine,
wrappers, or extra runtime dependencies are installed.

## Sources and ownership

- [Official M3 Expressive overview](https://m3.material.io/blog/building-with-m3-expressive)
- [Official shape scale](https://m3.material.io/styles/shape/corner-radius-scale)
- [Official typography token table](https://m3.material.io/styles/typography/type-scale-tokens)
- [Official web motion specs](https://m3.material.io/styles/motion/overview/specs)
- [Angular Material theming](https://material.angular.dev/guide/theming)
- [Angular Material Expressive support request](https://github.com/angular/components/issues/31206)
  and [emphasized type token request](https://github.com/angular/components/issues/33557)
  (both open when checked on 31 December 2026).
- [Tailwind CSS theme variables](https://tailwindcss.com/docs/theme)

Material owns the existing seven corners, all baseline types, color roles,
elevation, high contrast and focus indicators. The app supplements three
corners, 15 emphasized roles and spring approximation timings. The single
`src/styles/_material-expressive.scss` mixin owns all these value definitions,
both standard and Expressive motion, reduced-motion behavior, and component
adaptations. The plain CSS file `src/styles/expressive.css` only exposes utility
aliases, never redefines the underlying values. Sass and Tailwind CSS remain
separate stylesheet entries with the same cascade layer
order (theme, base, material, components, utilities). All changes are on
`html` so document-level CDK overlays inherit them. The normal stock
component styles injected by Angular Material are not re-layered or rewritten;
we affect their supported CSS tokens via public Sass mixins.

## Shape and typography

The shape classes are `rounded-none`, `rounded-xs`, `rounded-sm`,
`rounded-md`, `rounded-lg`, `rounded-lg-increased`, `rounded-xl`,
`rounded-xl-increased`, `rounded-2xl` and `rounded-full`. Their
Expressive radii at 16px root size are 0/4/8/12/16/20/28/32/48/9999px;
the three additions fall back to 16/28/28px in standard M3.

All 15 `type-{display|headline|title|body|label}-{lg|md|sm}-emphasized`
utilities reuse the official baseline size, line height and font family, with
the official web table's emphasized tracking and named weight values
(500 for display, headline, title-large and body; 700 for title-medium,
title-small and labels). They revert to the baseline role in stock M3.
The existing self-hosted Roboto variable font spans weights 100–900. No
additional fonts are required. The official table distinguishes weight tokens
from variable font axis treatment; the named weight is used for this Roboto
implementation. Emphasized text is not a reason to emphasize everything: use
one or two focal elements per view.

## Motion

CSS approximations from the official Web conversion table: use
`motion-fast-spatial`, `motion-default-spatial`, `motion-slow-spatial`
for movement, scale or shape; use the corresponding `*-effects` classes
for color, opacity or elevation. Pair with an explicit transition property,
not `transition-all`. For example:

```html
<div class="transition-transform motion-default-spatial">...</div>
<div class="transition-colors motion-fast-effects">...</div>
```

The six timing functions are also available as `ease-fast-spatial`, etc.
Use semantic motion utilities for both easing and duration with accessibility
built in. On reduced-motion preference all six durations snap to 0ms in
either preset; effects curves have no overshoot. These tokens are CSS
approximations, not a physics engine or a replacement for Angular Material's
own internal animations.

## Stock-component adaptation

The optional Sass mixin uses only public `mat.card-overrides()` (elevated,
filled and outlined container shape), `mat.dialog-overrides()` (container
shape and subhead weight) and `mat.menu-overrides()` (container shape),
validated against the installed 22.3.6 Sass tokens. Its choice of 20px cards,
32px dialogs and 16px menus uses the official corner vocabulary; these
are deliberate application adaptations, not a new native suite or a claim
that every Expressive component shape/state is present. The existing system
colors, high contrast and strong focus indicators remain untouched. Stock FABs and ordinary buttons remain unchanged. The opt-in
`design-primary-action` class uses public `mat.button-overrides()` for a medium
filled button (56px, title-medium label, rounded-to-medium pressed corner)
based on the [official button guidelines](https://m3.material.io/components/buttons/overview)
and [Google's medium button reference tokens](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonMediumTokens.kt).
The transition uses the central fast spatial tokens and respects reduced
motion. Only the public host transition is unlayered to match Material’s
component cascade; no private selectors or important declarations are needed.
The class is inert with the preset off. This is a token-based
adaptation of a stock control, not a native Expressive button suite. No `mat.theme-overrides()`
call is needed because no baseline system token is changed.

Not shipped: the 35-shape morphing library, connected button groups, split
buttons, FAB menu, floating toolbar, wavy loading indicators or other
missing Expressive components. When a real feature needs one, prefer a
stock Material/native alternative; if insufficient, use stable Angular Aria
or CDK accessibility primitives in that feature with keyboard/focus tests.
Do not build a wrapper/component suite speculatively.

## Applying Expressive to features

[Google's Expressive research](https://design.google/library/expressive-material-design-google-research)
explains why color, size, shape, motion and grouping must work together to
guide attention. The Projects demo uses a single tonal progress overview,
a prominent primary action with press feedback, responsive emphasized
type, and a compact group of contained cards. Text and status labels remain
explicit. The standard preset preserves the same workflow and semantic color
roles. Avoid making every element large or adding decorative animation.

## Removal and adoption

- Runtime/default opt-out: remove the root attribute. No new runtime JS or
  extra font traffic; optional CSS is still present, but its expressive
  declarations are inactive and aliases fall back.
- Build-time removal: remove the attribute, Expressive `@use` and
  `@include expressive.theme()` call in `src/material-theme.scss` and remove the
  `src/styles/expressive.css` import in `src/styles.css`. Replace any
  emphasized/extended-radius class uses with their nearest baseline class
  (or preserve the used aliases as baseline mappings in `material-tokens.css`
  without changing templates; keep standard motion if still needed); remove the two
  unused preset files and preview-only toggle/Expressive-specific tests.
  That removes the fallback CSS too. Tailwind produces only the utility
  classes seen in app templates, so the optional aliases not used by apps
  don't inflate the stylesheet with class definitions.

Keep the independent smoke fixture while changing the theme or upgrading
Material/Tailwind. When equivalent feature tests exist, follow the
[adopter lifecycle in the README](../README.md#internal-design-system-fixture).
