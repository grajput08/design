export default {
  id: "html",
  title: "HTML",
  description:
    "Everything HTML for a senior interview — semantics, forms, media, storage, web components — plus the questions that actually get asked.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "HTML questions at 6 YOE aren't about memorizing tags. They probe whether you build **accessible, SEO-friendly, semantic** documents by default, and whether you know the platform features that let you delete JavaScript — dialogs, details, form validation, lazy loading. Interviewers use HTML as a proxy for craftsmanship." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "DOCTYPE and rendering modes" },
    { type: "p", text: "`<!DOCTYPE html>` tells the browser to use **standards mode**. Without it, browsers fall back to **quirks mode**, emulating 1990s bugs — the classic symptom is the old IE box model (width includes padding/border) and mysterious layout differences. It's not an HTML tag; it's an instruction to the parser. This is a top-5 asked question." },
    { type: "h3", text: "Semantic HTML" },
    { type: "p", text: "Semantic elements describe **meaning**, not appearance: `<header>`, `<nav>`, `<main>` (one per page), `<article>` (self-contained, distributable), `<section>` (thematic grouping, should have a heading), `<aside>`, `<footer>`, `<figure>`/`<figcaption>`, `<time>`, `<mark>`. Why it matters — three real consumers: **screen readers** (landmark navigation), **search engines** (content weighting), and **future developers** (self-documenting structure)." },
    { type: "code", lang: "html", title: "Semantic page skeleton", code:
`<body>
  <header>
    <nav aria-label="Main">…</nav>
  </header>
  <main>                      <!-- exactly one per page -->
    <article>                 <!-- makes sense standalone -->
      <h1>Post title</h1>
      <section aria-labelledby="comments-h">
        <h2 id="comments-h">Comments</h2>
      </section>
    </article>
    <aside>Related posts</aside>
  </main>
  <footer>© 2026</footer>
</body>` },
    { type: "callout", kind: "tip", title: "article vs section — the interview answer", body: "Ask: 'would this content make sense in an RSS feed on its own?' Yes → article (blog post, product card, comment). No, but it's a titled grouping → section. Neither, purely visual grouping → div." },
    { type: "h3", text: "Meta tags and SEO" },
    { type: "code", lang: "html", title: "The meta tags that matter", code:
`<meta charset="UTF-8">                          <!-- first 1024 bytes -->
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page Title — 50-60 chars, unique per page</title>
<meta name="description" content="~155 chars; the SERP snippet">
<link rel="canonical" href="https://site.com/page">  <!-- dedupe URLs -->
<meta name="robots" content="index, follow">

<!-- Social sharing (Open Graph / Twitter) -->
<meta property="og:title" content="…">
<meta property="og:image" content="…">
<meta name="twitter:card" content="summary_large_image">` },
    { type: "list", items: [
      "**SEO beyond meta**: one `<h1>` per page, logical heading hierarchy (no skipping levels), semantic landmarks, descriptive link text (never 'click here'), `alt` on images, fast LCP, structured data (JSON-LD microdata) for rich results.",
      "**Canonical** solves duplicate-content penalties when the same page is reachable via multiple URLs (tracking params, http/https, trailing slash).",
      "`hreflang` for multi-language sites; `robots.txt` + sitemap.xml for crawl control.",
    ]},

    { type: "h3", text: "Lists and tables" },
    { type: "p", text: "`<ul>`, `<ol>` (supports `start`, `reversed`, `type`), `<dl>`/`<dt>`/`<dd>` for key-value pairs (great for spec sheets and FAQs). Tables are for **tabular data only, never layout**, and accessible tables need structure:" },
    { type: "code", lang: "html", title: "Accessible data table", code:
`<table>
  <caption>Q3 revenue by region</caption>
  <thead>
    <tr><th scope="col">Region</th><th scope="col">Revenue</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">EMEA</th><td>$4.2M</td></tr>
  </tbody>
</table>` },

    { type: "h2", text: "Forms — the deepest interview topic" },
    { type: "p", text: "Forms come up constantly because they combine semantics, accessibility, validation, and UX. Key facts a senior should rattle off:" },
    { type: "list", items: [
      "**Every input needs a `<label>`** — either wrapping it or linked via `for`/`id`. Placeholder is NOT a label (disappears on type, low contrast, not announced reliably).",
      "**Input types** are free UX: `email`, `tel`, `url`, `number`, `search`, `date`, `time`, `range`, `color`, `file` — they change mobile keyboards and give built-in validation.",
      "**Native validation**: `required`, `pattern`, `min`/`max`, `minlength`/`maxlength`, `step` — plus the Constraint Validation API (`checkValidity()`, `setCustomValidity()`) for custom messages.",
      "`<fieldset>` + `<legend>` group related controls (essential for radio groups).",
      "`autocomplete` attributes (`autocomplete=\"email\"`, `\"new-password\"`, `\"one-time-code\"`) improve autofill and are a WCAG requirement for common fields.",
      "**GET vs POST forms**: GET puts data in the URL (bookmarkable searches), POST for mutations.",
    ]},
    { type: "code", lang: "html", title: "Form patterns interviewers look for", code:
`<form method="post" novalidate>
  <fieldset>
    <legend>Contact details</legend>

    <label for="email">Email</label>
    <input id="email" name="email" type="email" required
           autocomplete="email"
           aria-describedby="email-hint email-error">
    <p id="email-hint">We never share this.</p>
    <p id="email-error" role="alert" hidden>Enter a valid email.</p>

    <label for="otp">One-time code</label>
    <input id="otp" name="otp" inputmode="numeric"
           autocomplete="one-time-code" pattern="\\d{6}">
  </fieldset>
  <button type="submit">Save</button>  <!-- explicit type! -->
</form>` },
    { type: "callout", kind: "warn", title: "button type gotcha", body: "A `<button>` inside a form defaults to `type=\"submit\"`. Every 'why does my form submit when I click cancel?' bug is this. Always write `type=\"button\"` for non-submit buttons." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Media: audio, video, canvas, SVG" },
    { type: "code", lang: "html", code:
`<video controls preload="metadata" poster="thumb.jpg" playsinline>
  <source src="clip.webm" type="video/webm">
  <source src="clip.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en" default>
</video>` },
    { type: "list", items: [
      "`preload=\"metadata\"` avoids downloading the whole file; `muted autoplay` is the only autoplay browsers allow; `<track>` captions are a WCAG requirement.",
      "**Canvas vs SVG** — the classic comparison: Canvas is a raster bitmap drawn imperatively via JS (fast for thousands of objects, games, charts with huge datasets; not accessible, resolution-dependent, no DOM). SVG is a retained-mode vector DOM (each shape is an element — stylable with CSS, accessible, crisp at any zoom; slows down with many thousands of nodes). Rule of thumb: icons/illustrations/interactive diagrams → SVG; pixel manipulation/very large datasets/games → Canvas.",
      "Inline SVG can be styled with CSS (`fill: currentColor` inherits text color — the standard icon trick).",
    ]},
    { type: "h3", text: "Responsive images and lazy loading" },
    { type: "code", lang: "html", title: "srcset for resolution, picture for art direction", code:
`<!-- Same image, different sizes: browser picks -->
<img src="hero-800.jpg"
     srcset="hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w"
     sizes="(max-width: 600px) 100vw, 50vw"
     width="800" height="450"
     loading="lazy" decoding="async"
     alt="Team collaborating around a table">

<!-- Different crops or formats: art direction -->
<picture>
  <source srcset="hero.avif" type="image/avif">
  <source srcset="hero.webp" type="image/webp">
  <source media="(max-width: 600px)" srcset="hero-portrait.jpg">
  <img src="hero.jpg" alt="…">
</picture>` },
    { type: "list", items: [
      "`srcset`+`sizes` = same image, multiple resolutions (browser chooses). `<picture>` = **you** choose different images/formats per condition (art direction, AVIF/WebP fallback).",
      "`loading=\"lazy\"` is native lazy loading — use for below-the-fold images, **never for the LCP image** (it delays it). For the hero: `fetchpriority=\"high\"` and consider `<link rel=\"preload\">`.",
      "Always set `width`/`height` (or CSS `aspect-ratio`) so the browser reserves space — this is the #1 CLS fix.",
    ]},
    { type: "h3", text: "Iframes" },
    { type: "p", text: "Embed third-party content in an isolated browsing context. Security attributes matter in interviews: `sandbox` (opt-in permissions like `allow-scripts allow-same-origin`), `allow` (feature policy: camera, fullscreen), `referrerpolicy`, and `loading=\"lazy\"`. Communication with the parent page goes through `postMessage` — **always verify `event.origin`** on receipt. The parent can't touch a cross-origin iframe's DOM (same-origin policy)." },
    { type: "h3", text: "Storage APIs" },
    { type: "table", headers: ["API", "Size", "Lifetime", "Sent to server?", "Use for"], rows: [
      ["Cookies", "~4 KB", "Configurable (expires/max-age)", "Yes, every request", "Auth/session (HttpOnly), server-read prefs"],
      ["localStorage", "~5–10 MB", "Forever until cleared", "No", "Theme, non-sensitive prefs, drafts"],
      ["sessionStorage", "~5 MB", "Tab lifetime", "No", "Per-tab wizard state, one-time flags"],
      ["IndexedDB", "GBs (quota)", "Persistent", "No", "Offline data, files, large structured data — async API"],
      ["Cache API", "Quota", "Until evicted", "No", "Service worker request/response caching"],
    ]},
    { type: "callout", kind: "danger", title: "Never store JWTs in localStorage — the standard follow-up", body: "localStorage is readable by any script on the page, so one XSS = stolen token. Prefer HttpOnly, Secure, SameSite cookies for auth tokens. Full flow in the Authentication section." },
    { type: "h3", text: "Custom data attributes" },
    { type: "p", text: "`data-*` attributes attach arbitrary data to elements, read via `el.dataset.userId` (camelCased) or CSS `[data-state=\"open\"]` / `attr()`. Standard uses: state hooks for CSS, test ids (`data-testid`), event delegation payloads. Don't use them as a database — large data belongs in JS state." },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Web Components, Shadow DOM, template" },
    { type: "code", lang: "js", title: "A complete custom element", code:
`class UserBadge extends HTMLElement {
  static observedAttributes = ["name"];

  constructor() {
    super();
    // Shadow DOM: isolated DOM + scoped styles
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {          // mounted
    this.shadowRoot.innerHTML =
      "<style>span { color: rebeccapurple; }</style>" +
      "<span>" + (this.getAttribute("name") || "anon") + "</span>";
  }

  attributeChangedCallback(name, oldV, newV) {  // prop update
    if (this.shadowRoot.firstChild) this.connectedCallback();
  }

  disconnectedCallback() {}      // cleanup: listeners, timers
}
customElements.define("user-badge", UserBadge);
// <user-badge name="Asha"></user-badge>` },
    { type: "list", items: [
      "**Custom Elements** = your own tags with lifecycle callbacks (connected/disconnected/attributeChanged) — conceptually React's mount/update/unmount.",
      "**Shadow DOM** = encapsulation: outside CSS doesn't leak in, inside styles don't leak out. Style hooks: CSS custom properties pierce the boundary; `::part()` exposes named internals.",
      "**`<template>`** = inert DOM (not rendered, scripts don't run, images don't load) cloned via `template.content.cloneNode(true)` — the pre-framework way to stamp out repeated markup. **`<slot>`** = projection, React's `children`.",
      "Real-world: design systems shipped across frameworks (GitHub, Adobe Spectrum, Shoelace) — one component works in React, Vue, and plain HTML.",
    ]},
    { type: "h3", text: "dialog and details — free UI components" },
    { type: "code", lang: "html", code:
`<dialog id="confirm">
  <p>Delete this item?</p>
  <form method="dialog">       <!-- closes the dialog on submit -->
    <button value="cancel">Cancel</button>
    <button value="ok">Delete</button>
  </form>
</dialog>
<script>
  // showModal(): focus trap + Esc-to-close + ::backdrop, for free
  confirmBtn.onclick = () => document.getElementById("confirm").showModal();
</script>

<details>
  <summary>Shipping policy</summary>
  <p>Ships in 2–3 days…</p>
</details>` },
    { type: "p", text: "`dialog.showModal()` gives you focus trapping, Escape handling, top-layer rendering, and a styleable `::backdrop` — everything a custom modal library reimplements badly. `<details>/<summary>` is a built-in accessible accordion (this very site uses it). Mentioning these in machine coding rounds is a strong senior signal." },
    { type: "h3", text: "Microdata and structured data" },
    { type: "p", text: "Structured data lets search engines show rich results (stars, prices, FAQs). Two syntaxes: inline **microdata** (`itemscope itemtype=\"https://schema.org/Product\" itemprop=\"name\"`) or — what everyone actually uses — **JSON-LD** in a script tag, which keeps markup clean and is Google's recommended format." },

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A product listing page assembled from everything above — this is the level of markup a senior is expected to produce by default:" },
    { type: "code", lang: "html", code:
`<main>
  <h1>Wireless Headphones</h1>
  <article itemscope itemtype="https://schema.org/Product">
    <figure>
      <picture>
        <source srcset="hp.avif" type="image/avif">
        <img src="hp.jpg" width="600" height="600"
             fetchpriority="high" itemprop="image"
             alt="Black over-ear wireless headphones">
      </picture>
      <figcaption>Studio edition, 2026</figcaption>
    </figure>
    <h2 itemprop="name">Studio Pro X</h2>
    <p itemprop="description">40-hour battery, ANC…</p>
    <form action="/cart" method="post">
      <label for="qty">Quantity</label>
      <input id="qty" name="qty" type="number" value="1" min="1" max="5">
      <button type="submit">Add to cart</button>
    </form>
    <details>
      <summary>Specifications</summary>
      <table>…</table>
    </details>
  </article>
</main>` },

    { type: "h2", text: "Interview Questions" },
    { type: "p", text: "The most-asked HTML questions with answers at the depth expected from a senior. More rapid-fire ones live in [Most Asked Questions](#/top-questions)." },
    { type: "qa", items: [
      { q: "What happens if you remove the DOCTYPE?", a: "The browser renders in quirks mode, emulating legacy behavior: the IE5 box model (width includes padding/border), different inline-image baseline handling, case-insensitive CSS in places, and inconsistent layout across browsers. `document.compatMode` returns 'BackCompat' instead of 'CSS1Compat'. One line — `<!DOCTYPE html>` — opts into standards mode." },
      { q: "Difference between div, section, and article?", a: "`div` has zero semantics — pure styling/grouping hook. `section` is a thematic grouping that should carry a heading and appears in the document outline. `article` is self-contained content that would make sense syndicated on its own (post, comment, product card). Test: standalone in a feed → article; titled grouping → section; else → div." },
      { q: "Are HTML tags and elements the same thing?", a: "No. A tag is the syntax token in markup (`<p>`, `</p>`). An element is the parsed object in the DOM tree — opening tag + content + closing tag, with properties and behavior. Attributes live in markup; properties live on the DOM object — and they can diverge (e.g. `input.value` vs the `value` attribute after the user types)." },
      { q: "What are void (self-closing) elements?", a: "Elements that cannot have children and need no closing tag: `img`, `br`, `hr`, `input`, `meta`, `link`, `source`, `track`, `wbr`. The trailing slash (`<img />`) is optional in HTML5 — it's ignored, kept mostly for JSX habits and XHTML nostalgia." },
      { q: "defer vs async on script tags?", a: "Both download in parallel with HTML parsing. `defer` executes after parsing completes, in document order — the right default for app code that touches the DOM. `async` executes the moment it's downloaded, in whatever order finishes first, potentially interrupting parsing — only for independent scripts (analytics). Module scripts (`type=\"module\"`) are deferred by default. A plain blocking script halts parsing entirely: worst option." },
      { q: "Where should script tags go and why?", a: "Modern answer: in `<head>` with `defer` (or `type=\"module\"`). You get early download AND non-blocking parsing AND guaranteed-parsed DOM at execution. The old 'bottom of body' advice achieved the same non-blocking effect but delays the download start." },
      { q: "What is the difference between meta viewport and media queries?", a: "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` tells mobile browsers to use the device's real width instead of pretending to be a 980px desktop — without it, media queries evaluate against the fake width and 'responsive' CSS never kicks in. Media queries then adapt layout within that correctly-sized viewport. You need both." },
      { q: "How does the browser turn HTML into pixels? (Critical Rendering Path)", a: "Parse HTML → DOM; parse CSS → CSSOM (render-blocking); DOM + CSSOM → render tree (visible nodes with computed styles); layout/reflow (geometry); paint (rasterize); composite (GPU layers). Key implications: CSS blocks rendering (inline critical CSS, defer the rest), sync scripts block parsing, and layout-triggering changes (width/top) are costlier than compositor-only ones (transform/opacity)." },
      { q: "img alt attribute — when should it be empty?", a: "`alt` is required on every img. Decorative images (borders, ambient photos, icons duplicating adjacent text) get `alt=\"\"` so screen readers skip them entirely — omitting the attribute makes readers announce the filename, which is worse. Informative images get a concise description of function, not 'image of…'." },
      { q: "What is contenteditable and where is it used?", a: "An attribute making any element user-editable — the foundation of rich text editors (Notion, Google Docs-lite, Slack's composer). Interview follow-up: raw contenteditable produces messy inconsistent HTML across browsers, which is why editors layer frameworks (ProseMirror, Lexical, Slate) on top to normalize the document model." },
      { q: "Explain preload, prefetch, preconnect, and dns-prefetch.", a: [
        { type: "table", headers: ["Hint", "Meaning", "Use case"], rows: [
          ["preload", "Fetch this resource NOW, high priority, needed for current page", "LCP hero image, critical font"],
          ["prefetch", "Fetch at idle, low priority, probably needed for the NEXT page", "Next route's JS chunk"],
          ["preconnect", "Do DNS + TCP + TLS handshake early to an origin", "API domain, font CDN"],
          ["dns-prefetch", "DNS lookup only (cheaper preconnect fallback)", "Many third-party origins"],
        ]},
        { type: "p", text: "Classic gotcha: preloading fonts requires `crossorigin` even for same-origin fonts, or the preload is wasted and fetched twice." },
      ]},
      { q: "What is the difference between innerHTML, innerText, and textContent?", a: "`innerHTML` parses/serializes HTML (XSS risk with untrusted input — the standard security follow-up). `textContent` returns raw text of all nodes, including hidden ones, without triggering layout — fastest. `innerText` returns *rendered* text (respects CSS visibility, adds line breaks) and forces a reflow to compute it. Default to textContent; never feed user input to innerHTML unsanitized." },
      { q: "How do you embed SVG, and what are the trade-offs?", a: "Three ways: `<img src=\"icon.svg\">` (cacheable, but no CSS/JS access to internals), inline `<svg>` (fully stylable/scriptable, `fill: currentColor`, but bloats HTML and isn't cached separately), and CSS background-image (decorative only). Icon systems typically use inline SVG sprites with `<use>` for the best of both." },
      { q: "What are landmarks and why do they matter?", a: "Landmarks are the regions assistive tech uses to jump around a page: `header`→banner, `nav`→navigation, `main`→main, `aside`→complementary, `footer`→contentinfo, plus `role=\"search\"`. A screen reader user hits one key to jump to main content instead of tabbing through 40 nav links. Multiple navs need `aria-label` to distinguish them." },
      { q: "How does native form validation work, and when do you override it?", a: "Attributes (`required`, `pattern`, `min`, `type=email`…) drive built-in checks; CSS hooks `:valid`/`:invalid`/`:user-invalid`; JS reads `checkValidity()`/`validity` and customizes messages via `setCustomValidity()`. Override (with `novalidate` + custom JS) when you need consistent styling across browsers, async checks (username taken), or i18n'd messages — but keep the semantic attributes for accessibility either way." },
      { q: "What is an HTML entity and when do you need one?", a: "A named/numeric escape for reserved or special characters: `&lt;` `&amp;` `&quot;` `&copy;` `&nbsp;`. Required when displaying characters that would otherwise be parsed as markup. `&nbsp;` also prevents line breaks between words — and is a common layout-abuse smell." },
      { q: "srcset vs picture — when each?", a: "`srcset` + `sizes`: same image, multiple resolutions; the browser picks based on viewport and DPR — resolution switching. `<picture>`: the author dictates different sources — different crops per breakpoint (art direction) or modern format fallbacks (AVIF→WebP→JPEG). If it's just 'same image, smaller file', srcset; if the image itself changes, picture." },
      { q: "What is Shadow DOM and how is it different from Virtual DOM?", a: "Completely unrelated concepts that interviewers love pairing. Shadow DOM is a **browser encapsulation feature**: a subtree with scoped styles attached to an element (web components, and natively in `<video>` controls). Virtual DOM is a **framework technique**: an in-memory JS representation of UI diffed against a previous version to compute minimal real-DOM updates (React). One is isolation; the other is a rendering optimization." },
      { q: "How would you lazy-load images, and what's the caveat?", a: "Native first: `loading=\"lazy\"` on below-the-fold images with width/height set to prevent CLS. For more control (custom thresholds, animations, LQIP placeholders) use IntersectionObserver. Caveat: never lazy-load the LCP/hero image — it adds delay to your biggest Web Vital; give it `fetchpriority=\"high\"` instead." },
      { q: "Cookies vs localStorage vs sessionStorage?", a: "Cookies: ~4KB, sent with every same-site request, support HttpOnly/Secure/SameSite — the only storage the server reads and the right home for session tokens. localStorage: ~5–10MB, persistent, synchronous, JS-readable (XSS-exposed), never sent to server — UI prefs. sessionStorage: same API, scoped to a tab, dies with it — wizard state. IndexedDB for anything large or offline." },
      { q: "What are data-* attributes and their limits?", a: "Author-defined attributes carrying element-scoped data: `data-user-id=\"42\"` → `el.dataset.userId`. Great for CSS state hooks, test ids, and event-delegation payloads. Limits: strings only, live in the DOM (visible to users, cost memory in huge lists), and shouldn't replace real state management." },
      { q: "Explain the template tag.", a: "Inert, parsed-but-not-rendered DOM: content doesn't display, scripts don't execute, images don't fetch. Clone with `template.content.cloneNode(true)` and stamp into the page. It's the efficient, injection-safer alternative to building markup strings, and the foundation of web component rendering." },
      { q: "What is microdata / structured data and why add it?", a: "Machine-readable annotations (schema.org vocabulary) that unlock rich search results — star ratings, prices, FAQ dropdowns, breadcrumbs. Two syntaxes: microdata attributes inline (`itemscope`/`itemprop`) or JSON-LD in a script tag. JSON-LD wins in practice: decoupled from markup and recommended by Google." },
      { q: "What does the sandbox attribute on iframe do?", a: "Applies maximum restrictions to the framed content — no scripts, no forms, no popups, treated as a unique origin — then you re-enable specific capabilities: `sandbox=\"allow-scripts allow-forms\"`. Gotcha: `allow-scripts allow-same-origin` together on same-origin content lets the frame remove its own sandbox — effectively no sandbox." },
      { q: "How do you make a custom element (web component) accessible?", a: "Shadow DOM doesn't hide you from accessibility duties: use semantic elements inside the shadow root (real `<button>`, not div), forward focus properly (`delegatesFocus: true`), reflect states with ARIA (`aria-expanded` on the host or internals), support keyboard interaction, and use ElementInternals for form participation (`formAssociated = true`)." },
    ]},

    { type: "h2", text: "50 Most Asked HTML Questions" },
    { type: "p", text: "The classic rapid-fire 50 (based on the popular [50-Html-Interview-QnA](https://github.com/zahidrahimoon/50-Html-Interview-QnA) collection), with answers upgraded to the depth a senior should give. Use these as a warm-up sweep before the deep questions above." },
    { type: "qa", items: [
      { q: "What is HTML?", a: "HyperText Markup Language — the standard markup language that defines the **structure and meaning** of web content. It's not a programming language (no logic); it's a document language the browser parses into the DOM. Hyper*text* refers to links — documents connected to other documents." },
      { q: "What is meant by 'markup language'?", a: "A language that annotates content with tags to describe its structure — headings, paragraphs, links, lists — rather than compute anything. The markup tells the consumer (browser, screen reader, crawler) what each piece of content *is*." },
      { q: "What is HTML5?", a: "The current living standard of HTML: semantic elements, native audio/video, canvas/SVG integration, new form input types and validation, storage APIs (localStorage/sessionStorage/IndexedDB), and web APIs like history, geolocation, and web workers. Since 2019 it's maintained as a version-less 'living standard' by WHATWG." },
      { q: "What are the new features in HTML5 compared to HTML4?", a: "Semantic elements (header/nav/main/article/section/footer), native `<audio>`/`<video>` (no Flash), `<canvas>` and inline SVG, new input types (email, date, number…) with built-in validation, placeholder/required/autofocus attributes, client-side storage, offline/app-cache (now service workers), and simplified DOCTYPE and charset declarations." },
      { q: "Give five advantages of HTML5.", a: "1) Semantics improve accessibility and SEO for free. 2) Native multimedia — no plugins. 3) Rich forms — less validation JavaScript. 4) Client-side storage enables offline-capable apps. 5) Canvas/SVG make graphics first-class. Bonus senior point: cleaner, shorter boilerplate (`<!DOCTYPE html>`, `<meta charset=\"UTF-8\">`)." },
      { q: "What does <!DOCTYPE html> do?", a: "Switches the browser into **standards mode**. Without it you get quirks mode — legacy IE-era box model and inconsistent layout. It's a parser instruction, not an element. (Deep dive in the Interview Questions above.)" },
      { q: "HTML vs XHTML?", a: "XHTML is HTML reformulated as strict XML: every tag closed, lowercase, attributes quoted, one root element — and one syntax error kills the whole page (draconian parsing). HTML5's forgiving parser won; XHTML survives mainly in XML pipelines (e.g., EPUB)." },
      { q: "head vs body?", a: "`<head>` holds machine-facing metadata — title, meta tags, links to CSS, scripts — nothing rendered directly. `<body>` holds everything users see and interact with. Practical nuance: scripts belong in head with `defer` (modern) — see the defer/async question above." },
      { q: "What are semantic elements?", a: "Elements whose names describe their meaning: header, nav, main, section, article, aside, footer, figure, time, mark. They give screen readers landmarks, search engines content structure, and developers self-documenting markup — versus a wall of divs." },
      { q: "Elements vs tags?", a: "A tag is the syntax token (`<p>`, `</p>`). An element is the parsed DOM object — opening tag + content + closing tag, with properties and behavior. Fifty divs in markup are tags; in the DOM tree they're elements you can query and manipulate." },
      { q: "What is the div element for?", a: "A generic, semantics-free container for grouping and styling. Use it when no semantic element fits — it's the *last* resort, not the default. A div with a click handler pretending to be a button is the #1 accessibility failure." },
      { q: "div vs span?", a: "div is block-level (full width, new line, all box properties); span is inline (flows with text, ignores width/height and vertical margins). div groups blocks of content; span targets a run of text for styling." },
      { q: "How do heading tags impact SEO?", a: "Headings define the document outline: one h1 stating the page's topic, h2–h6 forming a logical hierarchy without skipped levels. Search engines weight heading text for relevance and use structure for featured snippets; screen reader users navigate by headings. Never pick heading levels for their font size — that's CSS's job." },
      { q: "section vs article?", a: "article = self-contained content that makes sense syndicated alone (post, product card, comment). section = a titled thematic grouping within something. The RSS test: would it stand alone in a feed? article. Just a titled chunk? section. Neither? div." },
      { q: "What are empty (void) elements?", a: "Elements that can't have children and need no closing tag: img, br, hr, input, meta, link, source, track, wbr. The trailing slash is optional in HTML5 and ignored by the parser." },
      { q: "Block-level vs inline elements?", a: "Block: starts a new line, fills the container width, accepts all box properties (div, p, h1, ul, section). Inline: flows within text, width/height ignored (span, a, strong, em, img is inline-replaced). CSS display can override any default — the HTML categorization is just the starting value." },
      { q: "What are the 5 types of links in HTML?", a: "Text anchor links, image links (img inside a), external links (ideally with rel=\"noopener\" when target=\"_blank\"), bookmark/fragment links (#section-id), and email/phone protocol links (mailto:, tel:). All are the same `<a>` element — the href scheme and content vary." },
      { q: "Absolute vs relative URLs?", a: "Absolute: full scheme + host (https://site.com/img.png) — required for external resources. Relative: resolved against the current document or `<base>` (./img.png, /assets/img.png — root-relative). Prefer relative internally: environment-portable (dev/staging/prod) and shorter." },
      { q: "What is a fragment identifier?", a: "The #part of a URL identifying an element by id — the browser scrolls to it without a new request. Powers in-page navigation, deep links to headings (every heading on this site has one), and hash-based SPA routing (this site's router). CSS hook: the :target pseudo-class." },
      { q: "How do you create a hyperlink?", a: "`<a href=\"https://example.com\">Descriptive text</a>`. Senior details: link text must describe the destination (never 'click here' — bad for SEO and screen readers), target=\"_blank\" pairs with rel=\"noopener noreferrer\", and a link *navigates* — if it performs an action, it should be a button." },
      { q: "What is the canvas element used for?", a: "A JS-driven raster drawing surface: charts with huge datasets, games, image processing, signature pads. It's a bitmap — no DOM inside, not accessible by default (provide fallback content/ARIA), resolution-dependent (scale for devicePixelRatio)." },
      { q: "Canvas vs SVG?", a: "Canvas: imperative pixels, fast at thousands of objects, no per-shape events, blurry on zoom. SVG: declarative vector DOM — each shape is an element you can style with CSS, attach events to, and scale infinitely; slows at many thousands of nodes. Icons/diagrams → SVG; games/massive data viz → canvas. (Fuller comparison above.)" },
      { q: "How do you embed video in HTML5?", a: "`<video controls>` with `<source>` children for format fallback (WebM then MP4), plus poster, preload=\"metadata\", playsinline for iOS, and a `<track kind=\"captions\">` — captions are a WCAG requirement, and mentioning them is what makes this answer senior." },
      { q: "What does the controls attribute do?", a: "Renders the browser's native playback UI — play/pause, volume, seek, fullscreen — which is keyboard-accessible for free. Custom player UIs must recreate all of that accessibility; don't build one without a reason." },
      { q: "How do you create a form?", a: "`<form method=\"post\" action=\"/endpoint\">` containing labeled controls and a submit button. The senior checklist: every input labeled, correct type/inputmode/autocomplete, fieldset+legend for groups, native validation attributes first. (Full form pattern in the Forms section above.)" },
      { q: "What are the new HTML5 input types?", a: "email, url, tel, search, number, range, date, time, datetime-local, month, week, color, file improvements. Two free benefits: matching mobile keyboards and built-in validation. Unsupported types gracefully degrade to text — safe to use everywhere." },
      { q: "How does placeholder work, and what's the trap?", a: "`placeholder=\"hint\"` shows ghost text until the user types. The trap: it is NOT a label — it disappears on input, has low contrast, and isn't reliably announced. Every placeholder needs a real `<label>` alongside it." },
      { q: "What does required do?", a: "Blocks form submission until the field has a value, with a native error message — zero JS validation. Pair with aria-required semantics (implicit), a visible indicator, and server-side validation (client checks are UX, never security)." },
      { q: "How do you create a dropdown list?", a: "`<select>` with `<option>` children (grouped by `<optgroup>`), tied to a `<label>`. For a text input with suggestions instead, `<datalist>`. For heavily-styled dropdowns, know the cost: custom listboxes must reimplement keyboard + ARIA (combobox pattern in the Accessibility section)." },
      { q: "What does autofocus do?", a: "Focuses the element on page load. Use exactly once per page and only when the page's sole purpose is that field (search page, login). Misused autofocus disorients screen reader users by teleporting them past the page context." },
      { q: "What does autocomplete do?", a: "Controls browser autofill. The senior version: it's not just on/off — tokens like autocomplete=\"email\", \"new-password\", \"cc-number\", \"one-time-code\" make autofill precise, enable password managers, and are a WCAG 1.3.5 requirement for common fields." },
      { q: "How do radio buttons group?", a: "`<input type=\"radio\">` elements sharing the same `name` are mutually exclusive; each needs its own label, and the group belongs in a fieldset with a legend naming the question. Arrow keys move within the group (one Tab stop) — native roving tabindex." },
      { q: "What is the article element for?", a: "Self-contained, independently distributable content: blog post, news story, product card, forum comment. Can nest (comments inside a post are articles inside an article). Heading inside; time element for dates." },
      { q: "How do you build an accessible table?", a: "table > caption (what the table shows) + thead with th scope=\"col\" + tbody rows with th scope=\"row\" where applicable. Never for layout. colspan/rowspan sparingly — complex merged tables are hard for screen readers; consider restructuring." },
      { q: "What is localStorage for?", a: "Persistent (survives browser restarts) key-value string storage, ~5–10MB, synchronous, per-origin. Right for UI preferences and drafts; wrong for tokens (XSS-readable) and large data (IndexedDB). Full storage comparison table above." },
      { q: "What is the colspan attribute?", a: "Makes a table cell span N columns horizontally (rowspan is the vertical twin). Legitimate for summary rows and grouped headers; a smell when used to fake layout. Screen readers handle simple spans; deeply merged tables need headers/id associations." },
      { q: "How do you create a new section of content?", a: "`<section aria-labelledby=\"id-of-heading\">` with a heading inside — a section without a heading usually should be a div. Sections appear in the document outline and (when labeled) as screen reader landmarks." },
      { q: "What does the download attribute do?", a: "On an `<a>`, makes the link download the resource instead of navigating, optionally naming the file: `<a href=\"/report.pdf\" download=\"q3-report.pdf\">`. Same-origin URLs only (cross-origin ignores it). Signal it visually — users expect links to navigate." },
      { q: "What does async do on a script tag?", a: "Downloads in parallel and executes the moment it arrives — possibly mid-parse, in any order. Only for independent scripts (analytics). For app code use defer: also parallel download but executes after parsing, in order. (Full comparison above.)" },
      { q: "How do you create a tooltip?", a: "The title attribute gives a basic native tooltip — but it's mouse-only (no keyboard/touch access) and unstylable, so it fails accessibility for anything important. Real tooltips: a styled element toggled on hover AND focus, linked via aria-describedby, dismissible with Esc (WCAG 1.4.13)." },
      { q: "What are details and summary for?", a: "A native disclosure widget: `<details><summary>Label</summary>content</details>` — keyboard-accessible accordion with zero JS. The name attribute makes a group exclusive. This site's every Q&A uses it. The toggle event and ::details-content are the styling/scripting hooks." },
      { q: "How do you create a progress bar?", a: "`<progress value=\"70\" max=\"100\">` for task progress (determinate or indeterminate without value); `<meter>` for a gauge/measurement within a range (disk usage). Native elements are announced correctly by screen readers; custom bars need role=\"progressbar\" + aria-valuenow (like this site's reading bar)." },
      { q: "What is the time element for?", a: "Marks dates/times with a machine-readable datetime attribute: `<time datetime=\"2026-07-04\">July 4th</time>`. Search engines use it for event/article rich results; it makes 'yesterday' unambiguous to machines while staying human-friendly on screen." },
      { q: "How do you write comments in HTML?", a: "`<!-- comment -->` — stripped from rendering but **visible in view-source and shipped to every user**: never leave secrets, internal URLs, or TODO-with-credentials in them. Conditional comments (old IE) are dead. For heavy documentation, comment the build source, not the shipped HTML." },
      { q: "What does the iframe sandbox attribute do?", a: "Applies deny-all restrictions to embedded content (no scripts, forms, popups, treated as unique origin), then selectively re-enables with tokens: sandbox=\"allow-scripts allow-forms\". Gotcha: allow-scripts + allow-same-origin on same-origin content lets the frame un-sandbox itself. (Full iframe security notes above.)" },
      { q: "What does defer do on a script tag?", a: "Downloads in parallel with parsing, executes after the document is fully parsed, preserving order across deferred scripts — the correct default for application code in `<head>`. type=\"module\" scripts defer implicitly." },
      { q: "How do you create a line break, and when shouldn't you?", a: "`<br>` — for line breaks that are *content* (poems, addresses). Never for spacing between blocks (that's margin) and never stacked (`<br><br>` is a paragraph pretending). `<wbr>` marks an optional break point in long unbreakable strings; `<hr>` is a thematic break, not a divider decoration." },
      { q: "What does the hidden attribute do?", a: "Hides the element from rendering AND the accessibility tree — semantically 'not relevant yet', equivalent to display:none. This site toggles error messages with it. Note CSS display overrides it, and hidden=\"until-found\" (Chrome) keeps content findable via in-page search." },
      { q: "What do min and max do on inputs?", a: "Bound numeric/date/range inputs; step controls granularity; violating values fail constraint validation (:out-of-range/:invalid CSS hooks, blocked submit). Validate server-side too — DevTools edits attributes in one click." },
      { q: "What's the single most important habit in HTML?", a: "Reach for the element that means the thing: button for actions, a for navigation, label for every input, headings in order, landmarks for regions. Semantic-first HTML gives accessibility, SEO, and maintainability for free — everything else in this section builds on that habit." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Your marketing page ranks poorly despite good content. What do you check in the HTML?", a: "In order: unique title + meta description per page; exactly one h1 with a logical heading tree; semantic landmarks (crawler content-weighting); canonical tags (duplicate content from URL params?); server-rendered content (is the content even in the HTML, or injected by JS the crawler may not wait for?); structured data for rich results; image alts; internal links with descriptive anchor text; and Core Web Vitals, since page experience is a ranking factor." },
      { q: "A form on mobile shows the wrong keyboard and users mistype constantly. Fix it?", a: "Use the right `type` (email, tel, url, number) and, where type must stay text, `inputmode` (numeric, decimal, email) to control the keyboard. Add `autocomplete` tokens so autofill does the typing (email, tel, postal-code, one-time-code for OTP). For numeric codes: `inputmode=\"numeric\" pattern=\"[0-9]*\"` rather than type=number, which has spinner/scroll quirks." },
      { q: "The page jumps around while loading (ads, images, fonts). What HTML-level fixes apply?", a: "This is CLS. Images: always width/height or aspect-ratio so space is reserved. Ads/embeds: reserve a fixed-size container. Fonts: `font-display: swap` plus preloading the primary font, or size-adjusted fallback metrics to reduce swap shift. Avoid injecting banners above existing content post-load — reserve the slot in the initial HTML." },
      { q: "You must embed a third-party widget you don't fully trust. How?", a: "Iframe it with a strict `sandbox` (grant only what it needs, avoid the allow-scripts+allow-same-origin combo), a tight `allow` list for device features, `referrerpolicy=\"no-referrer\"`, and communicate only via postMessage with origin checks both ways. Load it lazily. Never inline their script into your page if isolation is the goal — that grants your entire origin." },
      { q: "Product images sometimes fail to load and users see broken icons. Graceful fix?", a: "Handle the `error` event on images to swap in a branded placeholder (`img.onerror = () => img.src = fallback` — careful to remove the handler to avoid loops if the fallback also fails). Meanwhile keep meaningful alt text so the failure still communicates content, and reserved dimensions so layout doesn't collapse." },
    ]},

    { type: "h2", text: "Coding Questions" },
    { type: "qa", items: [
      { q: "Build an accessible FAQ accordion with zero JavaScript.", tag: "easy", a: [
        { type: "code", lang: "html", code:
`<section aria-labelledby="faq-h">
  <h2 id="faq-h">FAQ</h2>
  <details name="faq">  <!-- same name = exclusive accordion -->
    <summary>Do you ship internationally?</summary>
    <p>Yes, to 40+ countries…</p>
  </details>
  <details name="faq">
    <summary>What's the return policy?</summary>
    <p>30 days, no questions…</p>
  </details>
</section>` },
        { type: "p", text: "Talking points: `<details>` is keyboard-accessible and announced by screen readers for free; the `name` attribute (2024+) makes the group exclusive; style the marker with `summary::marker` or `list-style: none`. This zero-JS answer usually impresses more than a div-based one." },
      ]},
      { q: "Write the markup for a fully accessible email + password login form.", tag: "medium", a: [
        { type: "code", lang: "html", code:
`<form method="post" action="/login">
  <h1>Sign in</h1>

  <label for="email">Email</label>
  <input id="email" name="email" type="email"
         required autocomplete="username"
         aria-describedby="email-err">
  <p id="email-err" role="alert" hidden></p>

  <label for="pw">Password</label>
  <input id="pw" name="password" type="password"
         required minlength="8"
         autocomplete="current-password"
         aria-describedby="pw-err">
  <p id="pw-err" role="alert" hidden></p>

  <button type="submit">Sign in</button>
  <a href="/forgot">Forgot password?</a>
</form>` },
        { type: "p", text: "Why each piece: real labels (not placeholders); `autocomplete=\"username\"/\"current-password\"` enables password managers; `role=\"alert\"` regions announce errors when unhidden; errors linked via aria-describedby; submit is a real button. Bonus mention: a show-password toggle must be a `type=\"button\"` with `aria-pressed`." },
      ]},
      { q: "Implement a responsive hero image: AVIF/WebP with JPEG fallback, portrait crop on mobile, optimized for LCP.", tag: "medium", a: [
        { type: "code", lang: "html", code:
`<link rel="preload" as="image" href="hero-1200.avif"
      imagesrcset="hero-600.avif 600w, hero-1200.avif 1200w"
      imagesizes="100vw">

<picture>
  <source media="(max-width: 600px)" type="image/avif"
          srcset="hero-portrait.avif">
  <source type="image/avif"
          srcset="hero-600.avif 600w, hero-1200.avif 1200w"
          sizes="100vw">
  <source type="image/webp"
          srcset="hero-600.webp 600w, hero-1200.webp 1200w"
          sizes="100vw">
  <img src="hero-1200.jpg" width="1200" height="600"
       fetchpriority="high" decoding="async"
       alt="Snow-capped mountain range at sunrise">
</picture>` },
        { type: "p", text: "Talking points: sources are checked top-down (crop first, then format); the img is the required fallback and carries dimensions to prevent CLS; fetchpriority + preload attack LCP; no loading=lazy on a hero." },
      ]},
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Div-soup with click handlers instead of `<button>` / `<a>` — loses keyboard support, focus, and semantics in one move.",
      "Placeholder text used as the only label.",
      "Multiple `<h1>`s or skipped heading levels (h2 → h4).",
      "Missing width/height on images → CLS.",
      "`loading=\"lazy\"` on the hero image, delaying LCP.",
      "Storing auth tokens in localStorage.",
      "Using tables for layout, or data tables without th/scope/caption.",
      "Forgetting `type=\"button\"` on non-submit buttons inside forms.",
      "innerHTML with user input — XSS.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Semantic-first: reach for the element that means the thing; div is the last resort.",
      "Every image: alt + dimensions. Every input: a label. Every page: one h1, unique title/description.",
      "Prefer platform features (dialog, details, native validation, lazy loading) before writing JS.",
      "Validate markup accessibility with Lighthouse + axe as part of CI, not as an afterthought.",
      "Learn the resource-hint toolbox (preload/prefetch/preconnect) — it's HTML's biggest performance lever.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Senior-level HTML = semantics (article/section/landmarks, one h1), forms done right (labels, types, autocomplete, native validation), media done right (srcset/picture, lazy loading with dimensions, captions), the storage decision table, security awareness (iframe sandbox, innerHTML XSS, cookies for tokens), and platform components (dialog, details, template, web components). If you can explain *why* for each of those, the HTML round is yours." },
  ],
};
