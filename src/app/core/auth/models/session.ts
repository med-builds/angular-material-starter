export interface SessionUser {
  id: string;
  displayName: string;
  email?: string;
  roles: readonly string[];
}

export type SessionResponse = { authenticated: false } | { authenticated: true; user: SessionUser };

export type AuthState =
  | { kind: 'disabled' | 'loading' | 'anonymous' | 'unavailable' }
  | { kind: 'authenticated'; user: SessionUser };

// Fail closed on unexpected backend responses. Copy only the session metadata
// needed by the UI; never accept tokens or trust claims for server authorization.
export function parseSession(value: unknown): SessionResponse {
  if (!value || typeof value !== 'object' || !('authenticated' in value)) {
    throw new TypeError('Invalid session response');
  }
  if (value.authenticated === false) return { authenticated: false };
  if (
    value.authenticated !== true ||
    !('user' in value) ||
    !value.user ||
    typeof value.user !== 'object'
  ) {
    throw new TypeError('Invalid session response');
  }
  const user = value.user as Record<string, unknown>;
  if (
    typeof user['id'] !== 'string' ||
    !user['id'].trim() ||
    typeof user['displayName'] !== 'string' ||
    !user['displayName'].trim() ||
    !Array.isArray(user['roles']) ||
    !user['roles'].every((role) => typeof role === 'string') ||
    (user['email'] !== undefined && typeof user['email'] !== 'string')
  ) {
    throw new TypeError('Invalid session user');
  }
  return {
    authenticated: true,
    user: {
      id: user['id'],
      displayName: user['displayName'],
      roles: [...user['roles']],
      ...(typeof user['email'] === 'string' ? { email: user['email'] } : {}),
    },
  };
}
