export default {
  id: "system-design",
  title: "Frontend System Design",
  description:
    "The RADIO framework applied to the classic prompts — search, infinite feeds, file upload, dashboards, chat, video, notifications — plus scalable architecture.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Frontend system design evaluates how you **structure ambiguity**: requirements → architecture → data → API → optimizations, out loud, with trade-offs. There's no single right answer; there IS a right process. Use **RADIO** (Requirements, Architecture, Data model, Interface, Optimizations — introduced in the [Roadmap](#/roadmap)) and drive the conversation instead of waiting for questions." },
    { type: "callout", kind: "tip", title: "The universal opening move", body: "Spend the first 5 minutes on requirements even if the prompt seems obvious. Functional: core features, what's out of scope. Non-functional: scale (users, items, update rate), devices/network profile, offline?, i18n/a11y?, SEO?, performance budgets. Write them down — you'll trade against them later, and interviewers score the questions as much as the design." },

    { type: "h2", text: "Fundamentals — the recurring building blocks" },
    { type: "h3", text: "Search with typeahead" },
    { type: "list", items: [
      "**Input pipeline**: debounce 200–300ms → min length check → cancel in-flight (AbortController) → cache by query string (LRU) → race-condition guard (latest-wins).",
      "**API**: GET /search?q=&limit= returning ranked, highlighted matches; cursor for 'see all results'. Consider prefix endpoints optimized server-side.",
      "**UX/a11y**: combobox pattern (ARIA from the [Accessibility](#/accessibility) section), keyboard nav, highlighted match substrings, recent searches (localStorage), empty/error states.",
      "**Optimizations**: cache warm suggestions, request only fields needed for the dropdown, prefetch full results for the top suggestion on highlight.",
    ]},
    { type: "h3", text: "Pagination vs infinite scroll" },
    { type: "table", headers: ["", "Pagination", "Infinite scroll"], rows: [
      ["Fits", "Goal-directed browsing: admin tables, search results, e-commerce grids", "Discovery feeds: social, media"],
      ["Pros", "Jump to page, shareable URLs, reachable footer, bounded DOM", "Frictionless consumption, mobile-natural"],
      ["Cons", "Interaction cost per page", "Lost scroll position, unreachable footer, memory growth, hard deep-linking"],
      ["API", "Offset (?page=2) acceptable", "Cursor (?after=…) required — offsets break as items are inserted"],
    ]},
    { type: "list", items: [
      "**Infinite scroll implementation**: IntersectionObserver on a sentinel div near the bottom (never scroll listeners with math) → fetch next cursor → append. Guard against double-fires while loading; show skeletons; 'New posts' pill for prepends.",
      "**At scale, add virtualization/windowing**: keep only visible items (+overscan) in the DOM; the list becomes O(viewport) instead of O(loaded). Restore scroll on back-nav by caching feed data + scroll offset (bfcache-friendly or in-store).",
    ]},
    { type: "h3", text: "File upload" },
    { type: "list", items: [
      "Small files: multipart FormData; progress via XHR upload events; client-side validation (type, size) mirrored server-side.",
      "**Large files — the design**: chunk (5–10MB) → get **presigned URLs** → upload chunks direct-to-storage in a bounded-concurrency pool (3–5) → retry failed chunks with backoff → finalize (server assembles/verifies). Resumable: persist uploaded-chunk manifest (localStorage/server) so refresh continues, not restarts.",
      "UX: per-file progress, pause/cancel (abort controllers per chunk), drag-drop + input fallback, image previews via object URLs, background continuation warning on navigation.",
      "Mention: tus protocol / Uppy as the standardized version of exactly this.",
    ]},

    { type: "h2", text: "Intermediate — the classic prompts" },
    { type: "h3", text: "Design a dashboard (analytics)" },
    { type: "list", items: [
      "**Layout/arch**: shell (nav/filters) + a grid of independent, isolated widget components — each owns its query, loading skeleton, error boundary, and empty state. One dead widget never kills the page.",
      "**Data**: React Query per widget with shared filter state (URL params — shareable dashboards!). Global filters → query keys include filters → automatic refetch. Polling or SSE for 'live' tiles; staleTime tuned per widget class.",
      "**Performance**: code-split heavy chart libs per widget type; virtualize data tables; downsample series server-side (don't ship 1M points); content-visibility for below-fold widgets; memoize chart transforms.",
      "**Extensibility hook**: widget registry (type → component + config schema) enables user-customizable dashboards later — dropping this sentence earns architecture points.",
    ]},
    { type: "h3", text: "Design a chat application" },
    { type: "list", items: [
      "**Transport**: WebSocket for bidirectional messages (SSE + POST as simpler alternative when receive-heavy); heartbeat/ping, exponential-backoff reconnect, and **resync on reconnect** (fetch messages since last-seen id — the gap-fill everyone forgets).",
      "**Message lifecycle**: optimistic append with client-generated id (uuid) → status pending → server ack maps client id → sent → delivered/read receipts as separate lightweight events. Failures: retry affordance on the bubble.",
      "**Ordering & dedupe**: server sequence numbers per conversation; idempotent handling by message id (reconnects may replay).",
      "**Data model**: conversations list (normalized) + messages per conversation (windowed — virtualize + cursor-paginate history upward); unread counts as conversation metadata.",
      "**Extras to volunteer**: typing indicators (throttled ephemeral events), offline queue (outbox pattern), push notifications for background, message pagination anchored at bottom (reverse infinite scroll — tricky scroll math).",
    ]},
    { type: "h3", text: "Design video streaming (a YouTube-lite player page)" },
    { type: "list", items: [
      "**Delivery**: never a single MP4 for long content — **adaptive bitrate streaming** (HLS/DASH): video encoded at multiple resolutions, chopped into segments, a manifest lists them; the player measures bandwidth and switches quality per segment. CDN serves segments.",
      "**Player**: native video + MediaSource Extensions via hls.js/dash.js (Safari plays HLS natively); custom controls need full keyboard + captions (`<track>`) for a11y.",
      "**Perf**: poster + `preload=\"metadata\"`; lazy-init player on interaction for grids; preconnect to CDN; thumbnails as sprite sheets for scrubbing preview.",
      "**Resilience**: buffer-ahead targets, quality selector override, retry on segment failure, analytics beacons (rebuffer ratio — the metric that matters).",
    ]},
    { type: "h3", text: "Design a notification system (in-app)" },
    { type: "list", items: [
      "**Delivery tiers**: SSE or WebSocket for live in-app; polling fallback; Web Push (service worker) for closed-tab delivery — requires permission UX done tastefully (ask in context, after value, never on load).",
      "**Client model**: notifications store (unread count in nav badge, panel list with cursor pagination); mark-read individually/bulk (optimistic); dedupe by id; group/collapse ('3 people liked…') client- or server-side.",
      "**Cross-tab coordination**: BroadcastChannel (or the SW as hub) so five open tabs don't each hold a socket and all badge-sync — a detail that reliably impresses.",
      "**Preferences**: per-channel/type opt-outs as a settings matrix — mention it as product-required scope.",
    ]},

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Client-side caching strategy" },
    { type: "list", items: [
      "Layer it explicitly: **HTTP cache** (assets immutable, API validate) → **service worker** (offline shell, SWR for data) → **app cache** (React Query: staleTime per data class — reference data hours, user data seconds) → **persisted state** (localStorage/IndexedDB for drafts/offline queues).",
      "Invalidation triggers: mutation-driven (invalidate related keys), event-driven (websocket 'entity updated' → targeted invalidation), focus/reconnect refetch.",
      "Normalization vs per-view caching: normalized entity store (id → object) keeps every view consistent (chat, feeds with shared entities); per-query caching (React Query default) is simpler — choose per problem, and say why.",
    ]},
    { type: "h3", text: "Scalable React architecture (the 'design our frontend' prompt)" },
    { type: "code", lang: "js", title: "Feature-sliced monorepo shape", code:
`apps/
  web/            // Next.js app — routes compose features
  admin/
packages/
  ui/             // design system: tokens, primitives (Button, Modal)
  features/       // cart/, search/, auth/ — public API via index.ts
  api-client/     // typed, generated from OpenAPI; auth/retry baked in
  config/         // eslint, tsconfig, tokens shared
// Rules that make it scale:
// - features never import each other's internals (lint-enforced)
// - ui never imports features (one-way dependency flow)
// - state: server state in query cache; client state co-located
//   with its feature; URL for shareable state
// - each feature: components/, hooks/, api.ts, __tests__/, index.ts` },
    { type: "list", items: [
      "Cross-cutting concerns handled once: error reporting boundary + logger, analytics wrapper, feature flags provider, i18n, theming tokens.",
      "Scaling the *team*: codeowners per feature, design-system versioning, contract-typed API client, CI budgets (bundle size, Lighthouse, test time).",
      "Micro-frontends: mention as an option for many-team orgs (module federation / route-level splitting), then note the costs (duplication, UX consistency, ops) — recommending *against* them for a single team is usually the senior answer.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A condensed walkthrough — 'Design an infinite-scrolling news feed' answered RADIO-style in interview tempo:" },
    { type: "steps", items: [
      { title: "Requirements (3 min)", desc: "Feed of posts (text/images), infinite scroll, like/comment, new-post composer. NFRs: mobile-heavy, p75 LCP < 2.5s, feeds of 1000s, no SEO need (behind login). Out: stories, video." },
      { title: "Architecture (5 min)", desc: "App shell + FeedList (virtualized) + PostCard (memoized) + Composer. Feed data via cursor query; composer optimistic-prepends. Route-level code splitting; images lazy with dimensions." },
      { title: "Data (4 min)", desc: "Query cache: feed pages keyed by cursor; posts normalized so a like in feed and detail stay consistent. Client state: composer draft (persisted), scroll position for back-nav restore." },
      { title: "Interface (4 min)", desc: "GET /feed?cursor&limit → { items, nextCursor }; POST /posts (idempotency key); POST /posts/:id/like optimistic with rollback. WebSocket or poll for 'new posts' pill — prepend on click, never auto-shift (CLS + lost position)." },
      { title: "Optimizations (5 min)", desc: "Virtualization + IntersectionObserver sentinel; image srcset + AVIF + aspect-ratio; prefetch next page at 70% scroll; skeletons; error boundaries per card; RUM on LCP/INP; a11y — feed as list, cards as articles, keyboard reachable actions." },
    ]},

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "How do you decide what state lives where in a large app?", a: "Classify: server state → query cache (staleness semantics, invalidation); client-shared → smallest store that spans the components (context for low-frequency, Zustand/Redux slice otherwise); local → component; shareable/navigational → URL; drafts/offline → persisted storage. The design-round framing: walk each piece of the feature's data through that decision tree out loud — the classification IS the answer." },
      { q: "Offset vs cursor pagination — why do feeds require cursors?", a: "Offset says 'skip N' — if items are inserted/deleted between requests, page boundaries shift: duplicates or gaps appear, and deep offsets are expensive server-side. A cursor is a stable pointer ('after item X' — usually an encoded sort key), immune to insertions and cheap to seek. Feeds mutate constantly → cursor. Admin tables that need 'jump to page 47' → offset is fine. Bonus: cursors compose with real-time prepends cleanly." },
      { q: "How would you implement optimistic updates safely?", a: "Apply the change locally immediately with a client-generated id/temp state; fire the mutation; on success, reconcile server truth (swap temp id, merge fields); on failure, roll back to a snapshot AND surface what happened (toast + retry affordance — silent rollback feels like data loss). Guards: disable conflicting actions on pending items, idempotency keys for retries, and skip optimism where wrongness is costly (payments) — show pending state instead." },
      { q: "Design the error-handling story for a page composed of many widgets.", a: "Isolation + escalation: each widget wrapped in an error boundary with a compact retry fallback; data errors handled by the query layer (retries with backoff for transient, immediate surface for 4xx); page-level boundary as last resort; global reporter capturing component stack + release + user context. Distinguish blocking data (page can't exist without it → full-page error) from enhancing data (degrade the widget). And log the taxonomy: network vs auth vs validation vs unknown drive different UI." },
      { q: "How do you keep two views of the same entity consistent (list + detail)?", a: "Single source of truth in the cache layer: either a normalized entity store (both views read id → entity; one update fans out) or query-cache surgery (mutation updates every query key containing the entity — React Query setQueryData / broad invalidation). Real-time: server events carry entity patches applied at the cache level, not the component level. The anti-pattern to name: each view holding its own useState copy of the entity." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Your feed must support offline reading and posting. Extend the design.", a: "Reads: service worker caches shell + last-N feed pages (IndexedDB for data, Cache API for assets); on launch offline, hydrate from IndexedDB with an 'offline' banner and timestamps. Writes: outbox pattern — mutations queue in IndexedDB with client ids, UI shows pending state, Background Sync (or reconnect listener) replays in order with idempotency keys; conflicts resolved server-side, rejections surfaced for user action. Cover the edges: media uploads deferred, queue caps, and clearing on logout." },
      { q: "The dashboard team ships a widget that tanks the whole page's INP. How does architecture prevent this?", a: "Containment by design: widgets are code-split (its JS loads lazily, not in the shell), rendered inside error boundaries, and given performance budgets enforced in CI (per-chunk size limits, Lighthouse assertions). Runtime: long-task attribution in RUM per widget; heavy compute pushed to workers by convention; virtualization for its tables. Organizationally: the widget registry requires meeting the budget to register. If it still ships, feature-flag kill-switch per widget — which you have because widgets are registry-driven." },
      { q: "Search must now work across 5 entity types with 50ms-p95 suggestions. What changes client-side?", a: "Mostly orchestration: single multiplexed suggest endpoint (server fans out) rather than 5 client calls; grouped combobox UI (sections per type) with keyboard nav across groups; per-type result caps + 'see all'; client LRU cache keyed by query prefix so backspacing is instant; prefetch on hover/highlight; stale-while-revalidate render (show cached suggestions instantly, patch when fresh arrives). The 50ms budget is won server-side — the client's job is to never add avoidable latency (debounce tuned, no waterfall, warm connections via preconnect)." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Jumping to component trees before asking a single requirements question.",
      "Designing the backend (sharding, queues) — it's a FRONTEND round; touch the API contract and return.",
      "No numbers: 'make it fast' instead of budgets (LCP < 2.5s, lists of 10k → virtualize).",
      "Ignoring failure paths — every fetch in your design needs loading/error/empty answered.",
      "One-shot monologue — design rounds are dialogues; checkpoint with the interviewer per RADIO stage.",
      "Forgetting a11y and i18n until asked (mention them in requirements unprompted).",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "RADIO structure, spoken headers included: 'moving to the data model…'.",
      "Trade-offs in pairs: never name an approach without its cost and its alternative.",
      "Draw the request lifecycle for one core interaction end-to-end (input → cache → API → render).",
      "Volunteer the observability story: RUM, error reporting, budgets in CI.",
      "Practice the big six aloud: feed, search, chat, dashboard, upload, e-commerce listing.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Frontend system design = RADIO discipline applied to recurring blocks: debounced/cancellable search, cursor-paginated virtualized feeds, chunked resumable uploads, widget-isolated dashboards, socket-with-resync chat, ABR video, and push-capable notifications — glued by a layered caching strategy and a feature-sliced architecture with enforced boundaries. Process over cleverness: requirements first, numbers attached, trade-offs voiced, failure paths designed." },
  ],
};
