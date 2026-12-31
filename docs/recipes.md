# Optional capabilities

Apply these recipes only when your application needs them. Use [components.md](components.md) for common UI and [auth.md](auth.md) for session integration.

[Application capabilities](capabilities.md) covers SSR/prerendering, PWA/offline, real-time transports and AI streaming.

## Manual theme preference

Named presets use the OS theme; the selectable preview already has a persistent System/Light/Dark setting.

To add a theme selector to an application:

1. Reuse `applyColorScheme(document, scheme)` from [appearance.ts](../src/app/core/design-system/appearance.ts). System removes `data-theme`; Light and Dark set it on `html`.
2. Save the validated choice using [BrowserStorage](../src/app/core/storage/browser-storage.ts). Restore synchronously with `provideAppInitializer()` before rendering.
3. Use `BrowserStorage.changes(key)` and `takeUntilDestroyed()` if other tabs need to synchronize. Keep System as the fallback.

The [preview implementation](../src/app/core/presets/preview-preferences.ts) demonstrates validation, storage failure handling and cross-tab synchronization. Use BrowserStorage only for non-sensitive, disposable values; never credentials or tokens.

## Material components and icons

Import native standalone controls as needed. [Component configuration](components.md) covers form fields, confirmation and snackbars.

The Projects example uses a self-hosted Material Symbols Outlined subset containing six ligatures: `add`, `check_circle`, `delete`, `edit`, `pending` and `schedule`.

```html
<button matButton="filled" type="button">
  <mat-icon fontSet="material-symbols-outlined" aria-hidden="true">add</mat-icon>
  New project
</button>
```

Import `MatButton` and `MatIcon`. Preserve the visible action label.

[The Sass partial](../src/styles/_material-symbols.scss) registers the local 3,228-byte variable WOFF2 (weight 300–500 and fill 0–1) and controls preset-specific stroke weights. Higher contrast uses weight 500; completion uses filled check-circle only for completed projects. Energy transitions icon fill or weight on real state changes when motion is allowed.

To add icons:

1. Generate a subset from the [Material Symbols CSS API](https://developers.google.com/fonts/docs/material_symbols) using the [existing query](https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@300..500,0..1&icon_names=add,check_circle,delete,edit,pending,schedule&display=block) with the required sorted icon names.
2. Save the returned WOFF2 in `src/styles/fonts/`; keep the [Apache license](../public/licenses/material-symbols/LICENSE.txt), update the documented glyph list and test actual rendering.
3. Load no second/full icon font or remote stylesheet. Use only supported font axes for the returned file.

To remove the subset, remove the Sass import and `symbols.assets()` / `symbols.theme()` includes, then remove unused MatIcon ligatures, asset and license together.

## Lazy native service injection

Use [Angular's injectAsync()](https://angular.dev/guide/di/lazy-loading-services) for genuinely deferred auto-provided services such as dialog and snackbar. The [recipe test](../src/app/core/storage/browser-storage-lazy.spec.ts) proves that a service loads only when requested and reuses the DI singleton. Do not defer services needed synchronously at startup.

## Containers and production gateway

The starter builds a static SPA. No Dockerfile or nginx configuration is bundled.

When deploying Angular with Spring Boot behind nginx:

- Build with `npm run build` and serve the intended preset's browser output.
- Reverse-proxy `/api` and `/api/` to the backend without a URI replacement (`proxy_pass` without a trailing URI). Backend routing must run before the SPA fallback.
- Use `try_files $uri $uri/ /index.html` for non-API navigation. Missing API paths return real backend errors, never HTML.
- Set backend DNS and port in deployment configuration, not in the Angular bundle. Configure TLS and forwarded headers at the trusted gateway; use secure same-origin authentication.

Verify the image/gateway in the target environment: deep links, JS/CSS content types, nested API paths, method/body/query preservation, status propagation and runtime backend configuration. See the [nginx proxy](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) and [try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files) documentation.
