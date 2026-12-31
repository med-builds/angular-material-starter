export type AuthMode =
  'sign-in' | 'register' | 'verify-email' | 'forgot-password' | 'reset-password';
export interface AuthInput {
  email: string;
  password: string;
  confirmPassword: string;
  code: string;
}
// Titles and submit actions, with instructions only where the next step needs them.
export const authCopy = {
  'sign-in': { title: 'Sign in', description: '', action: 'Sign in' },
  register: { title: 'Create account', description: '', action: 'Create account' },
  'verify-email': {
    title: 'Verify email',
    description: 'Enter your verification code.',
    action: 'Verify email',
  },
  'forgot-password': {
    title: 'Forgot password?',
    description: 'Enter your email to request a reset code.',
    action: 'Send code',
  },
  'reset-password': {
    title: 'Reset password',
    description: 'Enter the reset code and a new password.',
    action: 'Reset password',
  },
} satisfies Record<AuthMode, { title: string; description: string; action: string }>;
