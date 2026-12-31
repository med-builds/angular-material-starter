export interface AuthInput {
  email: string;
  password: string;
  confirmPassword: string;
  code: string;
}
export const authCopy = {
  'sign-in': { title: 'Sign in', action: 'Sign in' },
  register: { title: 'Create account', action: 'Create account' },
  'verify-email': { title: 'Verify email', action: 'Verify email' },
  'forgot-password': { title: 'Forgot password?', action: 'Send code' },
  'reset-password': { title: 'Reset password', action: 'Reset password' },
} as const satisfies Record<string, { title: string; action: string }>;

export type AuthMode = keyof typeof authCopy;
