export default {
  id: "performance",
  title: "Performance Optimization",
  description:
    "Core Web Vitals, loading strategy, code splitting, caching, bundle analysis, and the tooling — performance as a system, not a bag of tricks.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Performance interviews reward a **method**, not memorized tips: measure → find the biggest bottleneck → fix → measure again, with each fix tied to a metric. Anchor everything to Core Web Vitals — they're what Google ranks on, what RUM dashboards track, and the shared language between you and the interviewer." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Core Web Vitals" },
    { type: "table", headers: ["Metric", "Measures", "Good", "Typical killers"], rows: [
      ["LCP (Largest Contentful Paint)", "Loading — when the biggest above-fold element renders", "≤ 2.5s", "Slow server (TTFB), render-blocking CSS/JS, lazy-loaded hero, unoptimized images"],
      ["INP (Interaction to Next Paint)", "Responsiveness — worst-case delay from input to next frame (replaced FID in 2024)", "≤ 200ms", "Long JS tasks, huge re-renders, heavy event handlers, main-thread congestion"],
      ["CLS (Cumulative Layout Shift)", "Visual stability — how much content jumps", "≤ 0.1", "Images without dimensions, injected banners/ads, web-font swaps, dynamic embeds"],
    ]},
    { type: "p", text: "Say the FID→INP transition explicitly: **FID** measured only *input delay* of the *first* interaction; **INP** measures the full input→handlers→next-paint duration of the *worst* interactions across the whole visit — much harder to game, and it moved the industry's focus to long tasks and render cost. Supporting metrics worth naming: TTFB (< 800ms), FCP, TBT (lab proxy for INP)." },
    { type: "h3", text: "Lab vs field data" },
    { type: "p", text: "**Lab** (Lighthouse, WebPageTest): controlled, reproducible, great for debugging — but it's one synthetic device. **Field/RUM** (CrUX, web-vitals JS sent to your analytics): what real users on real networks experience — the ground truth Google uses. Classic senior insight: a 95+ Lighthouse score with bad CrUX means your users' devices/networks differ from the lab profile — always ship RUM." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Attacking LCP" },
    { type: "list", items: [
      "**TTFB first**: CDN for HTML where possible (SSG/ISR), server caching, streaming SSR so the shell flushes early.",
      "**Discover the LCP resource early**: hero image in the initial HTML (not CSS background, not JS-injected), `fetchpriority=\"high\"`, `<link rel=\"preload\">` if it's late-discovered. Never lazy-load it.",
      "**Unblock rendering**: inline critical CSS, defer the rest; defer/async all JS; preconnect to critical origins; self-host fonts with font-display: swap.",
      "**Shrink the image**: AVIF/WebP, responsive srcset, correctly sized for the slot.",
    ]},
    { type: "h3", text: "Attacking INP" },
    { type: "code", lang: "js", code:
`// The enemy: long tasks (>50ms) blocking the main thread.

// 1. Chunk long work — yield between items:
async function processAll(items) {
  for (const chunk of chunked(items, 200)) {
    processChunk(chunk);
    await scheduler.yield?.() ??            // modern scheduler API
      new Promise(r => setTimeout(r));      // fallback yield
  }
}

// 2. Move computation OFF the main thread:
const worker = new Worker("search-index.js");
worker.postMessage({ query });
worker.onmessage = (e) => render(e.data);

// 3. Render less per interaction: virtualization, memoized subtrees,
//    startTransition for non-urgent updates (React section).

// 4. Debounce/throttle high-frequency handlers; passive scroll listeners.` },
    { type: "h3", text: "Attacking CLS" },
    { type: "list", items: [
      "Dimensions (width/height or aspect-ratio) on every image, video, iframe, and ad slot — reserve the space.",
      "Fonts: preload the primary font, `font-display: swap` + `size-adjust`/fallback metric tuning so swap doesn't reflow; or use system fonts (this site does).",
      "Never insert content above existing content post-load (banners, 'app install' bars) — reserve the slot in initial HTML.",
      "Animate with transform, never top/left/height (those shift layout).",
    ]},
    { type: "h3", text: "Code splitting, lazy loading, tree shaking" },
    { type: "code", lang: "js", code:
`// Route-level splitting — the highest-value split in any SPA:
const Reports = lazy(() => import("./routes/Reports"));

// Interaction-level: load heavy libs when needed, prefetch on intent
button.addEventListener("mouseenter", () => import("./chart"), { once: true });

// Conditional polyfill/feature splits:
if (needsIt) await import("./fallback");` },
    { type: "list", items: [
      "Split by **route** first, then by **heavy below-fold widget** (charts, editors, maps), then by **interaction** (modal content, exports).",
      "Tree shaking (from the JS section): ESM-only deps, `sideEffects: false`, no barrel-file traps, direct submodule imports (`lodash-es/debounce`).",
      "Dependency diet — the underrated lever: date-fns over moment, native fetch over axios where trivial, check bundlephobia before adding anything.",
      "Images/media: native `loading=\"lazy\"`, IntersectionObserver for custom, `<video preload=\"metadata\">`.",
    ]},
    { type: "h3", text: "Caching layers" },
    { type: "table", headers: ["Layer", "Mechanism", "Strategy"], rows: [
      ["HTTP — immutable assets", "Cache-Control: max-age=31536000, immutable + hashed filenames", "Cache forever; the hash busts it"],
      ["HTTP — HTML/API", "no-cache (revalidate) / s-maxage + stale-while-revalidate on CDN", "Fresh-ish with instant serves"],
      ["Validation", "ETag / Last-Modified → 304 Not Modified", "Saves bandwidth when unchanged"],
      ["CDN/edge", "s-maxage, tag-based purging", "Static + ISR pages at the edge"],
      ["Service Worker", "Cache API: cache-first (assets), stale-while-revalidate (data), network-first (critical)", "Offline + repeat-visit speed"],
      ["App memory", "React Query staleTime/gcTime, memoization", "No refetch on tab hops"],
    ]},
    { type: "p", text: "The one distinction that gets probed: `no-cache` means *store but revalidate before use* (304 flow); `no-store` means *never store*. And `stale-while-revalidate` is the pattern behind ISR, SWR, and most CDN configs — serve stale instantly, refresh in the background." },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Bundle analysis" },
    { type: "list", items: [
      "Tools: webpack-bundle-analyzer / rollup-plugin-visualizer / `next build` output + @next/bundle-analyzer. Read the treemap: what's the biggest module, is anything duplicated (two versions of a lib), did a 'small' util pull a giant dep?",
      "Budgets in CI: size-limit or bundlesize fails PRs that cross thresholds (e.g., 170KB gz initial JS). Regression prevention beats heroic cleanup.",
      "Check what *ships* vs what's *used*: DevTools Coverage tab shows unexecuted bytes on load.",
    ]},
    { type: "h3", text: "Chrome DevTools workflow" },
    { type: "list", items: [
      "**Performance panel**: record an interaction → look for long tasks (red-flagged), forced reflows, layout thrash; check the Main track flame chart for your slow function by name. The Web Vitals lane marks LCP/CLS moments.",
      "**Network panel**: waterfall for blocking chains, priority column, protocol (h2/h3?), size vs transferred (compression working?), throttle to Fast 3G for reality checks.",
      "**Memory panel**: covered in the JS section (leak hunting).",
      "**Lighthouse panel/CI**: audits + the 'Opportunities' list — treat as hypotheses, verify in Performance panel; add Lighthouse CI to catch regressions per PR.",
      "**Performance monitor**: live CPU/heap/DOM-node counts while you interact.",
    ]},
    { type: "h3", text: "Monitoring in production" },
    { type: "code", lang: "js", code:
`// RUM with the web-vitals library — the standard pattern:
import { onLCP, onINP, onCLS } from "web-vitals";

function send(metric) {
  navigator.sendBeacon("/analytics", JSON.stringify({
    name: metric.name, value: metric.value, id: metric.id,
    page: location.pathname,
  }));
}
onLCP(send); onINP(send); onCLS(send);
// Then: dashboards by p75 (the CWV threshold percentile), segmented by
// device/geo/page — averages hide the pain. Alert on regressions.` },

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A realistic 'we cut LCP from 4.8s to 1.9s' story you can adapt — interviewers love a concrete campaign:" },
    { type: "steps", items: [
      { title: "Measured", desc: "CrUX showed p75 LCP 4.8s on mobile. Lab trace: TTFB 1.2s, render-blocked 1.4s on CSS/fonts, LCP image discovered late via CSS background." },
      { title: "TTFB", desc: "Moved marketing routes from SSR to ISR on the CDN edge → TTFB 1.2s → 180ms." },
      { title: "Render path", desc: "Inlined 9KB critical CSS, deferred the rest; fonts self-hosted, preloaded, swap with tuned fallback metrics." },
      { title: "LCP resource", desc: "Background-image hero → real img with fetchpriority=high, AVIF at 3 sizes; removed its lazy-loading." },
      { title: "JS", desc: "Route-split the SPA bundle 410KB → 130KB initial; analytics loaded on idle." },
      { title: "Guarded", desc: "web-vitals RUM to the analytics pipeline, Lighthouse CI budget in PRs. p75 LCP settled at 1.9s; bounce −9%." },
    ]},

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "Walk me through what happens from URL to pixels — where can it be slow?", a: "DNS → TCP → TLS (slow: no preconnect, far server) → request → server render/DB (TTFB: cache/CDN/stream) → HTML arrives, parser builds DOM; CSS fetched (render-blocking: inline critical), sync JS blocks parsing (defer) → CSSOM+DOM → render tree → layout → paint → composite. Then hydration/JS boot (long tasks hurt INP) and late resources (fonts/images → CLS/LCP). Naming the bottleneck *class* at each stage is the senior version of this answer." },
      { q: "Your Lighthouse score is 95 but users complain the site feels slow. Explain.", a: "Lab ≠ field. Lighthouse is one throttled synthetic load of one page; users bring low-end Androids, cold caches, real networks, and *interactions* — INP problems and slow subsequent navigations never show in a load-time audit. Also: score ≠ UX (it weights lab metrics), and complaints may target specific flows (search, checkout) not the audited page. Answer: ship RUM (web-vitals → analytics), segment p75 by page/device/geo, and profile the actual complained-about interaction." },
      { q: "How would you reduce a 2MB JavaScript bundle?", a: "Measure first: bundle analyzer treemap. Then in impact order: route-based code splitting (ship only the current page); dependency diet — replace/remove the biggest offenders (moment→date-fns or Intl, lodash→lodash-es submodules, axios→fetch); tree-shaking hygiene (ESM, sideEffects:false, kill barrel imports); lazy-load below-fold/interaction widgets; dedupe versions (one React, one date lib); compression (brotli) and modern-target transpilation (drop legacy polyfills); move render-only libs server-side (RSC/SSR). Then a CI budget so it never regrows." },
      { q: "Difference between preload, prefetch, preconnect — and when does preload backfire?", a: "preload: high-priority fetch of a critical current-page resource (LCP image, hero font). prefetch: idle-time fetch for the *next* navigation. preconnect: handshake early with an origin you'll hit soon. Preload backfires when overused: it overrides the browser's (good) prioritization, so preloading non-critical things steals bandwidth from critical ones — symptoms include a *worse* LCP. Also the unused-preload console warning and the font crossorigin gotcha." },
      { q: "What are long tasks and how do you find and fix them?", a: "Main-thread blocks >50ms — while one runs, no input is processed and no frame paints; they're the primary INP killer. Find: DevTools Performance recording (red-striped tasks), the Long Tasks/LoAF API in RUM for field data, TBT in lab. Fix: split work with yields (scheduler.yield/setTimeout chunks), move computation to Web Workers, reduce render cost (virtualize, memoize), defer non-urgent work (requestIdleCallback), and kill third-party offenders or load them off-critical." },
      { q: "Explain stale-while-revalidate and where the pattern appears.", a: "Serve the cached (possibly stale) response instantly, and refresh the cache in the background for next time — users get speed, data gets eventual freshness. Appearances: the Cache-Control extension (max-age=60, stale-while-revalidate=600) on CDNs; Next.js ISR at page level; SWR/React Query at the data-fetch level (show cached, refetch on mount/focus); service worker strategies. The trade-off to state: bounded staleness in exchange for latency — wrong for balances, right for content." },
      { q: "How do fonts hurt performance and what's the full mitigation?", a: "They're late-discovered (found in CSS), render-blocking-ish (FOIT: invisible text up to 3s), cause CLS on swap (fallback→web font metric differences), and third-party font CDNs add connections. Mitigation stack: self-host WOFF2 subsets; preload the primary weight; font-display: swap (or optional for strict CLS); tune the fallback with size-adjust/ascent-override so swap barely shifts; limit weights/families; or go system-font stack and skip the entire problem — a legitimate senior choice." },
      { q: "What is layout thrashing?", a: "Alternating DOM writes with layout reads (offsetHeight, getBoundingClientRect) inside a loop — each read after a write forces a synchronous reflow, turning O(n) work into n full layout passes. Fix: batch — read everything first, then write; use rAF for write phases; use CSS classes over per-element style math; FastDOM formalizes the pattern. In the Performance panel it shows as repeated purple 'Layout' slices with 'forced reflow' warnings inside one task." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "PM: 'The app feels sluggish when filtering the products table.' Debug it live.", a: "Reproduce with DevTools Performance recording while filtering. Read the trace: is it one long task? Whose code — filter computation, or rendering 3,000 rows? If compute: debounce input, memoize, move to a worker or server. If render: virtualize the table, memo row components, startTransition the filter state. Verify with a second recording and an INP measurement. The method (record → attribute → targeted fix → re-measure) is what's being graded, not the specific fix." },
      { q: "Your LCP is fine on desktop, terrible on mobile. Hypotheses and process?", a: "Segment RUM to confirm, then hypothesize: mobile networks (TTFB, image bytes — are you serving desktop-size images without srcset?), CPU (hydration/JS boot takes 4× longer on median Android), different layout (mobile LCP element may be a different, later element), and third-party scripts hurting more on slow CPUs. Test on a real mid-tier device or 4× CPU throttle + Fast 3G. Fixes follow the diagnosis: responsive images, less JS before LCP, streaming, edge caching." },
      { q: "A third-party analytics + chat + A/B stack owns 40% of your main thread. You can't remove them. Now what?", a: "Contain and sequence: load everything possible after onload or on first interaction/idle; use facades for chat (fake button, load real widget on click); async/defer everywhere; move compatible scripts to a worker (Partytown pattern); preconnect only what's truly early; for A/B tools, prefer server-side or edge experimentation over blocking anti-flicker snippets (cap the timeout if stuck). Then negotiate with data: attribute ms-cost per vendor in a dashboard — numbers move stakeholders that opinions don't." },
      { q: "After a redesign, CLS spiked to 0.4. Find it and fix it.", a: "DevTools Performance → Experience lane flags each shift with the moved nodes highlighted; the web-vitals attribution build gives the worst shifters in RUM. Usual redesign culprits: new hero images missing dimensions, a webfont with very different metrics, a late-injected promo bar, skeletons whose size doesn't match loaded content. Fix by reserving space (dimensions/aspect-ratio/min-height), tuning font fallback metrics, and never inserting above existing content. Re-verify at p75, not just your machine." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Optimizing without measuring — fixing things that were never the bottleneck.",
      "Trusting lab scores; shipping no RUM.",
      "Lazy-loading the LCP image; preloading everything 'to be safe'.",
      "Skeletons/spinners that don't match final layout (trading spinner for CLS).",
      "One giant bundle 'because HTTP/2 multiplexes anyway' — parse/execute cost is the point, not just transfer.",
      "Caching HTML immutably (stale deploys) or hashing nothing (no caching at all).",
      "Perf as a one-time project instead of budgets + monitoring.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Anchor on CWV p75 field data; segment by device and page type.",
      "Budget in CI: bundle size + Lighthouse CI thresholds per PR.",
      "Static-first delivery (CDN/ISR), stream the rest; critical CSS inline; JS deferred and split by route.",
      "Images: modern formats, srcset, dimensions, priority for hero, lazy below fold.",
      "Treat third-party scripts as guilty until proven cheap; facades and idle loading.",
      "Re-profile after every fix — improvements must show up in the metric that motivated them.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Performance = a measurement loop wrapped around three metrics: LCP (deliver and render the hero fast: TTFB, unblocked rendering, prioritized image), INP (keep the main thread free: split tasks, workers, cheaper renders), CLS (reserve space: dimensions, font metrics, no late injection). The levers: code splitting, tree shaking, the caching stack, and bundle discipline. The differentiator in interviews: you measure first, fix the biggest thing, and guard wins with budgets and RUM." },
  ],
};
