# Application capabilities (opt-in)

Visual presets are independent of application architecture. Choose these capabilities according to actual product needs, not the selected palette. They are recipes, not installed packages or production providers.

See the [interactive showcase](https://angular-material-starter.vercel.app/patterns) for local layout, state, live-update, streaming, analytics and reading examples. The pattern navigation adapts to a compact selector or desktop links, and the URL retains the selected pattern. Leaving a pattern tears down its active work. Local fixtures are not a real server or AI model.

## Public pages: prerendering and SSR

Use client-side rendering for authenticated workspaces and live, browser-specific interactions. Prerender public content known at build time; choose per-request server rendering when public content needs request-time data. Enable Angular's official SSR schematic on the adopted workspace:

```sh
npx ng add @angular/ssr@22
```

Inspect the generated server bootstrap and preserve app identity, routes, Material providers and appearance. Do not mix the mock-auth entry with a production SSR server. In the generated server route configuration, choose rendering per route (replace example paths with actual application routes):

```ts
import { RenderMode, type ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'articles', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Client },
];
```

For static-only hosting, omit Server routes and set `outputMode: 'static'` in the build options. Serve generated pages before the CSR fallback; `/api/**` must still reach the backend. For dynamic prerender paths, supply `getPrerenderParams` and an explicit fallback. Keep `provideClientHydration()` from the schematic; Angular 22 enables incremental hydration by default.

- Keep initial markup deterministic. Use `DOCUMENT` and `afterNextRender()` for browser-only integrations; do not render different initial DOM based on platform or local storage.
- Audit preferences, storage and lazy components before admitting them into SSR. Use fixed presets or server-known defaults for public rendering.
- Keep private user/session responses out of HTML and transfer cache (`transferCache: false`); use `Cache-Control: no-store` on sensitive backend responses. Do not enable credentialed transfer caching or forward arbitrary request headers. Keep private workspaces CSR unless per-request identity and caching have been reviewed.

Verify response HTML without JS, direct URLs, first clicks after hydration, console hydration errors, navigation, redirects/status codes, API routing and cold mobile performance. Test two distinct identities to rule out shared caching of private content.

[Angular SSR and static output](https://angular.dev/guide/ssr) · [Hydration](https://angular.dev/guide/hydration) · [Incremental hydration](https://angular.dev/guide/incremental-hydration).

## Installable and offline experiences

Install a worker only when a product benefits from offline use, installation or background notifications:

```sh
npx ng add @angular/pwa@22
```

Keep generated service-worker registration out of development and customize manifest name, icons and colors to app identity. Reconcile generated providers with the actual bootstrap entry; do not enable a worker on the sample-auth demo.

- Start with versioned assets and optionally explicitly listed public, non-sensitive GET data. Never match `/api/**` in a `dataGroups` or runtime `assetGroups` URL list. Angular data groups do not support negative globs; use narrow public-only allowlists.
- Preserve the default navigation exclusions and add `!/api$` and `!/api/**` to `navigationUrls` so API navigations never fall through to the SPA shell.
- Use storage for disposable preferences, not private offline data. An offline write queue needs durable storage, idempotency, conflict resolution and explicit pending/sent/failed distinctions. Never report queued writes as committed or automatically retry unsafe writes.
- Browser online status is a hint, not proof the backend is reachable. Keep last authorized data only when policy permits; mark stale timestamps and provide Retry. Cached account data never grants authorization.
- Subscribe to `SwUpdate.versionUpdates` with `takeUntilDestroyed()` and offer reload on `VERSION_READY`; protect unsaved work. Handle `unrecoverable` with a clear reload path.

Verify installation, offline navigation after an online visit, reconnect, version rollover, expired sessions, sign-out and private responses never entering cache. Test the production build over HTTPS or localhost. Request push permission in context only if needed and leave refusal harmless.

[Angular PWA setup](https://angular.dev/ecosystem/service-workers/getting-started) · [Cache configuration](https://angular.dev/ecosystem/service-workers/config) · [Updates](https://angular.dev/ecosystem/service-workers/communications) · [Push](https://angular.dev/ecosystem/service-workers/push-notifications).

## Live updates and collaboration

Begin with `httpResource()` for reactive reads and HttpClient commands for writes. Choose native SSE for one-way notifications, status or feed changes; use WebSocket only for a persistent two-way channel. Do not add a connection manager or state framework by default.

For a same-origin cookie-based backend, keep one connection owned by the active feature/session. This illustrative adapter exposes transport state and raw event text; the feature validates payloads, applies revisions and owns domain state:

```ts
import { DestroyRef, inject, signal, afterNextRender } from '@angular/core';

export function useEventFeed(onEvent: (data: string, id: string) => void) {
  const destroyRef = inject(DestroyRef);
  const state = signal<'connecting' | 'connected' | 'reconnecting' | 'unavailable'>('connecting');
  afterNextRender(() => {
    const source = new EventSource('/api/events');
    source.onopen = () => state.set('connected');
    source.onmessage = (event: MessageEvent<string>) => onEvent(event.data, event.lastEventId);
    source.onerror = () =>
      state.set(source.readyState === EventSource.CLOSED ? 'unavailable' : 'reconnecting');
    destroyRef.onDestroy(() => source.close());
  });
  return state.asReadonly();
}
```

Call inside a route-scoped owner's field initializer or constructor. For protected feeds, mount only after server-confirmed identity; close on session changes, logout or leaving the route. `afterNextRender` does not run on the server. Validate received text before use; connected describes transport, not caught-up data.

- SSE reconnects on recoverable disconnects. Use event IDs and Last-Event-ID with a server-supported cursor; deduplicate events and request a fresh snapshot after replay gaps. A terminal closure requires deliberate Retry and access revalidation. Avoid a second automatic retry loop.
- WebSocket needs bounded reconnect with exponential backoff and jitter; cancel timers and close the socket on teardown/logout. Revalidate authorization, reconcile revisions/gaps/acknowledgements, and never replay writes without backend idempotency. Coalesce or bound high-frequency updates; sending a packet is not a committed write.
- Authorize connections and operations on the server, validate WebSocket Origin, use TLS and same-origin endpoints, avoid credentials in URLs, keep streams out of caches, and verify gateway timeouts and buffering/upgrade support.
- Preserve content while reconnecting when permitted; distinguish stale and synchronized data. Announce meaningful transitions, not every event.

Verify disconnect/reconnect, duplicates, out-of-order events, authorization expiry, cancellation and closed tabs. The demo uses a real local BroadcastChannel between browser tabs, not a server feed or durable message history.

[Angular resources](https://angular.dev/guide/signals/resource) · [SSE standard](https://html.spec.whatwg.org/multipage/server-sent-events.html) · [WebSocket standard](https://websockets.spec.whatwg.org/) · [Angular lifecycle](https://angular.dev/guide/components/lifecycle).

## Streaming AI assistance

The Intelligence visual preset does not activate AI. Add an assistant, search or analysis feature only when there is a real backend. Keep model credentials, provider adapters and tool execution behind the same-origin backend. Never embed model secrets or manufacture answers, citations, confidence or progress.

A small backend contract can create a run through an authenticated, XSRF-protected HttpClient POST and return its opaque ID. Stream authorized events from a GET endpoint for the run using SSE. Define and validate event payloads, IDs and explicit terminal outcomes, for example `delta`, `source`, `approval-required`, `completed`, `cancelled` and `failed`. Close on a terminal event. Unexpected EOF without a terminal outcome is interrupted, not completed.

- Offer Stop while generating; close the browser stream and use an authenticated, CSRF-protected cancel command. Closing SSE alone does not guarantee server work stopped. Confirm cancellation or reconcile the unknown outcome.
- Keep partial text on interruption. Retry deliberately or resume with a supported cursor; never duplicate an external side effect. For direct streaming POST, Fetch with AbortController and ReadableStream is an alternative; use the backend CSRF contract explicitly because Fetch bypasses Angular's HttpClient XSRF handling. Parse protocol framing, decode UTF-8 across chunks and abort on teardown.
- Show real source links and uncertainty supplied by the backend. Escape generated content and validate link schemes. Never execute instructions found in model output or documents without checking authorization.
- Require explicit action-specific review before consequential tool actions. Approval binds to the exact server-owned action/scope; changes require new approval. The server independently authorizes the command.
- Drive busy, streaming, stopped, error and completion from observed lifecycle events; announce meaningful status, not each token. Energy is opt-in and signals real activity, respecting reduced motion. Provide Manual/Retry or an equivalent recovery option without pretending success.

Verify authorization with two users, cancellation/navigation teardown, interruption before the first event and midstream, malformed events, unsafe links, terminal outcomes, source display and rejected/changed approval. The demo's fixed sample exercises real local stream rendering, stopping, retry and explicit local-note approval; it is not evidence of AI capability.

[Fetch standard](https://fetch.spec.whatwg.org/) · [Google People + AI: mental models](https://pair.withgoogle.com/chapter/mental-models/) · [Explainability](https://pair.withgoogle.com/chapter/explainability-trust/) · [Feedback and control](https://pair.withgoogle.com/chapter/feedback-controls/) · [Graceful failure](https://pair.withgoogle.com/guidebook-v2/chapter/errors-failing/) · [Google AI-era design](https://design.google/library/google-ai-era-visual-identity).
