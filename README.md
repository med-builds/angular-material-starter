# Angular Material Starter

A reusable Angular 22 application template for building accessible, responsive web apps with a centralized Material 3 design system, Tailwind CSS v4 and optional Material 3 Expressive foundations.

[Live demo](https://angular-material-starter.vercel.app/) · [Application patterns](https://angular-material-starter.vercel.app/patterns) · [Use this template](https://github.com/med-builds/angular-material-starter/generate) · [Adoption guide](docs/adopting.md)

## Stack

- **Angular 22 / TypeScript 6**: standalone, zoneless, OnPush by default, signals, Signal Forms and lazy routes.
- **Angular Material / CDK**: native accessible controls, generated Material 3 palettes, centralized component defaults and optional Expressive tokens.
- **Tailwind CSS v4**: layout, spacing and responsive utilities mapped to Material system tokens.
- **Tooling**: Prettier, ESLint, JS Boundaries, Stylelint, Vitest, Playwright and Dependabot.
- **HTTP and authentication**: same-origin HTTP integration, Spring Boot development proxy and optional session authentication.

## Getting started

Create a repository from this template, clone it and use Node.js 24.15+ within the 24.x line (see [Angular compatibility](https://angular.dev/reference/versions)).

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200). The default app exposes a working, removable Projects example, with five presets and independent appearance, color scheme and Energy controls. Project changes are local to the current session; authentication is disabled in this default build.

## App identity

Edit [`src/app/core/config/app-identity.ts`](src/app/core/config/app-identity.ts) to set the application name, optional short name/logo, favicon, app ID and default preview preset, appearance, theme and Energy. Add brand assets under `public/`. The shell, accessible brand labels, browser titles and initial favicon use the same configuration.

Fixed CLI entries still choose their explicit preset and appearance. Brand colors remain in the generated Material palettes. See [the adoption guide](docs/adopting.md#establish-your-identity).

## Application presets

Each preset has its own generated color palette and Material overrides. The default preview demonstrates different layouts, but any preset can use any application pattern.

| Preset       | Best suited for                                          | Default appearance  |
| ------------ | -------------------------------------------------------- | ------------------- |
| Essential    | Minimal applications and utilities                       | Standard            |
| Business     | Internal tools, dashboards and enterprise workflows      | Compact             |
| Product      | Consumer-facing applications and interactive products    | Expressive          |
| Content      | Editorial, documentation and reading experiences         | Standard            |
| Intelligence | Search-led workspaces inspired by Google's AI-era design | Expressive + Energy |

Select a preset in the live demo, or choose a fixed entry when building your application:

```sh
npm start -- --configuration intelligence
npm run build -- --configuration production,intelligence
```

Replace `intelligence` with `essential`, `business`, `product` or `content`. Fixed entries omit the preview controls and preferences provider. See [preset identities and configuration](docs/presets.md).

## Application patterns

The starter is not tied to CRUD. Reuse responsive compact, workspace, reading and two-pane layouts plus the shared loading, empty, error, offline and reconnecting states. The [single interactive showcase](https://angular-material-starter.vercel.app/patterns) has shareable pattern links (for example [Analytics](https://angular-material-starter.vercel.app/patterns?pattern=analytics)) and covers layouts, request states, real cross-tab updates, local text streaming with explicit approval, analytics and reading. It is included only by the optional demo entry; regular and fixed builds exclude showcase code. The AI and analytics samples use fixed local data, not live model or analytics integrations.

[Layout and interaction components](docs/components.md) · [Optional capabilities: SSR, PWA, realtime and AI](docs/capabilities.md)

## Design system

Theme values are defined centrally, not inside feature components.

```text
src/
├── material-theme.scss             # Central Material theme and overrides
├── _theme-colors.scss              # Generated Product palette
├── styles/
│   ├── palettes/                   # Generated alternative palettes
│   ├── _material-presets.scss      # Preset tokens and overrides
│   ├── _material-expressive.scss   # Optional shape, type and motion
│   ├── _material-energy.scss       # Optional state-driven accents
│   ├── _material-typography.scss   # Shared display fonts
│   ├── _material-symbols.scss      # Self-hosted icon subset
│   ├── material-tokens.css         # Tailwind aliases and breakpoints
│   ├── expressive.css              # Optional expressive utilities
│   └── layout.css                  # Reusable responsive layout utilities
└── styles.css                      # Tailwind entry
```

- Material owns color, typography, shape, elevation, focus and component tokens.
- Tailwind owns layout and responsive utilities; its independent visual scales are cleared.
- Light/dark, high contrast and reduced motion follow user preferences. Fonts and icons are self-hosted.
- Expressive and Energy can be enabled or disabled independently. Expressive extends the foundation through public Material APIs; it is not a native Expressive component suite. Energy responds to actual interaction states, not simulated AI.
- No Material wrappers, private selectors, `::ng-deep` or feature-local themes.

[Expressive configuration](docs/expressive.md) · [Palette generation and Energy](docs/presets.md) · [Common components](docs/components.md)

## Application structure

```text
src/app/
├── core/                      # Configuration, design defaults, auth, storage
├── layout/                    # Shell, account and preview controls
├── shared/ui/                 # Reusable feature-neutral compositions
└── features/
    └── projects/
        ├── projects.routes.ts
        ├── data-access/       # Services, API calls and state
        ├── models/            # Types and domain constants
        ├── pages/             # Route-level coordination
        └── ui/                # Presentational components
```

Features own their implementation. Pages coordinate data access and UI; presentational UI does not inject data services. Features do not import each other, and core/shared do not depend on features or layout. Boundaries are enforced by linting.

## Backend and authentication

Use relative `/api/...` URLs. The development server proxies them to `http://localhost:8080`; production should use a same-origin gateway to the backend.

Business, Product and Intelligence enable a same-origin session contract, route guards and account UI. Sign-in, registration, verification and password recovery forms can be enabled separately with `formRoutes: true` when the backend supports them. Session cookies and authorization are server-owned; no tokens are stored in browser storage.

The public demo enables an isolated MSW mock backend for sample credentials only. It is not production authentication.

[Session authentication](docs/auth.md) · [Local mock backend](docs/mock-auth.md)

## Quality checks

```sh
npm run check
npx playwright install chromium
npm run test:e2e
npm run build -- --stats-json
```

The check command runs formatting, architecture and stylesheet linting, mock HTTP tests, unit tests and the production build. Browser tests cover Material controls, responsive layouts, theme modes, keyboard accessibility and authentication. The test-only fixtures do not ship in production.

## Documentation

- [Adopting the starter](docs/adopting.md): customization, removing the demo, deployment and testing.
- [Presets](docs/presets.md): entry points, palettes, visual identities and Energy.
- [Expressive foundations](docs/expressive.md): scope, tokens, motion and complete removal.
- [Components](docs/components.md): common Material configuration and reusable UI.
- [Authentication](docs/auth.md) and [mock backend](docs/mock-auth.md).
- [Optional recipes](docs/recipes.md): theme preferences, icons and container deployment.
- [Application capabilities](docs/capabilities.md): SSR, PWA, realtime and AI streaming.
- [Development conventions](AGENTS.md).

Built on [Angular](https://angular.dev/), [Angular Material](https://material.angular.dev/), [Material Design 3](https://m3.material.io/), [Tailwind CSS](https://tailwindcss.com/) and [Google Design](https://design.google/library/google-ai-era-visual-identity).
