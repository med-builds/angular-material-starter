# Reusable components and patterns

Use Angular Material's standalone primitives directly. The starter provides central defaults and two reusable compositions, not a custom component library.

## Shared code

| Source                                                                                 | Responsibility                                                                   |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Material defaults](../src/app/core/design-system/material-defaults.ts)                | Outlined form fields, dynamic subscript sizing and typed dialog/snackbar options |
| [Shell](../src/app/layout/shell/shell.ts)                                              | Navigation, skip link and router outlet                                          |
| [Confirmation dialog](../src/app/shared/ui/confirmation-dialog/confirmation-dialog.ts) | Action-specific confirm/cancel content, regular or destructive intent            |
| [Empty state](../src/app/shared/ui/empty-state/empty-state.ts)                         | Named empty/filtered state and projected action                                  |
| [Projects](../src/app/features/projects/)                                              | Removable reference feature                                                      |
| [Material fixture](../tests/fixtures/material/)                                        | Test-only examples of common controls                                            |

## Select Material controls

| Task           | Use                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions        | [Button/FAB](https://material.angular.dev/components/button/overview); label the action and use semantic variants.                                                                                                                                                                                                                                                                                          |
| Forms          | [Form field](https://material.angular.dev/components/form-field/overview), [Input](https://material.angular.dev/components/input/overview); Signal Forms with existing defaults.                                                                                                                                                                                                                            |
| Choices        | [Select](https://material.angular.dev/components/select/overview), [Chip listbox](https://material.angular.dev/components/chips/overview), [Checkbox](https://material.angular.dev/components/checkbox/overview), [Radio](https://material.angular.dev/components/radio/overview), [Slide toggle](https://material.angular.dev/components/slide-toggle/overview). Prefer native selection when appropriate. |
| Dates          | Native date input or [Datepicker](https://material.angular.dev/components/datepicker/overview). Use `provideNativeDateAdapter()` for a calendar feature.                                                                                                                                                                                                                                                    |
| Lists and data | [List](https://material.angular.dev/components/list/overview), [Card](https://material.angular.dev/components/card/overview), [Table](https://material.angular.dev/components/table/overview), [Sort](https://material.angular.dev/components/sort/overview), [Paginator](https://material.angular.dev/components/paginator/overview).                                                                      |
| Navigation     | [Toolbar](https://material.angular.dev/components/toolbar/overview), [Sidenav](https://material.angular.dev/components/sidenav/overview), [Tabs](https://material.angular.dev/components/tabs/overview), [Menu](https://material.angular.dev/components/menu/overview).                                                                                                                                     |
| Feedback       | [Dialog](https://material.angular.dev/components/dialog/overview), [Snackbar](https://material.angular.dev/components/snack-bar/overview), [Progress bar](https://material.angular.dev/components/progress-bar/overview), [Spinner](https://material.angular.dev/components/progress-spinner/overview).                                                                                                     |
| Context        | [Tooltip](https://material.angular.dev/components/tooltip/overview), [Icon](https://material.angular.dev/components/icon/overview), [Badge](https://material.angular.dev/components/badge/overview). Do not rely on icons or tooltips alone for accessible labels.                                                                                                                                          |

Use `provideDesignSystem()` from the central defaults in the relevant form route. The tested [Signal Forms sample](../tests/fixtures/material/signal-form.ts) demonstrates validation and focus. The Material fixture uses native dates; verify keyboard selection/dismissal of a Material datepicker before choosing it. For additional defaults, use the documented component DI token only where needed; dialog default-options providers must merge with `new MatDialogConfig()` to preserve built-in defaults.

## Confirm and notify

Use a specific verb, target and consequence. Destructive actions use error roles and an alert dialog; cancellation is focused first, and Escape cancels. Content is plain text.

Example inside a feature page (adjust relative imports to its path):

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
    // Remove the draft through this feature's own data-access layer.
    const snackBar = await this.loadSnackBar();
    snackBar.open('Draft discarded.', 'Dismiss', snackBarDefaults);
  }
}
```

The options are applied per operation, so the app does not eagerly load overlay services. Restore focus to a useful remaining control when deleting the triggering element. Use timed snackbars for nonessential feedback only; do not time-limit a required decision or undo.

See [Angular lazy injection](https://angular.dev/guide/di/lazy-loading-services), the [Projects page](../src/app/features/projects/pages/projects-page.ts) and the [accessible dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Present empty, loading and error states

Render the actual data state. Use the shared empty state for an actionable empty list, native progress with a label for loading, and a concise explanation and Retry action for recoverable errors.

```html
<app-empty-state title="No results" description="Try a different search.">
  <button matButton="outlined" type="button" (click)="clearFilters()">Clear filters</button>
</app-empty-state>
```

Keep a live result count for meaningful filter changes. Use `httpResource()` for reactive reads; retain previous results when appropriate and show an initial loading view only when data is absent. See [Angular HTTP resources](https://angular.dev/guide/http/http-resource).

[Optional recipes](recipes.md) cover icon fonts, theme preference, lazy service injection and deployment.
