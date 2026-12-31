# Reusable starter patterns

The starter includes one route and a small feature to show how applications
are composed. It is not a custom component library. Angular Material already
provides the primitives below; they inherit the centralized Material 3 theme
and optional Expressive preset without another setup step.

## Reusable code

| Location                                                       | Responsibility                                                                     |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `src/app/core/design-system/material-defaults.ts`              | Form field defaults and typed dialog/snackbar options                              |
| `src/app/layout/shell/shell.ts`                                | Accessible shell, skip link and router outlet                                      |
| `src/app/shared/ui/confirmation-dialog/confirmation-dialog.ts` | Action-specific confirm/cancel content, regular or destructive intent              |
| `src/app/shared/ui/empty-state/empty-state.ts`                 | Empty/filtered state with a projected native action                                |
| `src/app/features/projects/`                                   | Removable example of pages, presentation, signals, models, validation and feedback |
| `tests/fixtures/material/`                                     | Internal test-only examples of common Material controls                            |

There is no custom button, form-control, table, notification, overlay or state
framework. Import only the standalone primitives actually used. This
preserves tree shaking and Material's normal accessibility.

## Material primitives at a glance

| Task                       | Official Material API                                                                                                                                                                                                                                                                                                                 | Configuration                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Actions                    | [Button and FAB](https://material.angular.dev/components/button/overview)                                                                                                                                                                                                                                                             | Use stock variants, clear labels and the central semantic action tokens.                                     |
| Text input and validation  | [Form field](https://material.angular.dev/components/form-field/overview), [Input](https://material.angular.dev/components/input/overview)                                                                                                                                                                                            | `provideDesignSystem()` in the relevant feature route; Signal Forms.                                         |
| Choices                    | [Select](https://material.angular.dev/components/select/overview), [Checkbox](https://material.angular.dev/components/checkbox/overview), [Radio](https://material.angular.dev/components/radio/overview), [Slide toggle](https://material.angular.dev/components/slide-toggle/overview)                                              | Stock defaults; accessible labels; use a native select where possible.                                       |
| Dates                      | Native date input or [Datepicker](https://material.angular.dev/components/datepicker/overview)                                                                                                                                                                                                                                        | Use `matInput type="date"` for simple date fields; scope `provideNativeDateAdapter()` to a calendar feature. |
| Lists and data             | [List](https://material.angular.dev/components/list/overview), [Card](https://material.angular.dev/components/card/overview), [Table](https://material.angular.dev/components/table/overview), [Sort](https://material.angular.dev/components/sort/overview), [Paginator](https://material.angular.dev/components/paginator/overview) | Use real data and built-in sort/pagination; do not make a generic data-table wrapper.                        |
| Navigation                 | [Toolbar](https://material.angular.dev/components/toolbar/overview), [Sidenav](https://material.angular.dev/components/sidenav/overview), [Tabs](https://material.angular.dev/components/tabs/overview), [Menu](https://material.angular.dev/components/menu/overview)                                                                | Use the stock primitives with router links and real destinations.                                            |
| Confirmations and feedback | [Dialog](https://material.angular.dev/components/dialog/overview), [Snackbar](https://material.angular.dev/components/snack-bar/overview), [Progress bar](https://material.angular.dev/components/progress-bar/overview), [Progress spinner](https://material.angular.dev/components/progress-spinner/overview)                       | Use centralized overlay options and accessible status text.                                                  |
| Supplemental help          | [Tooltip](https://material.angular.dev/components/tooltip/overview), [Icon](https://material.angular.dev/components/icon/overview), [Badge](https://material.angular.dev/components/badge/overview)                                                                                                                                   | Never use a tooltip or icon as the only accessible label; self-host icon assets if needed.                   |

The browser fixture renders the everyday choice, native date input, navigation, table and
pagination primitives with real interaction. Native date inputs avoid an extra calendar overlay. If a custom calendar is required, verify keyboard dismissal against the installed Material version: on the tested Chromium build, Material 22.3.6 date selection worked but Escape did not dismiss the calendar consistently, so the starter intentionally uses the browser-native input. The fixture is not imported by the production page. Follow the links for additional native APIs; do not install
or eagerly import all components.

## Confirm and notify

Use the shared confirmation content, with an explicit verb, target and consequence.
Use destructive intent only where the user's action removes or loses data.
Safe cancellation receives focus by default; Escape cancels. The confirmation
data is plain text, not executable markup.

```ts
import { injectAsync } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { dialogDefaults, snackBarDefaults } from '../../../core/design-system/material-defaults';
import type { ConfirmationData } from '../../../shared/ui/confirmation-dialog/confirmation-dialog';

// Inside a page:
private readonly loadDialog = injectAsync(() =>
  import('@angular/material/dialog').then((m) => m.MatDialog),
);
private readonly loadSnackBar = injectAsync(() =>
  import('@angular/material/snack-bar').then((m) => m.MatSnackBar),
);

protected async removeDraft(): Promise<void> {
  const [dialog, { ConfirmationDialog, confirmationOptions }] = await Promise.all([
    this.loadDialog(),
    import('../../../shared/ui/confirmation-dialog/confirmation-dialog'),
  ]);
  if (dialog.openDialogs.length) return;
  const data: ConfirmationData = {
    title: 'Discard draft?',
    message: 'Unsaved changes will be lost.',
    confirmLabel: 'Discard',
    intent: 'destructive',
  };
  if (await firstValueFrom(dialog.open(ConfirmationDialog, {
    ...dialogDefaults,
    ...confirmationOptions(data),
  }).afterClosed())) {
    // Remove the draft through the feature's own data-access layer.
    const snackBar = await this.loadSnackBar();
    snackBar.open('Draft discarded.', 'Dismiss', snackBarDefaults);
  }
}
```

This uses Angular 22's [native lazy service injection](https://angular.dev/guide/di/lazy-loading-services).
The options are applied per operation, rather than installing root providers
that force dialog or snackbar code into the initial bundle. Per-operation
configuration preserves Material's native defaults. Use an informational
timeout only for nonessential feedback; do not time-limit an essential undo
or decision. See the [accessible dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Empty, loading and error states

Render a real data state, not an artificial loading delay. Use the shared
empty-state content for a meaningful title, description and direct Material
action. For loading use the native progress component with a text label.
For an error, provide concise recovery information and a native Retry button.
With `httpResource()`, branch on its loading/error state and retain previous
data where appropriate; only use an initial loading view when data is absent.
See [Angular HTTP resources](https://angular.dev/guide/http/http-resource).

```html
<app-empty-state title="No results" description="Try a different search.">
  <button matButton="outlined" type="button" (click)="clearFilters()">Clear filters</button>
</app-empty-state>
```

Use [optional recipes](recipes.md) for non-sensitive browser storage,
user-controlled theme preference, icon fonts and deployment topology.
Authentication, authorization, real API contracts, localization, and other
product-specific features should be configured when their requirements
are known, not guessed by a starter.
