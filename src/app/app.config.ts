import { configureApplication } from './core/config/application-config';
import { routes } from './app.routes';

// Opt in with provideSessionAuth({ loadAccount: ... }) after connecting the session API.
export const appConfig = configureApplication(routes);
