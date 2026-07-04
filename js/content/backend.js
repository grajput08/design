export default {
  id: "backend",
  title: "Backend Fundamentals",
  description:
    "HTTP, REST, GraphQL, CORS, status codes, headers, and API security — exactly the backend depth a frontend developer is expected to have.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Frontend interviews test backend knowledge from the frontend's vantage point: can you consume APIs correctly, debug the network tab like a pro, and reason about security at the browser boundary? Nobody expects you to shard a database — everybody expects you to explain CORS without hand-waving." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "HTTP and HTTPS" },
    { type: "list", items: [
      "HTTP is a stateless request/response protocol: method + URL + headers + optional body → status + headers + body. Statelessness is why cookies/tokens exist — every request must carry its own identity.",
      "**HTTPS** = HTTP over TLS: encryption (nobody reads it), integrity (nobody alters it), authentication (you're talking to the real server — certificates + CA chain). Non-negotiable because: credentials/session theft on shared networks, and browsers gate modern APIs (service workers, geolocation, HTTP/2) behind secure contexts.",
      "**Versions**: HTTP/1.1 — one request at a time per connection (head-of-line blocking; the old 6-connection limit and sprite/concat hacks). **HTTP/2** — multiplexed streams over one connection, header compression, prioritization. **HTTP/3/QUIC** — over UDP, kills transport-level HOL blocking, faster handshakes on lossy mobile networks.",
    ]},
    { type: "h3", text: "Methods and idempotency" },
    { type: "table", headers: ["Method", "Meaning", "Idempotent?", "Body?"], rows: [
      ["GET", "Read; cacheable; never mutate on GET", "Yes", "No"],
      ["POST", "Create / non-idempotent action", "No", "Yes"],
      ["PUT", "Replace entire resource", "Yes", "Yes"],
      ["PATCH", "Partial update", "Not guaranteed", "Yes"],
      ["DELETE", "Remove", "Yes", "Rarely"],
      ["OPTIONS", "Capabilities — CORS preflight lives here", "Yes", "No"],
      ["HEAD", "GET without the body (existence/size checks)", "Yes", "No"],
    ]},
    { type: "p", text: "**Idempotent** = same result no matter how many times you repeat it. Why frontends care: safe retry logic (retry idempotent requests freely; POSTs need idempotency keys), and why forms warn on resubmission." },
    { type: "h3", text: "Status codes — the ones that matter" },
    { type: "table", headers: ["Code", "Meaning", "Frontend reaction"], rows: [
      ["200 / 201 / 204", "OK / Created / No content", "Proceed; 204 has no body to parse"],
      ["301 / 302 / 304", "Moved permanently / temporarily / Not modified", "304 = your cache is valid (ETag flow)"],
      ["400", "Bad request (validation)", "Show field errors; don't retry as-is"],
      ["401", "Unauthenticated — who are you?", "Trigger token refresh or login flow"],
      ["403", "Unauthorized — you can't do this", "Show 'no access'; do NOT loop refresh"],
      ["404 / 409 / 410", "Not found / Conflict / Gone", "409 = optimistic-concurrency or duplicate"],
      ["422", "Semantic validation failure", "Field-level error display"],
      ["429", "Rate limited", "Back off; honor Retry-After header"],
      ["500 / 502 / 503 / 504", "Server error / bad gateway / unavailable / timeout", "Retry with backoff + jitter; show degraded UI"],
    ]},
    { type: "callout", kind: "tip", title: "401 vs 403 — the guaranteed question", body: "401 = authentication problem (missing/expired credentials — fixable by logging in or refreshing the token). 403 = authorization problem (valid identity, insufficient rights — refreshing won't help). Your API client should branch on exactly this." },
    { type: "h3", text: "Headers a frontend dev should know cold" },
    { type: "list", items: [
      "**Request**: Authorization (Bearer …), Content-Type, Accept, Cookie, Origin (sent automatically cross-origin), If-None-Match (ETag revalidation).",
      "**Response**: Content-Type, Set-Cookie, Cache-Control/ETag, Access-Control-Allow-* (CORS), Content-Encoding.",
      "**Security response headers**: Content-Security-Policy (XSS containment), Strict-Transport-Security, X-Content-Type-Options: nosniff, X-Frame-Options / frame-ancestors (clickjacking).",
      "Custom headers (X-Request-Id) trigger CORS preflight — a real debugging gotcha.",
    ]},

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "REST API design" },
    { type: "code", lang: "js", title: "RESTful conventions", code:
`GET    /api/orders            // list (filter: ?status=paid&page=2)
POST   /api/orders            // create → 201 + Location header
GET    /api/orders/42         // read one
PATCH  /api/orders/42         // partial update
DELETE /api/orders/42         // remove → 204
GET    /api/orders/42/items   // nested resources (one level max)

// Errors: consistent envelope the frontend can rely on
// { "error": { "code": "VALIDATION", "message": "…",
//              "fields": { "email": "Invalid format" } } }` },
    { type: "list", items: [
      "Resources are **nouns**; methods carry the verbs. Plural, lowercase, kebab. Versioning via /v1/ or headers.",
      "Pagination: **offset** (?page=) — simple, breaks under insertion, expensive deep; **cursor** (?after=xyz) — stable and fast, no random page jumps. Feeds → cursor; admin tables → offset. This trade-off is a common interview probe.",
      "Filtering/sorting/search as query params; sparse fieldsets (?fields=) or expansion (?include=) to tune payloads.",
    ]},
    { type: "h3", text: "GraphQL vs REST" },
    { type: "table", headers: ["", "REST", "GraphQL"], rows: [
      ["Data shape", "Server decides per endpoint", "Client queries exactly what it needs"],
      ["Over/under-fetching", "Common (fixed payloads, N+1 round trips)", "Solved by design (one query, nested data)"],
      ["Caching", "HTTP-native (URLs, CDN, 304s)", "Harder — POSTs to one endpoint; needs client cache (Apollo) / persisted queries"],
      ["Typing/tooling", "OpenAPI (optional)", "Schema-first, introspection, codegen built in"],
      ["Failure model", "Status codes", "200 with an errors array — clients must check both"],
      ["Fits", "Simple/resource-shaped APIs, public APIs, file-ish transfers", "Many clients with different data needs, aggregating microservices, complex nested UIs"],
    ]},
    { type: "p", text: "The balanced senior take: GraphQL shines when many frontends need different slices of a rich graph (mobile vs web vs partner); REST wins on cache simplicity and operational familiarity. Mention the costs too: query complexity limits, caching effort, and that BFF (backend-for-frontend) endpoints often solve over-fetching without adopting GraphQL." },
    { type: "h3", text: "CORS — explain it properly" },
    { type: "code", lang: "js", code:
`// Browser-only security: the Same-Origin Policy blocks reading
// cross-origin responses unless the SERVER opts in.

// Simple request (GET/POST with simple headers):
//   browser sends Origin → server replies
//   Access-Control-Allow-Origin: https://app.example.com → JS may read it.

// Preflighted request (PUT/DELETE, JSON content-type, custom headers):
//   1) browser sends OPTIONS with Access-Control-Request-Method/Headers
//   2) server must answer with Allow-Origin + Allow-Methods + Allow-Headers
//   3) only then does the real request fire.

// With cookies (credentials: "include"):
//   server must ALSO send Access-Control-Allow-Credentials: true
//   and Allow-Origin must be the EXACT origin — "*" is forbidden.` },
    { type: "list", items: [
      "CORS is enforced **by the browser**, protecting **users**, not your API — curl ignores it entirely. Server-to-server has no CORS.",
      "It's a **read** block: the request often reaches the server; the browser just refuses to hand the response to JS.",
      "Fixes are always server-side (correct headers) or architectural (same-origin proxy/BFF). There is no legitimate client-side 'disable CORS'.",
      "An 'origin' = scheme + host + port. api.example.com is cross-origin from example.com.",
    ]},
    { type: "h3", text: "Cookies vs sessions vs JWT (overview)" },
    { type: "p", text: "**Session**: server stores state, browser holds an opaque session-id cookie; revocation is trivial (delete server-side), but needs a session store shared across instances. **JWT**: self-contained signed token — stateless verification anywhere, but revocation is hard (short expiry + refresh tokens as mitigation) and payloads are readable (base64, not encrypted — never put secrets in them). Full flows, storage decisions, and refresh mechanics are in the [Authentication](#/authentication) section." },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Rate limiting" },
    { type: "list", items: [
      "Server algorithms to name-drop with one line each: fixed window (simple, bursty at edges), sliding window (smoother), token bucket (allows bursts at sustained rate — most common), leaky bucket (constant drain).",
      "Frontend duties: honor **429 + Retry-After**, back off exponentially with jitter, dedupe/debounce chatty features (autocomplete!), queue non-urgent writes, and surface friendly 'slow down' UI instead of raw errors.",
      "Read the headers when offered: X-RateLimit-Limit / -Remaining / -Reset for proactive throttling.",
    ]},
    { type: "h3", text: "API security essentials (browser boundary)" },
    { type: "list", items: [
      "**XSS** — injected script runs as your origin, steals anything JS can touch. Defenses: framework escaping (don't dangerouslySetInnerHTML unsanitized), sanitize rich text (DOMPurify), CSP as backstop, HttpOnly cookies so tokens aren't stealable.",
      "**CSRF** — a malicious site makes the browser send *your* cookies with a forged request. Defenses: SameSite=Lax/Strict cookies (the modern default), CSRF tokens for cross-site-legit flows, checking Origin server-side. Pure-Bearer-token APIs (no cookies) are inherently CSRF-immune — say why.",
      "**Clickjacking** — invisible iframe overlay; frame-ancestors/X-Frame-Options.",
      "Secrets discipline: anything shipped to the browser is public (API keys in bundles are readable) — proxy privileged calls through your backend.",
      "Validate on the server always; client validation is UX, not security.",
    ]},
    { type: "h3", text: "Real-time: polling, SSE, WebSockets" },
    { type: "table", headers: ["Technique", "How", "Fits"], rows: [
      ["Short polling", "setInterval fetch", "Simple, cheap to build; wasteful; last resort"],
      ["Long polling", "Server holds request until data", "Legacy fallback"],
      ["SSE (EventSource)", "One-way server→client stream over HTTP", "Notifications, feeds, LLM token streams; auto-reconnect built in"],
      ["WebSocket", "Full-duplex persistent connection", "Chat, collaboration, games; needs heartbeat + reconnect logic"],
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A production-grade API client — the kind of code that shows you've internalized this section:" },
    { type: "code", lang: "js", code:
`async function apiFetch(path, { method = "GET", body, retries = 2, signal } = {}) {
  const res = await fetch("/api" + path, {
    method,
    credentials: "include",                    // HttpOnly session cookie
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  if (res.status === 401) {                    // authN: try refresh once
    const refreshed = await tryRefreshToken();
    if (refreshed) return apiFetch(path, { method, body, retries, signal });
    return redirectToLogin();
  }
  if (res.status === 403) throw new ApiError("FORBIDDEN", res);   // authZ: don't retry
  if (res.status === 429) {
    const wait = Number(res.headers.get("Retry-After") ?? 1) * 1000;
    await sleep(wait);
    return apiFetch(path, { method, body, retries, signal });
  }
  if (res.status >= 500 && retries > 0 && method === "GET") {      // idempotent only
    await sleep((3 - retries) * 400 + Math.random() * 200);        // backoff + jitter
    return apiFetch(path, { method, body, retries: retries - 1, signal });
  }
  if (!res.ok) throw new ApiError(await safeParse(res), res);

  return res.status === 204 ? null : res.json();
}` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "What happens when you type a URL and press Enter? (network half)", a: "DNS resolution (cache → resolver → authoritative) → TCP handshake → TLS handshake (cert validation, key exchange; TLS 1.3 = 1 RTT) → HTTP request with headers/cookies → server (CDN? cache? app server?) → response with status + headers + body → browser processes per the rendering pipeline (HTML section). Mention HTTP/2 connection reuse and where each stage can be optimized (DNS prefetch, preconnect, CDN, caching) to make it a senior answer." },
      { q: "PUT vs PATCH vs POST?", a: "POST creates or performs non-idempotent actions — two POSTs, two orders. PUT replaces the full resource at a known URL — idempotent; omitted fields are (semantically) cleared. PATCH applies a partial change — send only what changed; idempotency depends on the patch semantics. Practical frontend consequence: retry PUT/DELETE freely on network failure; POST needs an idempotency key to retry safely." },
      { q: "Explain caching headers end to end.", a: "Cache-Control directives: max-age (freshness lifetime), no-cache (store, but revalidate each use), no-store (never store), private/public (browser-only vs shared caches), s-maxage (CDN), immutable, stale-while-revalidate. Validation: server sends ETag/Last-Modified; client revalidates with If-None-Match/If-Modified-Since; 304 = reuse cached body. The production pattern: hashed static assets → max-age=1y immutable; HTML → no-cache; APIs → private or SWR on the CDN." },
      { q: "Why does my API call work in Postman but fail in the browser?", a: "Because CORS is browser-enforced. Postman/curl aren't subject to the Same-Origin Policy; the browser blocks JS from reading cross-origin responses unless the server sends Access-Control-Allow-Origin (and for credentials, Allow-Credentials + exact origin; for non-simple requests, correct preflight answers). Diagnosis: Network tab — did an OPTIONS preflight fail or is the ACAO header missing? Fix is server config or a proxy — never a browser extension in production." },
      { q: "What's a preflight request and what triggers it?", a: "An automatic OPTIONS request the browser sends before a 'non-simple' cross-origin request, asking permission: Access-Control-Request-Method/-Headers. Triggers: methods beyond GET/POST/HEAD, content types beyond form/text (JSON!), or any custom header (Authorization, X-anything). The server must respond with matching Allow-Method/-Headers/-Origin or the real request never fires. Access-Control-Max-Age caches the preflight verdict to avoid repeating it." },
      { q: "How would you handle file uploads from the frontend?", a: "Small files: FormData + POST (multipart) — don't set Content-Type manually (boundary!). Show progress via XHR upload.onprogress (fetch can't do upload progress — a classic gotcha) or use streams. Large files: chunked upload with resumability (tus or S3 multipart) — split, upload parts in a bounded-concurrency pool, retry failed parts, finalize. Best practice: presigned URLs so files go direct-to-storage, not through your API. Validate type/size client-side for UX and server-side for security." },
      { q: "REST is stateless — what does that actually mean and why?", a: "Every request carries all context needed to process it (auth token, parameters); the server holds no per-client conversation state between requests. Benefits: any instance can serve any request (horizontal scaling, no sticky sessions), simpler failure recovery, cacheability. It's why auth is a token/cookie on each request, and why 'the server remembers your last page' isn't a REST thing — that state belongs in the client or the database." },
      { q: "What is a BFF (backend-for-frontend) and when would you introduce one?", a: "A thin server layer owned by the frontend team that aggregates/reshapes backend services for one specific client. Introduce it when: the frontend makes N calls to render one view (aggregate into one), payloads need per-client shaping (mobile vs web), you must hide keys/tokens from the browser (auth proxy — the httpOnly cookie pattern), or third-party APIs lack CORS. Next.js API routes/server components often play this role for free." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Every page needs 6 API calls and the dashboard feels slow. Options?", a: "Diagnose the waterfall first: are the 6 sequential (fix: parallelize independent ones) or parallel but slow? Options by depth: batch/aggregate endpoint or BFF that returns the view's data in one call; GraphQL if this is systemic across many views; HTTP/2 makes 6 parallel calls cheap-ish but doesn't fix 6× server latency; cache the stable ones (React Query staleTime); prefetch on route intent; stream/skeleton the slow ones so fast data paints immediately. State the trade-off: aggregation couples the endpoint to the view." },
      { q: "Users on flaky networks see random failures. Make the app resilient.", a: "Retry idempotent requests with exponential backoff + jitter (cap attempts); idempotency keys for critical POSTs; timeout with AbortSignal.timeout so requests fail fast instead of hanging; offline detection (navigator.onLine + a real ping) with queued mutations replayed on reconnect (service worker Background Sync or an in-app outbox); optimistic UI with rollback; and React Query gives most of this configuration-level. Show cached data with a 'stale' indicator rather than error screens." },
      { q: "The backend team proposes breaking API changes. How do you manage the transition?", a: "Insist on versioning (parallel /v2 or additive-only changes: new fields are safe, removing/renaming is breaking); adapter layer in the frontend (one mapping module, not scattered field references) so the change lands in one file; contract tests or typed clients generated from OpenAPI to catch drift in CI; feature-flag the cutover; agreed deprecation window with server logs confirming zero v1 traffic before removal." },
      { q: "You see intermittent 'stale data after saving' bugs — user edits, list still shows old value. Causes?", a: "Classic cache-invalidation layers: the list request is cached (browser HTTP cache, CDN, or React Query) and the mutation didn't invalidate it — fix by invalidating/refetching affected query keys after mutation, or optimistic updates; a GET cached by the CDN without private/no-cache for user data; read-after-write hitting a lagging read replica server-side (needs read-your-writes handling: return the updated entity from the mutation and merge it). Walking cache layers in order is the expected structure." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Treating fetch !res.ok cases as success (or letting 500s render as blank screens).",
      "Retrying non-idempotent POSTs blindly — duplicate orders.",
      "'Fixing' CORS with no-cors mode (opaque, useless responses) or browser extensions.",
      "Secrets/API keys in the client bundle.",
      "Conflating 401 and 403 in client logic — refresh loops on 403.",
      "Ignoring Retry-After and hammering rate-limited endpoints.",
      "Client-side-only validation.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "One API client module: auth, refresh, retries, timeouts, error normalization in ONE place.",
      "Branch UI on error class: validation (field errors) vs auth (refresh/login) vs server (retry UI) vs network (offline UI).",
      "Cache deliberately: immutable assets forever, user data private, mutations invalidate.",
      "Read the Network tab fluently — waterfall, headers, preflights, timing breakdown.",
      "Design API contracts with the backend, not after them — pagination style, error envelope, versioning.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "The frontend-facing backend canon: HTTP mechanics (methods, idempotency, status codes — especially 401 vs 403), headers and the caching stack, REST conventions with the pagination trade-off, GraphQL's real pros/cons, CORS explained precisely (browser-enforced, server-opt-in, preflight triggers), rate limiting etiquette, and the browser security trio (XSS/CSRF/clickjacking). Package it in one hardened API client and you've answered half the section already." },
  ],
};
