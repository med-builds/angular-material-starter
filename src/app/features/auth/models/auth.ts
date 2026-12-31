export type AuthMode =
  'sign-in' | 'register' | 'verify-email' | 'forgot-password' | 'reset-password';
export interface AuthInput {
  email: string;
  password: string;
  confirmPassword: string;
  code: string;
}
export const authCopy = {
  'sign-in': { title: 'Welcome back', description: 'Sign in to your account.', action: 'Sign in' },
  register: {
    title: 'Create your account',
    description: 'Get started with your email address.',
    action: 'Create account',
  },
  'verify-email': {
    title: 'Verify your email',
    description: 'Enter the verification code for your account.',
    action: 'Verify email',
  },
  'forgot-password': {
    title: 'Reset your password',
    description: 'Request a password reset code.',
    action: 'Continue',
  },
  'reset-password': {
    title: 'Choose a new password',
    description: 'Enter your reset code and new password.',
    action: 'Reset password',
  },
} satisfies Record<AuthMode, { title: string; description: string; action: string }>;
