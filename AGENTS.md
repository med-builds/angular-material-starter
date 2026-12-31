# Angular starter conventions

Read the design-system and feature architecture sections of README.md before changing code. Search the official Angular, Angular Material and relevant framework documentation online for the installed version before selecting APIs or configurations.

- Prefer stable, public Angular 22, Material, CDK and Tailwind v4 APIs. Add dependencies only for a real requirement.
- Keep the Material Sass theme and Tailwind CSS pipelines separate. Extend tokens centrally; Expressive and color scheme remain independent.
- Use the defaults for standalone, zoneless and OnPush. Prefer `@Service()` for root services and `inject()` for dependencies. Do not repeat framework defaults.
- Use stable Signal Forms, `computed()` and `linkedSignal()` as appropriate; prefer `httpResource()` / `resource()` for reactive reads and the built-in `HttpClient` for mutations. Configure HTTP only when needed.
- Use modern template control flow and signal-based component inputs, outputs and queries where applicable. Use `@defer` or `injectAsync()` only for genuinely deferred work. No experimental or developer-preview APIs in the baseline.
- Prefer native controls and Material/CDK; use Angular Aria only for custom widgets needing accessibility primitives. Do not wrap Material components, target private classes or introduce shared abstractions before three uses.
- Use the shared `BrowserStorage` service for non-sensitive local/session state; do not access raw Web Storage in feature code or persist credentials.
- Keep feature data access, models, UI and pages independent; do not import across features. Put app-wide behavior in core and shell behavior in layout.
- Run `npm run check` and relevant `npm run test:e2e` checks before submitting changes. Update tests when changing user behavior.
