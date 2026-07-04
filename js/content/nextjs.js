export default {
  id: "nextjs",
  title: "NextJS",
  description:
    "App Router vs Pages Router, the four rendering strategies, server components, caching layers, middleware, and deployment — the Next.js interview canon.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Next.js interviews revolve around one axis: **where and when does rendering happen** (CSR/SSR/SSG/ISR, server vs client components), and its consequence — **caching**. If you can draw the request's journey and say what's cached where, you'll handle 80% of questions. The rest is router mechanics and deployment reality." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "The four rendering strategies" },
    { type: "table", headers: ["Strategy", "HTML generated", "Freshness", "Best for"], rows: [
      ["CSR", "In the browser, after JS loads", "Live", "Dashboards behind login, highly interactive tools"],
      ["SSR (dynamic)", "On the server, per request", "Always fresh", "Personalized/real-time pages, request-dependent content"],
      ["SSG (static)", "At build time", "Frozen until rebuild", "Marketing, docs, blogs"],
      ["ISR", "At build + regenerated in background after `revalidate` window", "Eventually fresh", "Product pages, CMS content — static speed with updates"],
    ]},
    { type: "p", text: "The trade-off sentence interviewers want: SSG/ISR give CDN-speed TTFB and resilience but risk staleness; SSR guarantees freshness but pays server work + TTFB per request and needs caching discipline; CSR gives the cheapest server and richest interactivity but the worst first paint and SEO effort. Real apps **mix them per route** — that's Next's whole value proposition." },
    { type: "h3", text: "ISR mechanics" },
    { type: "p", text: "Serve the cached static page instantly; if it's older than `revalidate` seconds, serve stale AND regenerate in the background (stale-while-revalidate); next visitor gets the fresh one. Failed regens keep serving the old page — graceful. **On-demand revalidation** (`revalidatePath`/`revalidateTag` from a webhook) updates the moment the CMS publishes, which beats time-based guessing." },

    { type: "h2", text: "App Router vs Pages Router" },
    { type: "code", lang: "js", title: "App Router anatomy", code:
`app/
├── layout.js          // shared shell — persists across navigation, nests
├── page.js            // the route's UI (server component by default)
├── loading.js         // automatic Suspense fallback for the segment
├── error.js           // error boundary for the segment (client comp)
├── not-found.js
├── route.js           // API endpoint (Route Handler) — GET/POST exports
├── blog/
│   ├── [slug]/page.js       // dynamic segment → params.slug
│   └── [...parts]/page.js   // catch-all
└── (marketing)/       // route group — organizes without affecting URL
    └── about/page.js` },
    { type: "table", headers: ["", "Pages Router (legacy)", "App Router (current)"], rows: [
      ["Data fetching", "getServerSideProps / getStaticProps / getStaticPaths", "async server components + fetch options; generateStaticParams"],
      ["Components", "All client (hydrate everything)", "Server components by default, 'use client' opt-in"],
      ["Layouts", "_app.js hack, re-renders", "Nested layout.js, persist state across navigation"],
      ["Loading/error UI", "Manual", "loading.js / error.js per segment, streamed"],
      ["API", "pages/api/*", "route.js Route Handlers + Server Actions"],
      ["SEO", "next/head", "metadata export / generateMetadata"],
    ]},
    { type: "p", text: "Know the Pages Router functions by name — migration questions and legacy codebases keep them alive: `getStaticProps` (SSG, + `revalidate` for ISR), `getStaticPaths` (which dynamic routes to prebuild, `fallback: 'blocking' | true | false`), `getServerSideProps` (SSR per request)." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Server Components vs Client Components" },
    { type: "code", lang: "js", code:
`// Server Component (default): runs ONLY on the server.
// Zero JS shipped for it. Can be async and touch the DB directly.
export default async function ProductPage({ params }) {
  const product = await db.products.find(params.id);  // no API layer needed
  return (
    <>
      <ProductInfo product={product} />       {/* server: static markup */}
      <AddToCart productId={product.id} />    {/* client island below */}
    </>
  );
}

// Client Component: interactivity, hooks, browser APIs.
"use client";
export function AddToCart({ productId }) {
  const [qty, setQty] = useState(1);
  return <button onClick={() => add(productId, qty)}>Add</button>;
}` },
    { type: "list", items: [
      "Server components: data access without API plumbing, secrets stay server-side, **zero bundle cost** — but no state/effects/events.",
      "'use client' marks a **boundary**: that module and everything it imports becomes client bundle. Keep boundaries low in the tree (leaf-level islands), pass server data down as props.",
      "Props crossing the boundary must be **serializable** (no functions — except Server Actions).",
      "A client component CAN render server components passed as `children` — composition is the escape hatch everyone forgets in interviews.",
      "RSC payload streams as a compact format the client React merges — navigation refetches components, not full pages.",
    ]},
    { type: "h3", text: "Data fetching and caching (App Router)" },
    { type: "code", lang: "js", code:
`// Per-request caching semantics ride on fetch options:
await fetch(url);                                      // cached (static) by default*
await fetch(url, { cache: "no-store" });               // dynamic — every request
await fetch(url, { next: { revalidate: 60 } });        // ISR-style, 60s window
await fetch(url, { next: { tags: ["products"] } });    // tag for targeted purge

// Server Action mutating data, then purging caches:
"use server";
export async function updateProduct(formData) {
  await db.update(…);
  revalidateTag("products");        // every tagged fetch refreshes
  revalidatePath("/products");
}
// *Next 15 flipped defaults toward uncached — state the concept,
//  note the version difference. Force behavior with:
export const dynamic = "force-dynamic";   // or "force-static"
export const revalidate = 3600;           // segment-level ISR` },
    { type: "p", text: "The four cache layers to name: **Request memoization** (same fetch deduped within one render pass), **Data Cache** (fetch results across requests — revalidate/tags control it), **Full Route Cache** (rendered HTML/RSC payload of static routes), **Router Cache** (client-side, visited segments for instant back/forward). Debugging 'why is my page stale' = walking these four in order." },
    { type: "h3", text: "API routes and middleware" },
    { type: "code", lang: "js", code:
`// app/api/products/route.js — Route Handler
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const items = await getProducts(searchParams.get("q"));
  return Response.json(items);
}

// middleware.js — runs BEFORE the route, at the edge
export function middleware(request) {
  const token = request.cookies.get("session");
  if (!token && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*"] };
// Middleware = auth gating, redirects, rewrites, A/B bucketing,
// geo/locale routing. Keep it thin — it runs on EVERY matched request.` },
    { type: "h3", text: "Image, font, and metadata optimization" },
    { type: "code", lang: "js", code:
`import Image from "next/image";
<Image src={hero} alt="…" priority          // hero: preload, no lazy
       sizes="(max-width: 768px) 100vw, 50vw" />
// next/image: automatic WebP/AVIF, resize per device, lazy by default,
// width/height enforced → CLS-proof. 'priority' for the LCP image.

// app/layout.js — metadata API replaces next/head
export const metadata = {
  title: { default: "Acme", template: "%s | Acme" },
  description: "…",
  openGraph: { images: ["/og.png"] },
};
// Dynamic: export async function generateMetadata({ params }) { … }
// next/font: self-hosts Google fonts at build → zero layout shift, no
// external request, automatic font-display + fallback metric adjustment.` },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Authentication in Next.js" },
    { type: "list", items: [
      "Session lives in an **HttpOnly cookie** (JWT or session id) so both server components and middleware can read it — localStorage is invisible to the server and XSS-exposed.",
      "Layered checks: middleware for cheap route gating (redirect before render), server components/actions re-verify for data access (middleware alone is NOT sufficient — defense in depth), client components get user via context/session hook for UI only.",
      "Auth.js (NextAuth) is the standard library answer: providers, session strategies (JWT vs database), callbacks. Server Actions must validate the session *inside the action* — they're public HTTP endpoints.",
    ]},
    { type: "h3", text: "Performance & deployment" },
    { type: "list", items: [
      "Automatic per-route **code splitting**; shared chunks deduped. `next/dynamic` for component-level splitting (`ssr: false` for browser-only widgets).",
      "**Streaming SSR**: layouts flush first, Suspense boundaries stream in as data resolves — TTFB and LCP improve without waiting for the slowest query.",
      "Analyze with `@next/bundle-analyzer`; watch for accidental client-side imports of server-sized libs.",
      "**Deployment targets**: Vercel (zero-config: static → CDN, SSR → serverless/edge functions, ISR native); self-host via `next start` or standalone output in Docker (know that ISR needs shared storage across instances); `output: 'export'` for pure static hosting (no SSR/ISR/API).",
      "Edge runtime: V8-only (no Node APIs), lower cold-start latency — middleware and latency-sensitive handlers; Node runtime for anything needing full APIs.",
    ]},
    { type: "h3", text: "SEO checklist for Next" },
    { type: "list", items: [
      "Metadata API with per-page titles/descriptions/OG; `generateMetadata` for dynamic routes.",
      "Server-render indexable content (SSG/ISR/SSR) — don't hide critical content behind client-only fetches.",
      "`sitemap.js` and `robots.js` file conventions; canonical URLs; JSON-LD structured data injected in server components.",
      "next/image + next/font + streaming keep Core Web Vitals (a ranking input) healthy.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "An e-commerce product page mixing every strategy — the exact architecture interviewers ask you to sketch:" },
    { type: "code", lang: "js", code:
`// app/products/[slug]/page.js
export const revalidate = 3600;                 // ISR: static + hourly refresh

export async function generateStaticParams() {  // prebuild top sellers
  const top = await getTopProducts(100);
  return top.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const p = await getProduct(params.slug);      // deduped with page fetch
  return { title: p.name, openGraph: { images: [p.image] } };
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.slug);      // cached, tagged
  return (
    <>
      <ProductGallery images={product.images} />       {/* server, static */}
      <Suspense fallback={<PriceSkeleton />}>
        <LivePricing id={product.id} />                {/* streams in: no-store */}
      </Suspense>
      <AddToCart id={product.id} />                    {/* client island */}
      <Suspense fallback={null}>
        <Recommendations id={product.id} />            {/* streams, personalized */}
      </Suspense>
    </>
  );
}
// CMS publish webhook → revalidateTag("product-" + slug) → instant update.` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "How do you decide between SSG, ISR, SSR, and CSR for a page?", a: "Ask two questions: is the content the same for everyone, and how stale can it be? Same-for-all + rarely changes → SSG. Same-for-all + changes on a cadence or via CMS → ISR (+ on-demand revalidation). Per-user or per-request (auth, geo, real-time) → SSR — or better, static shell with dynamic parts streamed/fetched. Behind-login interactive tools where SEO is irrelevant → CSR is fine. Decide **per route segment**, not per app — and in the App Router you mix them within one page via Suspense." },
      { q: "Why are Server Components a big deal beyond 'less JavaScript'?", a: "Four structural wins: (1) bundle cost of data-heavy components drops to zero — markdown renderers, syntax highlighters, date libs stay server-side; (2) direct data access — no API route, no client waterfall, secrets never leave the server; (3) streaming composition — each async component can suspend independently; (4) security boundary by default. The mental shift: the client bundle is now opt-in per component instead of the default tax." },
      { q: "A page shows stale data after you deploy/update the DB. Walk through the cache layers.", a: "Check in order: (1) Router Cache — client-side; a hard refresh or router.refresh() bypasses it; (2) Full Route Cache — was the route statically rendered? Then it serves prebuilt HTML until revalidated; (3) Data Cache — fetches default to cached; needs revalidate time, tags + revalidateTag on mutation, or no-store; (4) CDN cache in front of everything. Fix pattern: tag the fetches, call revalidateTag in the mutation/webhook. Saying the four layers in order IS the answer." },
      { q: "getStaticPaths fallback: false vs true vs 'blocking'?", a: "false: only prebuilt paths exist, others 404 — finite known sets. true: unknown paths serve a fallback skeleton while the page builds client-visible, then swaps — huge catalogs where a flash is okay (must handle router.isFallback). 'blocking': unknown paths SSR on first hit (no skeleton), then cache like SSG — the usual choice; slightly slower first hit, no layout flash. App Router equivalent: generateStaticParams + dynamicParams." },
      { q: "What exactly happens when you add 'use client' to a file?", a: "It declares a client boundary: that module plus its entire import graph is compiled into the browser bundle and hydrated. It does NOT mean 'renders only on client' — client components still SSR to HTML; they just also ship and hydrate. Consequences: keep boundaries at leaves, don't import heavy server-ish libs inside them, and remember props from server parents must serialize. Common bug: marking a layout 'use client' and accidentally dragging the whole app client-side." },
      { q: "Server Actions vs API routes — when each?", a: "Server Actions: form submissions and mutations from your own app — progressive enhancement (work without JS), typed co-location, automatic integration with revalidatePath/Tag. API routes (Route Handlers): anything external-facing — webhooks, mobile clients, third-party integrations, non-POST semantics, streaming responses. Security note that scores points: Server Actions are still public endpoints — validate auth and input inside them like any handler." },
      { q: "How does streaming SSR improve perceived performance?", a: "Instead of waiting for the slowest data fetch to send anything, Next flushes the layout and static shell immediately, and each Suspense boundary streams its HTML when its data resolves — the browser paints progressively. TTFB stays low, LCP usually lands with the shell, and slow widgets (recommendations, analytics) don't hold the page hostage. It requires thinking in boundaries: wrap independently-loading regions in Suspense with meaningful skeletons." },
      { q: "How do layouts differ from templates, and why do layouts not re-render on navigation?", a: "layout.js persists across sibling navigations — it doesn't re-mount, preserving state (open sidebar, scroll, playing audio) and skipping refetches. template.js re-mounts on every navigation — for enter animations or per-page reset. This persistence is also the gotcha: a layout's data doesn't refetch on navigation within it; put per-page data in pages, and remember layouts can't access the current pathname without client hooks." },
      { q: "How would you internationalize a Next.js app?", a: "Route-based locales (/en/, /de/) via a [locale] segment; middleware detects Accept-Language/cookie and redirects; generateStaticParams per locale for SSG; dictionaries loaded server-side per locale (server components: no client bundle cost for translations); metadata + hreflang alternates for SEO; formatting via Intl APIs. Libraries: next-intl is the App Router standard. Pages Router had built-in i18n routing config — App Router moved it to userland/middleware." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Marketing pages load slowly; you find they're all SSR'd with no caching. Migration plan?", a: "Audit which routes actually need request-time data — marketing pages almost never do. Convert to static (remove no-store fetches / force-dynamic, or export revalidate) so they render at build and serve from CDN; wire CMS webhooks to on-demand revalidation for instant publishes; keep genuinely dynamic fragments (logged-in nav) as small client islands or streamed Suspense children. Measure TTFB before/after — this migration typically cuts it from hundreds of ms to ~20ms edge hits." },
      { q: "The client bundle doubled after a teammate's PR. How do you find and fix it?", a: "Run @next/bundle-analyzer and diff. Usual causes: a 'use client' added high in the tree (dragging the subtree into the bundle), a heavy lib imported into a client component (moment, chart libs, markdown), or a barrel import defeating tree shaking. Fixes: push the client boundary down, move rendering server-side, next/dynamic the heavy widget, import submodules directly. Prevent regression: size-limit/bundle-budget check in CI." },
      { q: "Users report seeing someone else's data flash on a personalized page. What went wrong?", a: "A personalized response got cached publicly — the classic Next footgun. Suspects: fetch with default caching inside a page that reads cookies (should be no-store / force-dynamic); a CDN/proxy caching an SSR response missing Cache-Control: private; or ISR applied to a per-user route. Fix: mark user-specific routes dynamic, ensure session-derived fetches are uncached, set private/no-store headers, and keep personalization in client islands or streamed segments over a static shell." },
      { q: "You need auth-gated routes with role-based access. Sketch the Next.js implementation.", a: "Middleware matcher on protected paths: read the session cookie, redirect unauthenticated users to /login (cheap, at the edge). Inside server components/layouts of protected segments, verify the session again and check roles before fetching data — middleware is routing convenience, not the security boundary. Server Actions re-validate per mutation. Client gets a session context for UI state (hiding buttons ≠ authorization). Roles come from the session token or a server lookup; cache carefully (private, per-user)." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "'use client' at the top of the tree — shipping the whole app as client bundle.",
      "Fetching in client components what a server component could fetch with zero bundle cost.",
      "Forgetting cache semantics: personalized data cached, or 'why is my page static' with no revalidation path.",
      "Treating middleware as the security layer instead of a convenience redirect.",
      "Skipping next/image priority on the hero (LCP) or using raw img and eating CLS.",
      "generateStaticParams for millions of pages (build forever) instead of ISR with on-demand builds.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Default to server components; add 'use client' at the smallest leaf that needs interactivity.",
      "Static-first: SSG/ISR everywhere possible, stream the dynamic remainder via Suspense.",
      "Tag your fetches; revalidate on mutation via tags, not timers, when you control the writes.",
      "Route-segment error.js + loading.js everywhere; skeletons that match real layout.",
      "next/image, next/font, metadata API — the built-ins ARE the performance/SEO strategy.",
      "Budget the bundle in CI; analyze after dependency changes.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Next.js mastery = the rendering decision framework (per-route, mixable), server/client component boundaries and their bundle economics, the four-layer cache model with tags and on-demand revalidation, streaming with Suspense, thin middleware + real auth checks server-side, and the built-in optimizers (image/font/metadata). If you can debug 'why is this page stale' and 'why is this bundle huge' out loud, you're interview-ready." },
  ],
};
