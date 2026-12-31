import { getResponse } from 'msw';
import { createAuthHandlers } from './handlers.mjs';

const handlers = createAuthHandlers({ secure: true });

// Vercel's web-standard Request/Response function adapter. Same MSW handlers
// as the standalone local server; no second router or custom server framework.
export default async function handleMockAuth(request) {
  if (process.env.STARTER_MOCK_AUTH !== 'true') {
    return Response.json(
      { error: 'Mock auth disabled' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  return (
    (await getResponse(handlers, request)) ??
    Response.json({ error: 'Not found' }, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  );
}
