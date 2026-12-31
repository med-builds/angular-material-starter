# Angular starter conventions

Read the design-system and feature architecture sections of README.md before changing code.

- Prefer stable, public Angular 22, Material, CDK and Tailwind v4 APIs. Add dependencies only for a real requirement.
- Keep the Material Sass theme and Tailwind CSS pipelines separate. Extend tokens centrally; Expressive and color scheme remain independent.
- Use standalone primitives, signals and built-in router, HTTP and forms APIs. Do not wrap Material components, target private classes or introduce shared abstractions before three uses.
- Keep feature data access, models, UI and pages independent; do not import across features. Put app-wide behavior in core and shell behavior in layout.
- Run `npm run check` and relevant `npm run test:e2e` checks before submitting changes. Update tests when changing user behavior.
