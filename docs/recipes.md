# Optional capabilities

These are recipes, not another framework or pre-installed features. Apply only
the parts your app needs.

## Manual theme preference

For apps that need a theme selector, add these rules inside the `html` block
in `src/material-theme.scss`:

```scss
&[data-theme='light'] {
  color-scheme: light;
}
&[data-theme='dark'] {
  color-scheme: dark;
}
```

First copy the tested [BrowserStorage service](recipes/browser-storage.ts)
into `src/app/core/storage/browser-storage.ts` (only if needed). Its adjacent unit tests
cover local/session separation, unavailable storage, quota and native cross-tab
changes; its lazy-injection example is also tested. Add a `ThemePreference`
root service in `src/app/core/theme/theme-preference.ts`, using that service for the non-sensitive value. Keep its initial read synchronous so saved preferences
are available at first render.

```ts
import { DOCUMENT, inject, signal, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrowserStorage } from '../storage/browser-storage';

export type ColorScheme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

@Service()
export class ThemePreference {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(BrowserStorage);
  private readonly selected = signal<ColorScheme>(
    this.parsePreference(this.storage.get(STORAGE_KEY)),
  );
  readonly scheme = this.selected.asReadonly();

  constructor() {
    this.update(this.scheme());
    this.storage
      .changes(STORAGE_KEY)
      .pipe(takeUntilDestroyed())
      .subscribe((value) => {
        this.update(this.parsePreference(value));
      });
  }

  set(scheme: string): void {
    if (scheme !== 'system' && scheme !== 'light' && scheme !== 'dark') return;
    this.update(scheme);
    this.storage.set(STORAGE_KEY, scheme);
  }

  private parsePreference(value: string | null): ColorScheme {
    return value === 'light' || value === 'dark' ? value : 'system';
  }

  private update(scheme: ColorScheme): void {
    this.selected.set(scheme);
    const root = this.document.documentElement;
    if (scheme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', scheme);
    }
  }
}
```

A shell that needs it injects `ThemePreference` and uses a native select for
System/Light/Dark with the current signal value and `theme.set(value)` on
change. Removing the selector, service and the two CSS rules restores OS-only
behavior; no additional theme bundle is needed. Test reload, cross-tab updates,
disabled storage, and the high-contrast media query.

## Material components and icons

Import public standalone controls as needed. The tested [Signal Forms example](../tests/fixtures/material/signal-form.ts) demonstrates the default form-field provider, local validation, focus, and submission. Add the provider from core in your lazy form route. See [common component configurations](components.md) for the ready-to-use dialog and snackbar options and shared compositions. For additional DI options configure only the scope that uses them; a dialog default-options provider must merge with `new MatDialogConfig()` because the provider replaces rather than merges defaults. A date feature can use
`provideNativeDateAdapter()`. Use stock Material controls, not wrappers.

For Material Symbols Outlined, install a self-hosted font only when needed:

```sh
npm install @fontsource/material-symbols-outlined
```

Add its weight-400 CSS as a global stylesheet in the Angular build configuration, just like the Roboto stylesheet. Use the stylesheet's exact family name
and the [Fontsource Material Symbols guidance](https://fontsource.org/docs/getting-started/material-symbols).
For locally loaded icon fonts, set the default font set with
`MatIconRegistry.setDefaultFontSetClass('material-symbols-outlined', 'mat-ligature-font')`
using an app initializer, and define the corresponding font-family class in
global CSS. Never include a second remote font stylesheet.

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
