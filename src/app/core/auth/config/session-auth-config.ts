import {
  type EnvironmentProviders,
  InjectionToken,
  Type,
  makeEnvironmentProviders,
} from '@angular/core';

// The core may be used without a shell or with any feature-owned account UI.
export interface SessionAuthConfig {
  formRoutes?: boolean;
  sampleAccount?: boolean;
  loadAccount?: () => Promise<Type<unknown>>;
}

// No provider means no auth UI, implementation chunk, or network request.
export const SESSION_AUTH_CONFIG = new InjectionToken<SessionAuthConfig | null>(
  'Session auth config',
  {
    factory: () => null,
  },
);

// Same-origin API only. OAuth and identity provider configuration live on the backend.
export const sessionAuthEndpoints = {
  session: '/api/auth/session',
  login: '/api/auth/login',
  logout: '/api/auth/logout',
} as const;

export function provideSessionAuth(config: SessionAuthConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: SESSION_AUTH_CONFIG, useValue: config }]);
}
