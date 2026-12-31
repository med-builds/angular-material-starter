import { createServer } from '@msw/serve';
import { createAuthHandlers } from './handlers.mjs';

// The existing Angular /api proxy targets port 8080.
const server = createServer(...createAuthHandlers());
server.listen(8080, 'localhost', () =>
  console.log('Mock auth listening at http://localhost:8080 (no real accounts)'),
);
process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());
