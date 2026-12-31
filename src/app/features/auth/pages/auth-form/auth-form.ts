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
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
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
    MatInput,
    FormField,
    FormRoot,
    RouterLink,
  ],
  template: `
    <div class="design-touch-actions mx-auto max-w-md">
      <section class="rounded-xl bg-surface-container-low p-4 medium:p-8">
        <h1 id="auth-heading" tabindex="-1" data-route-focus class="type-headline-md-emphasized">
          {{ copy().title }}
        </h1>
        <p id="auth-description" class="mt-2 type-body-md text-on-surface-variant">
          {{ copy().description }}
        </p>
        @if (sampleAccount) {
          <p
            class="mt-4 rounded-lg bg-secondary-container p-3 type-body-sm text-on-secondary-container"
          >
            Sample accounts only. Use example.test addresses and made-up passwords; no real email is
            sent.
          </p>
          @if (mode() === 'sign-in') {
            <button matButton type="button" class="mt-2" (click)="fillSample()">
              Use sample account
            </button>
          }
          @if (needsCode()) {
            <p class="mt-3 type-body-md">Sample code: <strong>123456</strong></p>
            <button matButton type="button" class="mt-1" (click)="fillSampleCode()">
              Use sample code
            </button>
          }
        }
        @if (completed() === 'verified') {
          <p
            role="status"
            class="mt-4 rounded-lg bg-primary-container p-3 type-body-md text-on-primary-container"
          >
            Email verified. You can now sign in.
          </p>
        } @else if (completed() === 'reset') {
          <p
            role="status"
            class="mt-4 rounded-lg bg-primary-container p-3 type-body-md text-on-primary-container"
          >
            Password reset. Sign in with your new password.
          </p>
        }
        @if (auth.state().kind === 'unavailable') {
          <p role="alert" class="mt-4 text-error">Authentication is unavailable.</p>
          <button matButton type="button" (click)="auth.refresh()">Retry</button>
        }
        <p role="status" aria-atomic="true" class="sr-only">
          {{
            authForm().submitting()
              ? 'Submitting. Please wait.'
              : resending()
                ? 'Requesting a new code.'
                : auth.state().kind === 'loading'
                  ? 'Checking session.'
                  : sampleFilled()
                    ? 'Sample details filled.'
                    : ''
          }}
        </p>
        <form
          [formRoot]="authForm"
          [attr.id]="'auth-' + mode()"
          aria-labelledby="auth-heading"
          aria-describedby="auth-description"
          [attr.aria-busy]="authForm().submitting() || resending()"
          class="mt-6 flex flex-col gap-4"
        >
          <mat-form-field class="w-full" subscriptSizing="dynamic">
            <mat-label>Email address</mat-label>
            <input
              matInput
              type="email"
              [id]="'auth-' + mode() + '-email'"
              autocapitalize="none"
              spellcheck="false"
              inputmode="email"
              [attr.enterkeyhint]="needsPassword() || needsCode() ? 'next' : 'go'"
              [autocomplete]="sampleAccount ? 'off' : 'username'"
              [formField]="authForm.email"
              [attr.aria-invalid]="
                authForm.email().touched() && authForm.email().invalid() ? 'true' : null
              "
            />
            @if (authForm.email().errors()[0]; as error) {
              <mat-error>{{ error.message }}</mat-error>
            }
          </mat-form-field>
          @if (needsCode()) {
            <mat-form-field class="w-full" subscriptSizing="dynamic">
              <mat-label>Verification code</mat-label>
              <input
                matInput
                [id]="'auth-' + mode() + '-code'"
                type="text"
                inputmode="numeric"
                [attr.enterkeyhint]="needsPassword() ? 'next' : 'go'"
                autocomplete="one-time-code"
                [formField]="authForm.code"
                [attr.aria-invalid]="
                  authForm.code().touched() && authForm.code().invalid() ? 'true' : null
                "
              />
              <mat-hint>6-digit code. You can paste it.</mat-hint>
              @if (authForm.code().errors()[0]; as error) {
                <mat-error>{{ error.message }}</mat-error>
              }
            </mat-form-field>
          }
          @if (needsPassword()) {
            <mat-form-field class="w-full" subscriptSizing="dynamic">
              <mat-label>{{ mode() === 'reset-password' ? 'New password' : 'Password' }}</mat-label>
              <input
                matInput
                [id]="'auth-' + mode() + '-password'"
                [type]="showPassword() ? 'text' : 'password'"
                autocapitalize="none"
                spellcheck="false"
                [attr.enterkeyhint]="needsConfirmation() ? 'next' : 'go'"
                [autocomplete]="
                  sampleAccount ? 'off' : mode() === 'sign-in' ? 'current-password' : 'new-password'
                "
                [formField]="authForm.password"
                [attr.aria-invalid]="
                  authForm.password().touched() && authForm.password().invalid() ? 'true' : null
                "
              />
              @if (needsConfirmation()) {
                <mat-hint>At least 8 characters.</mat-hint>
              }
              @if (authForm.password().errors()[0]; as error) {
                <mat-error>{{ error.message }}</mat-error>
              }
            </mat-form-field>
            @if (needsConfirmation()) {
              <mat-form-field class="w-full" subscriptSizing="dynamic">
                <mat-label>Confirm password</mat-label>
                <input
                  matInput
                  [id]="'auth-' + mode() + '-confirm-password'"
                  [type]="showPassword() ? 'text' : 'password'"
                  autocapitalize="none"
                  spellcheck="false"
                  enterkeyhint="go"
                  [autocomplete]="sampleAccount ? 'off' : 'new-password'"
                  [formField]="authForm.confirmPassword"
                  [attr.aria-invalid]="
                    authForm.confirmPassword().touched() && authForm.confirmPassword().invalid()
                      ? 'true'
                      : null
                  "
                />
                @if (authForm.confirmPassword().errors()[0]; as error) {
                  <mat-error>{{ error.message }}</mat-error>
                }
              </mat-form-field>
            }
            <button
              matButton
              type="button"
              class="self-start"
              [attr.aria-controls]="
                'auth-' +
                mode() +
                '-password' +
                (needsConfirmation() ? ' auth-' + mode() + '-confirm-password' : '')
              "
              (click)="showPassword.update((v) => !v)"
            >
              {{ showPassword() ? 'Hide password' : 'Show password' }}
            </button>
          }
          <p
            role="alert"
            aria-atomic="true"
            [class.sr-only]="!errorMessage()"
            [class.rounded-md]="!!errorMessage()"
            [class.bg-error-container]="!!errorMessage()"
            [class.p-3]="!!errorMessage()"
            class="type-body-md text-on-error-container"
          >
            {{ errorMessage() }}
          </p>
          @if (mode() === 'sign-in') {
            <a
              matButton
              routerLink="/auth/forgot-password"
              [state]="{ email: authForm.email().value() }"
              class="self-end"
              >Forgot password?</a
            >
          }
          @if (needsCode()) {
            <button
              matButton
              type="button"
              class="self-start"
              [disabled]="
                resending() ||
                authForm.email().invalid() ||
                authForm().submitting() ||
                auth.state().kind === 'loading' ||
                auth.state().kind === 'unavailable'
              "
              [disabledInteractive]="true"
              (click)="resend()"
            >
              Resend code
            </button>
            @if (resent()) {
              <p role="status" class="type-body-sm text-on-surface-variant">
                {{
                  sampleAccount
                    ? 'Sample code refreshed. Use 123456.'
                    : 'If eligible, a new code has been requested.'
                }}
              </p>
            }
          }
          <button
            matButton="filled"
            class="design-primary-action w-full"
            type="submit"
            [disabledInteractive]="true"
            [disabled]="
              resending() ||
              authForm().submitting() ||
              auth.state().kind === 'loading' ||
              auth.state().kind === 'unavailable'
            "
          >
            {{ copy().action }}
          </button>
        </form>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-1">
          @if (mode() === 'sign-in') {
            <span class="type-body-sm text-on-surface-variant">New here?</span
            ><a matButton routerLink="/auth/register" [state]="{ email: authForm.email().value() }"
              >Create account</a
            >
          } @else {
            <a matButton routerLink="/auth/sign-in" [state]="{ email: authForm.email().value() }"
              >Back to sign in</a
            >
          }
        </div>
      </section>
      <a matButton routerLink="/" class="mt-4">Back to home</a>
    </div>
  `,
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
  protected readonly sampleFilled = linkedSignal(() => {
    this.mode();
    return false;
  });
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
  protected fillSample(): void {
    this.model.set({
      email: 'demo@example.test',
      password: 'sample-password',
      confirmPassword: '',
      code: '',
    });
    this.sampleFilled.set(true);
    this.authForm.email().focusBoundControl();
  }
  protected fillSampleCode(): void {
    this.model.update((value) => ({ ...value, code: '123456' }));
    this.authForm.code().focusBoundControl();
  }
  protected async resend(): Promise<void> {
    if (
      this.resending() ||
      this.authForm().submitting() ||
      this.authForm.email().invalid() ||
      ['loading', 'unavailable'].includes(this.auth.state().kind)
    )
      return;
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
    if (this.resending() || ['loading', 'unavailable'].includes(this.auth.state().kind)) return;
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
