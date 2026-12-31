import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  minLength,
  maxLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { SESSION_AUTH_CONFIG } from '../../../../core/auth/config/session-auth-config';
import { AuthSession } from '../../../../core/auth/data-access/auth-session';
import { AuthApi, authError } from '../../data-access/auth-api';
import { AuthMode, AuthInput, authCopy } from '../../models/auth';

@Component({
  selector: 'app-auth-form',
  imports: [
    MatButton,
    MatError,
    MatFormField,
    MatHint,
    MatLabel,
    MatSuffix,
    MatInput,
    MatProgressSpinner,
    FormField,
    FormRoot,
    RouterLink,
  ],
  templateUrl: './auth-form.html',
})
export class AuthForm {
  readonly mode = input<AuthMode>('sign-in');
  readonly email = input<string>('');
  readonly returnUrl = input<string>('');
  readonly completed = input<string>('');
  protected readonly sampleAccount = inject(SESSION_AUTH_CONFIG)?.sampleAccount === true;
  private readonly router = inject(Router);
  private readonly api = inject(AuthApi);
  private readonly carriedEmail =
    this.router.currentNavigation()?.extras.state?.['email'] ??
    (inject(Location).getState() as { email?: unknown } | null)?.email;
  protected readonly auth = inject(AuthSession);
  protected readonly copy = computed(() => authCopy[this.mode()]);
  protected readonly needsCode = computed(
    () => this.mode() === 'verify-email' || this.mode() === 'reset-password',
  );
  protected readonly needsPassword = computed(() =>
    ['sign-in', 'register', 'reset-password'].includes(this.mode()),
  );
  protected readonly needsConfirmation = computed(
    () => this.mode() === 'register' || this.mode() === 'reset-password',
  );
  protected readonly showPassword = linkedSignal(() => {
    this.mode();
    return false;
  });
  protected readonly resending = signal(false);
  protected readonly sessionReady = computed(
    () => !['loading', 'unavailable'].includes(this.auth.state().kind),
  );
  protected readonly busy = computed(() => this.resending() || this.authForm().submitting());
  protected readonly resent = linkedSignal(() => {
    this.mode();
    return false;
  });
  protected readonly errorMessage = linkedSignal(() => {
    this.mode();
    return '';
  });
  private readonly model = linkedSignal<AuthInput>(() => {
    this.mode();
    return {
      email: this.email() || (typeof this.carriedEmail === 'string' ? this.carriedEmail : ''),
      password: '',
      confirmPassword: '',
      code: '',
    };
  });
  protected readonly authForm = form(
    this.model,
    (schema) => {
      required(schema.email, { message: 'Enter your email address.' });
      email(schema.email, { message: 'Enter a valid email address.' });
      maxLength(schema.email, 120, { message: 'Use 120 characters or fewer.' });
      if (this.sampleAccount)
        pattern(schema.email, /^[a-z0-9._+-]+@example\.test$/i, {
          message: 'Use a sample example.test address.',
        });
      required(schema.password, { when: () => this.needsPassword(), message: 'Enter a password.' });
      minLength(schema.password, 8, {
        when: () => this.needsConfirmation(),
        message: 'Use at least 8 characters.',
      });
      maxLength(schema.password, 128, { message: 'Use 128 characters or fewer.' });
      required(schema.confirmPassword, {
        when: () => this.needsConfirmation(),
        message: 'Confirm your password.',
      });
      validate(schema.confirmPassword, ({ value, valueOf }) =>
        this.needsConfirmation() && value() !== valueOf(schema.password)
          ? { kind: 'mismatch', message: 'Passwords do not match.' }
          : null,
      );
      required(schema.code, { when: () => this.needsCode(), message: 'Enter the code.' });
      maxLength(schema.code, 6, { message: 'Enter the 6-digit code.' });
      pattern(schema.code, /^\d{6}$/, {
        when: () => this.needsCode(),
        message: 'Enter the 6-digit code.',
      });
    },
    {
      submission: {
        action: async (field) => this.submit(field().value()),
        onInvalid: (field) => {
          if (field.email().invalid()) field.email().focusBoundControl();
          else if (this.needsCode() && field.code().invalid()) field.code().focusBoundControl();
          else if (this.needsPassword() && field.password().invalid())
            field.password().focusBoundControl();
          else if (this.needsConfirmation() && field.confirmPassword().invalid())
            field.confirmPassword().focusBoundControl();
        },
      },
    },
  );
  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }
  protected fillSample(): void {
    this.model.set({
      email: 'demo@example.test',
      password: 'sample-password',
      confirmPassword: '',
      code: '',
    });
    this.authForm.email().focusBoundControl();
  }
  protected fillSampleCode(): void {
    this.model.update((value) => ({ ...value, code: '123456' }));
    this.authForm.code().focusBoundControl();
  }
  protected async resend(): Promise<void> {
    if (this.busy() || this.authForm.email().invalid() || !this.sessionReady()) return;
    this.resending.set(true);
    this.resent.set(false);
    this.errorMessage.set('');
    try {
      await this.api.resend(this.mode(), this.model().email);
      this.resent.set(true);
    } catch (error) {
      this.errorMessage.set(authError(error));
    } finally {
      this.resending.set(false);
    }
  }
  private async submit(value: AuthInput): Promise<void> {
    if (this.resending() || !this.sessionReady()) return;
    this.errorMessage.set('');
    const mode = this.mode();
    try {
      await this.api.submit(mode, value);
      switch (mode) {
        case 'sign-in':
          this.auth.refresh();
          if ((await this.auth.whenSettled()).kind !== 'authenticated') {
            this.errorMessage.set('Sign-in could not be confirmed. Please try again.');
            return;
          }
          await this.router.navigateByUrl(
            this.returnUrl() === '/auth/account' ? '/auth/account' : '/',
            { replaceUrl: true },
          );
          break;
        case 'register':
          this.auth.refresh();
          await this.router.navigate(['/auth/verify-email'], {
            state: { email: value.email },
            queryParams: this.sampleAccount ? { email: value.email } : {},
          });
          break;
        case 'forgot-password':
          await this.router.navigate(['/auth/reset-password'], {
            state: { email: value.email },
            queryParams: this.sampleAccount ? { email: value.email } : {},
          });
          break;
        case 'verify-email':
        case 'reset-password':
          this.auth.refresh();
          await this.router.navigate(['/auth/sign-in'], {
            state: { email: value.email },
            queryParams: {
              ...(this.sampleAccount ? { email: value.email } : {}),
              completed: mode === 'verify-email' ? 'verified' : 'reset',
            },
          });
          break;
      }
    } catch (error) {
      if (mode === 'sign-in' && error instanceof HttpErrorResponse && error.status === 409) {
        await this.router.navigate(['/auth/verify-email'], {
          state: { email: value.email },
          queryParams: this.sampleAccount ? { email: value.email } : {},
        });
      } else {
        this.errorMessage.set(authError(error));
        if (error instanceof HttpErrorResponse && error.status === 401 && this.needsPassword())
          this.authForm.password().focusBoundControl();
        else if (error instanceof HttpErrorResponse && error.status === 422 && this.needsCode())
          this.authForm.code().focusBoundControl();
      }
    }
  }
}
