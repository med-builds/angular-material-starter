# Optional capabilities

These are recipes, not another framework or pre-installed features. Apply only
the parts your app needs.

## Manual theme preference

The default starter preview already implements System/Light/Dark and persists
its non-sensitive choices through the tested
[BrowserStorage service](../src/app/core/storage/browser-storage.ts).
The named application presets do not register the preview selector or
preferences provider. If an adopted app needs only a color-scheme preference,
reuse `applyColorScheme(document, scheme)` from
`src/app/core/design-system/appearance.ts` and the existing root
`data-theme` rules in `src/material-theme.scss`. Store only the validated
preference using BrowserStorage; initialize synchronously via
`provideAppInitializer` before the app renders. You can subscribe to
`BrowserStorage.changes(key)` using `takeUntilDestroyed()` if cross-tab
synchronization is valuable. Keep OS-only mode as the safe default.

The [preview implementation](../src/app/core/presets/preview-preferences.ts)
is a working example. Its tests cover malformed values, denied storage,
quota and native cross-tab changes. No extra theme bundle or persisted auth
state is required.

## Material components and icons

Import public standalone controls as needed. The tested [Signal Forms example](../tests/fixtures/material/signal-form.ts) demonstrates the default form-field provider, local validation, focus, and submission. Add the provider from core in your lazy form route. See [common component configurations](components.md) for the ready-to-use dialog and snackbar options and shared compositions. For additional DI options configure only the scope that uses them; a dialog default-options provider must merge with `new MatDialogConfig()` because the provider replaces rather than merges defaults. A date feature can use
`provideNativeDateAdapter()`. Use stock Material controls, not wrappers.

The starter provides a **six-icon Material Symbols Outlined subset** for the
working Projects example: add, check_circle, delete, edit, pending, schedule.
Use stock `MatIcon` with an explicit font set, no registry initializer or
custom wrapper:

```html
<button matButton="filled" type="button">
  <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">add</mat-icon>
  New project
</button>
```

All symbols are self-hosted at `src/styles/fonts/` and styled by
`src/styles/_material-symbols.scss`. The 3,228-byte variable WOFF2 has
only the weight 300–500 and fill 0–1 axes; it is fetched only by views
using those symbols, with a retained [Apache 2.0 license](https://github.com/google/material-design-icons/blob/master/LICENSE).
To extend the subset, regenerate it with the [official Material Symbols
CSS API](https://developers.google.com/fonts/docs/material_symbols):
[the exact six-icon query](https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@300..500,0..1&icon_names=add,check_circle,delete,edit,pending,schedule&display=block).
Keep names sorted, use the returned WOFF2, update the documented list, and
test glyph rendering. Do not load a duplicate or full remote/inlined icon
font. The current CSS API rejected the newer ROND requests during evaluation;
use only the verified axes. Strip this optional layer by removing its
two mixins/import and unused MatIcon instances.

Keep labels on meaningful actions; a filled completion symbol supplements
the actual state label, it never replaces it. Normal motion is optional
and reduced motion immediately updates the symbol.

The Expressive-inspired shape/type preset is scoped to the root
`data-design="expressive"` attribute. Remove that attribute for stock Material 3.
If you need further product-specific choices, use documented
`mat.card-overrides()` and `mat.theme-overrides()`. This is not a complete
official M3 Expressive implementation.

## Containers and production gateway

Deploy the Angular production output with your chosen static web server.
When using nginx with Spring Boot, use same-origin reverse proxying:
`/api` and `/api/` should go to the backend without a URI replacement
(`proxy_pass` without a trailing URI), and non-API navigations should use
SPA fallback via `try_files $uri $uri/ /index.html`. Configure the backend
DNS name and port through deployment configuration, not the Angular bundle.
Forward the appropriate headers, and configure TLS/authentication on your
gateway. Missing APIs must return backend errors, not index.html.

No Dockerfile or nginx config is part of core. A concrete deployment needs
verification of image build, deep links, JS/CSS MIME, nested API paths, body,
query string, status propagation and runtime backend configuration. See the
[nginx proxy documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
and [try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files).
