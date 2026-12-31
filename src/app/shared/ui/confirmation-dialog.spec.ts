import { confirmationOptions } from './confirmation-dialog';

describe('confirmationOptions', () => {
  const data = {
    title: 'Discard draft?',
    message: 'Unsaved changes will be lost.',
    confirmLabel: 'Discard',
  };

  it('makes destructive confirmation an alertdialog and defaults focus safely', () => {
    const config = confirmationOptions({ ...data, intent: 'destructive' });
    expect(config.role).toBe('alertdialog');
    expect(config.autoFocus).toBe('first-tabbable');
    expect(config.ariaDescribedBy).toBe('app-confirmation-description');
    expect(config.data?.confirmLabel).toBe('Discard');
  });

  it('uses a regular dialog for a non-destructive decision', () => {
    const config = confirmationOptions({ ...data, intent: 'normal', cancelLabel: 'Keep draft' });
    expect(config.role).toBe('dialog');
    expect(config.data?.cancelLabel).toBe('Keep draft');
  });
});
