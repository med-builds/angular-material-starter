# Reusable components and patterns

Use Angular Material's standalone primitives directly. The starter provides central defaults and reusable feature-neutral compositions, not a custom component library.

## Shared code

| Source                                                                                 | Responsibility                                                                   |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Material defaults](../src/app/core/design-system/material-defaults.ts)                | Outlined form fields, dynamic subscript sizing and typed dialog/snackbar options |
| [Shell](../src/app/layout/shell/shell.ts)                                              | Navigation, skip link and router outlet                                          |
| [Confirmation dialog](../src/app/shared/ui/confirmation-dialog/confirmation-dialog.ts) | Action-specific confirm/cancel content, regular or destructive intent            |
| [Interaction state](../src/app/shared/ui/interaction-state/interaction-state.ts)       | Loading, empty, error, offline and reconnecting feedback with projected actions  |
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

Render the actual data state. Use the shared interaction state with a concise title, description and optional projected action. Its default kind is empty; loading and reconnecting render native labeled Material progress; errors use an alert while other states use polite status announcements. The component never starts or retries a request itself.

```html
<app-interaction-state title="No results" description="Try a different search.">
  <button matButton="outlined" type="button" (click)="clearFilters()">Clear filters</button>
</app-interaction-state>
```

Keep a live result count for meaningful filter changes. Use `httpResource()` for reactive reads; retain previous results when appropriate and show an initial loading view only when data is absent. See [Angular HTTP resources](https://angular.dev/guide/http/http-resource).

## Responsive layouts

The [layout utilities](../src/styles/layout.css) contain only layout, never colors or Material overrides:

| Utility             | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `layout-compact`    | Centered utility or focused form area               |
| `layout-standard`   | General app content                                 |
| `layout-workspace`  | Wider workbench or dashboard                        |
| `layout-reading`    | Comfortable text measure (65ch)                     |
| `layout-rail`       | Stacked navigation/content, two columns at Expanded |
| `layout-supporting` | Stacked main/context panes, two columns at Expanded |

They work with every visual preset. The shell can select the width with route data through Angular's existing component input binding. Set `data: { layout: 'workspace' }` (or compact, standard, reading) on a Shell route. For navigation, use `layout: 'rail'` and `navigation` data with a label and items (label, path, optional fragment). The shell has no hardcoded project destinations. Without an explicit layout the original preset-specific preview is unchanged. The alternate demo routes illustrate this in [the pattern showcase](../demo/auth/frontend/main.ts).

Build actual navigation with native links or buttons and Material/CDK as needed. Keep primary content before supporting controls on narrow screens, preserve keyboard order and ensure both columns can shrink.

[Optional recipes](recipes.md) · [Application capabilities](capabilities.md).
