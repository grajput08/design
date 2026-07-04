export default {
  id: "css",
  title: "CSS",
  description:
    "Specificity to container queries, flexbox to cascade layers — the CSS depth interviewers drill into, with the classic coding problems.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "CSS interviews for seniors have two layers: **mechanics** (can you explain the cascade, stacking contexts, and why margin collapses?) and **judgment** (how do you architect CSS that 15 people can touch without fear?). Most candidates know flexbox; far fewer can explain why their z-index: 9999 isn't working. That second group gets hired." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Selectors and specificity" },
    { type: "p", text: "Specificity is a 3-part score **(a, b, c)**: a = ID selectors, b = classes/attributes/pseudo-classes, c = elements/pseudo-elements. Compare left to right; higher wins. Inline styles beat all selectors; `!important` beats inline; the universal selector and combinators add nothing." },
    { type: "code", lang: "css", code:
`/* (0,0,1) */  p { }
/* (0,1,1) */  p.intro { }
/* (0,2,0) */  .nav .link { }
/* (1,0,0) */  #header { }          /* beats any number of classes */

/* Modern control over specificity: */
:where(.nav a) { }   /* specificity ZERO — easily overridable */
:is(#a, .b) c { }    /* takes the HIGHEST of its arguments */` },
    { type: "list", items: [
      "Same specificity → **source order** wins (last rule).",
      "The full cascade order: origin & importance (user-agent < user < author < author !important…) → cascade layers → specificity → order of appearance.",
      "`:where()` having zero specificity is the modern way libraries ship overridable defaults — a great senior detail to mention.",
    ]},
    { type: "h3", text: "Inheritance" },
    { type: "p", text: "Text-ish properties inherit (color, font-*, line-height, letter-spacing, visibility, cursor); box-ish ones don't (margin, padding, border, width, background). Control it explicitly with the keywords `inherit`, `initial`, `unset` (inherit if inheritable, else initial), and `revert` (back to browser default). Custom properties always inherit — that's what makes theming with them work." },
    { type: "h3", text: "Box model" },
    { type: "code", lang: "css", code:
`/* content-box (default): width = content only
   border-box: width = content + padding + border */
*, *::before, *::after { box-sizing: border-box; }  /* universal reset */` },
    { type: "p", text: "The follow-up everyone gets: **margin collapse**. Adjacent vertical margins of block elements merge into the larger one (siblings, parent/first-child, empty blocks). It does NOT happen: horizontally, in flex/grid containers, or across padding/border/BFC boundaries. 'My child's margin-top moves the parent' → classic parent-child collapse; fix with padding, border, or making the parent a flow-root/flex container." },
    { type: "h3", text: "Display and position" },
    { type: "table", headers: ["display", "Behavior"], rows: [
      ["block", "Full width, new line, all box properties apply"],
      ["inline", "Flows with text; width/height ignored, vertical margins ignored"],
      ["inline-block", "Flows inline but respects width/height/margins"],
      ["flex / grid", "Establishes a flex/grid formatting context for children"],
      ["none", "Removed from layout AND accessibility tree (vs visibility:hidden which keeps space, vs opacity:0 which keeps space and interactivity)"],
      ["contents", "Element's own box vanishes; children participate in parent layout (careful: a11y quirks historically)"],
    ]},
    { type: "table", headers: ["position", "Relative to", "Notes"], rows: [
      ["static", "Normal flow", "Default; top/left ignored"],
      ["relative", "Its own normal position", "Keeps its space; creates containing block for absolute children"],
      ["absolute", "Nearest positioned ancestor", "Out of flow; the #1 layout question"],
      ["fixed", "Viewport", "Gotcha: an ancestor with transform/filter/perspective becomes its containing block"],
      ["sticky", "Nearest scroll container", "relative until threshold, then pinned; fails if any ancestor has overflow:hidden, or if it has no room to move"],
    ]},

    { type: "h2", text: "Layout: Flexbox and Grid" },
    { type: "h3", text: "Flexbox — one dimension" },
    { type: "code", lang: "css", code:
`.container {
  display: flex;
  flex-direction: row;        /* main axis */
  justify-content: space-between;  /* main-axis alignment */
  align-items: center;        /* cross-axis alignment */
  gap: 1rem;                  /* use gap, not margins */
  flex-wrap: wrap;
}
.item {
  flex: 1 1 200px;  /* grow shrink basis — learn the shorthand cold */
}
/* flex: 1      → 1 1 0    (share space equally, ignore content size)
   flex: auto   → 1 1 auto (grow from content size)
   flex: none   → 0 0 auto (rigid) */` },
    { type: "p", text: "Interview favorites: `flex: 1` vs `flex: auto` (basis 0 divides ALL space equally; basis auto divides *leftover* space, so bigger content stays bigger); why `min-width: 0` is needed to let flex items shrink below content size (the truncated-text-in-flexbox bug); `margin-left: auto` for pushing one item right." },
    { type: "h3", text: "Grid — two dimensions" },
    { type: "code", lang: "css", code:
`.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}
/* ^ THE responsive-cards one-liner: no media queries needed.
   auto-fill keeps empty tracks; auto-fit collapses them
   so few items stretch wider. */

.layout {
  display: grid;
  grid-template-areas:
    "sidebar header"
    "sidebar main";
  grid-template-columns: 240px 1fr;
  grid-template-rows: 64px 1fr;
}
.sidebar { grid-area: sidebar; }` },
    { type: "p", text: "**Flexbox vs Grid** — the eternal question: flexbox distributes items along one axis, content-out (size emerges from content); grid defines a two-dimensional structure, layout-in (content fits the structure). Navbars, toolbars, centering → flex. Page shells, card grids, anything with row+column alignment → grid. They compose: grid for the shell, flex inside components. `subgrid` lets nested grids align to parent tracks (aligning card internals across a row)." },
    { type: "callout", kind: "tip", title: "Centering — have three answers ready", body: "1) `display: grid; place-items: center;` (cleanest). 2) Flex: `justify-content` + `align-items: center`. 3) Absolute + `translate(-50%,-50%)` for overlays. Saying 'grid place-items' first signals currency." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Transitions, transforms, animations" },
    { type: "code", lang: "css", code:
`.card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.card:hover { transform: translateY(-4px) scale(1.01); }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.4; }
}
.badge { animation: pulse 2s ease-in-out infinite; }` },
    { type: "list", items: [
      "**Performance rule**: animate only `transform` and `opacity` — compositor-only, GPU-accelerated, no layout/paint. Animating width/height/top/left triggers layout every frame → jank. This is the most repeated CSS perf question.",
      "Transition = A→B between two states, needs a trigger. Animation = multi-step keyframes, can run automatically, loop, and alternate.",
      "`transform` functions: translate, scale, rotate, skew — now also individual properties (`translate: 0 -4px; rotate: 45deg`). Transforms create a stacking context AND become the containing block for fixed/absolute descendants (the 'my fixed header broke' bug).",
      "`will-change: transform` promotes a layer *sparingly* — each layer costs memory.",
      "Respect `prefers-reduced-motion` — an accessibility requirement, and an easy senior point.",
    ]},
    { type: "h3", text: "CSS variables (custom properties)" },
    { type: "code", lang: "css", code:
`:root {
  --accent: #6366f1;
  --space: 8px;
}
.dark { --accent: #818cf8; }   /* runtime theming: just flip a class */

.btn {
  background: var(--accent);
  padding: calc(var(--space) * 2);
  /* fallback: */
  color: var(--btn-color, white);
}` },
    { type: "p", text: "vs SASS variables — the guaranteed question: SASS variables are compile-time (gone in output); custom properties are **runtime** — they cascade, inherit, respond to media queries and class changes, and are readable/writable from JS (`getComputedStyle`, `style.setProperty`). Theming and dark mode are only sanely possible with custom properties. Best of both: SASS for structure/loops, custom properties for tokens (exactly how this site is built)." },
    { type: "h3", text: "Pseudo-classes vs pseudo-elements" },
    { type: "list", items: [
      "**Pseudo-classes** (single colon) select existing elements by *state*: `:hover`, `:focus-visible` (keyboard-only focus rings — know this one), `:nth-child(2n)`, `:not()`, `:is()`, `:where()`, `:has()`, `:checked`, `:disabled`, `:first-child`.",
      "**Pseudo-elements** (double colon) create *virtual* elements: `::before`, `::after` (need `content`), `::placeholder`, `::selection`, `::marker`, `::backdrop`, `::first-line`.",
      "`:nth-child(2)` = second child if it matches; `:nth-of-type(2)` = second element of that type — a classic gotcha.",
      "**`:has()`** — the 'parent selector' finally exists: `.card:has(img)` styles cards containing images; `form:has(:invalid)` styles forms with errors; `label:has(+ input:focus)`. Mentioning real :has() uses is a strong currency signal.",
    ]},
    { type: "h3", text: "Units" },
    { type: "table", headers: ["Unit", "Relative to", "Use for"], rows: [
      ["px", "Fixed", "Borders, shadows, precise details"],
      ["rem", "Root font-size", "Font sizes, spacing — respects user zoom prefs (a11y!)"],
      ["em", "Parent/element font-size", "Padding that scales with the component's text; careful: compounds when nested"],
      ["%", "Parent dimension", "Fluid widths"],
      ["vw / vh", "Viewport", "Hero sections; mobile gotcha → use dvh/svh for the browser-chrome issue"],
      ["ch", "Width of '0' glyph", "Line length: max-width: 65ch"],
      ["fr", "Free space in grid", "Grid track sizing"],
    ]},
    { type: "p", text: "The a11y point that wins the units question: users who set a larger default font size get respected by rem-based sizing but ignored by px-based sizing. `clamp(1rem, 0.5rem + 1.5vw, 1.5rem)` gives fluid type with sane bounds." },
    { type: "h3", text: "z-index and stacking contexts" },
    { type: "p", text: "z-index only competes **within the same stacking context**. New stacking contexts are created by: positioned elements with z-index, `opacity < 1`, `transform`, `filter`, `will-change`, `isolation: isolate`, fixed/sticky position, and more. The debugging insight: if `z-index: 9999` isn't working, an ancestor created a stacking context whose *own* z-index is lower than the competitor's context — no child value can escape it. Fix at the ancestor level, and use `isolation: isolate` to intentionally scope component z-indexes." },
    { type: "h3", text: "Overflow, object-fit, aspect-ratio" },
    { type: "list", items: [
      "`overflow: hidden|scroll|auto|clip` — auto shows scrollbars only when needed; any non-visible value creates a scroll container (breaking descendant `position: sticky`) and a BFC.",
      "Text truncation: single line = `overflow: hidden; white-space: nowrap; text-overflow: ellipsis` (element needs a constrained width — hence min-width:0 in flex). Multi-line = `-webkit-line-clamp` with box-orient, or the newer `line-clamp`.",
      "`object-fit: cover` (crop to fill — avatars, cards) vs `contain` (letterbox) vs `fill` (distort). `object-position` picks the crop anchor. Same concepts as background-size.",
      "`aspect-ratio: 16/9` reserves space before media loads — a modern CLS fix replacing the padding-top hack.",
    ]},

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Responsive design: media queries and container queries" },
    { type: "code", lang: "css", code:
`/* Media query: responds to the VIEWPORT */
@media (min-width: 768px) and (prefers-color-scheme: dark) { }

/* Container query: responds to the COMPONENT'S container */
.card-wrapper { container-type: inline-size; container-name: card; }

@container card (min-width: 400px) {
  .card { grid-template-columns: 120px 1fr; }  /* horizontal layout */
}` },
    { type: "p", text: "Why container queries matter: a card in a wide main column and the same card in a narrow sidebar need different layouts — the viewport width can't distinguish them. Container queries make components **truly reusable**: they adapt to the space they're given. Also know: `cqw`/`cqi` units, style queries (`@container style(--variant: featured)`), and that a container can't size itself based on its own query (hence the wrapper)." },
    { type: "list", items: [
      "Media features beyond width: `prefers-color-scheme`, `prefers-reduced-motion`, `hover: hover` (real mouse vs touch), `orientation`, `resolution`.",
      "Range syntax: `@media (400px <= width <= 800px)` — cleaner than min/max pairs.",
      "Mobile-first (min-width, progressive enhancement) remains the default strategy; content-driven breakpoints beat device-driven ones.",
    ]},
    { type: "h3", text: "Modern CSS: layers, nesting, :has, and friends" },
    { type: "code", lang: "css", code:
`/* Cascade layers: order of layers beats specificity WITHIN authorship */
@layer reset, base, components, utilities;
@layer components {
  .btn { background: blue; }   /* utilities layer beats this even
                                  with lower specificity */
}

/* Native nesting (no preprocessor) */
.card {
  color: gray;
  &:hover { color: black; }
  .title { font-weight: 600; }
}

/* Logical properties: i18n-ready (RTL flips automatically) */
.box { margin-inline-start: 1rem; padding-block: 2rem; }` },
    { type: "list", items: [
      "**Cascade layers** solve the specificity war structurally: later layers win regardless of selector specificity — resets can't fight components, utilities always win. Third-party CSS can be quarantined into a low layer.",
      "Also worth name-dropping with a use case each: `:focus-visible`, `accent-color`, `color-mix()`, `@scope`, scroll-driven animations (`animation-timeline: scroll()`), `text-wrap: balance` for headlines, `overscroll-behavior: contain` for modals.",
    ]},
    { type: "h3", text: "Filters, backdrop-filter, clip-path, shapes" },
    { type: "code", lang: "css", code:
`/* Glassmorphism (this site's header) */
.glass {
  background: rgba(255,255,255,0.7);
  backdrop-filter: blur(14px) saturate(1.4);  /* blurs what's BEHIND */
}

.thumb:hover { filter: brightness(1.1) saturate(1.2); }  /* the element itself */

.hexagon { clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }

/* Text flows around a shape */
img.pull { float: left; shape-outside: circle(50%); }` },
    { type: "h3", text: "CSS architecture" },
    { type: "list", items: [
      "**BEM** (`block__element--modifier`): flat specificity, self-documenting; verbose but scales in team codebases without tooling.",
      "**Utility-first** (Tailwind): styles co-located with markup, no naming, tiny purged CSS; trade-off is markup noise and a design-token discipline requirement.",
      "**CSS Modules / scoped styles**: build-time class hashing kills global collisions — the default in most React apps.",
      "**ITCSS layering** (settings → tools → generic → elements → components → utilities, specificity increasing downward) — pairs beautifully with native @layer now.",
      "The senior answer to 'which one?': whichever the team already uses, enforced consistently; the enemy is mixing conventions. Design tokens as custom properties under all of them.",
    ]},
    { type: "h3", text: "CSS performance and critical CSS" },
    { type: "list", items: [
      "CSS is **render-blocking**: the browser won't paint until CSSOM is built. Ship less of it, and split it.",
      "**Critical CSS**: inline the above-the-fold styles in `<head>` (aim < ~14KB), load the rest async (`media=\"print\" onload=\"media='all'\"` trick or split files). Tools: critical, critters/beasties (automated in Next.js).",
      "Selector matching is right-to-left — `.nav a` checks every anchor on the page. Rarely your bottleneck, but explains why huge universal-descendant selectors hurt.",
      "`content-visibility: auto` + `contain-intrinsic-size` skips rendering off-screen sections — big wins on long pages.",
      "Avoid `@import` in CSS (serializes requests). Purge unused CSS (coverage tab, PurgeCSS). Compress and cache immutably.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A responsive dashboard shell using the modern toolkit — grid areas, sticky sidebar, container-query cards, custom-property theming:" },
    { type: "code", lang: "css", code:
`:root { --sidebar: 260px; --surface: #fff; --text: #18181b; }
[data-theme="dark"] { --surface: #111; --text: #eee; }

.shell {
  display: grid;
  grid-template-areas: "nav header" "nav main";
  grid-template-columns: var(--sidebar) 1fr;
  grid-template-rows: 64px 1fr;
  min-height: 100dvh;
}
.nav    { grid-area: nav; position: sticky; top: 0; height: 100dvh; }
.header { grid-area: header; position: sticky; top: 0;
          backdrop-filter: blur(12px); z-index: 10; }
.main   { grid-area: main; container-type: inline-size; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
}
@container (max-width: 500px) {
  .cards { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .shell { grid-template-areas: "header" "main"; grid-template-columns: 1fr; }
  .nav { position: fixed; translate: -100% 0; transition: translate .25s; }
  .nav.open { translate: 0 0; }
}` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "Explain the cascade — what actually decides which rule wins?", a: "In order: (1) origin and importance — user-agent < user < author, with !important reversing that order; (2) cascade layers — later layers beat earlier ones; (3) specificity — (ids, classes, elements); (4) source order — last wins. Inline styles act as higher-than-any-selector specificity. Most devs only know steps 3–4; naming all four is the senior answer." },
      { q: "Why isn't my z-index: 9999 working?", a: "Because z-index competes only within a stacking context. Some ancestor (opacity<1, transform, filter, will-change, position+z-index…) created a context whose own stack level is below the competing element's context — children can never escape their context's level. Fix: raise/remove the context on the ancestor, or restructure. Use isolation: isolate to deliberately scope component z-indexes." },
      { q: "Difference between display:none, visibility:hidden, opacity:0?", a: "display:none — removed from layout and the accessibility tree; no space, not focusable. visibility:hidden — keeps its space, removed from a11y tree, not clickable; can be un-hidden per-descendant. opacity:0 — keeps space, still focusable and clickable (a real a11y/UX hazard for 'hidden' interactive elements), stays in the a11y tree, and is animatable/compositor-friendly." },
      { q: "How does margin collapse work?", a: "Adjacent vertical margins of in-flow block boxes merge to the largest (or sum of oddly-signed pairs). Happens between siblings, parent and first/last child (margin 'leaks' out), and through empty blocks. Never horizontal, never in flex/grid, blocked by padding/border/inline content/BFC. The famous bug — child's margin-top moving the parent — is fixed with parent padding, border, or display: flow-root." },
      { q: "What is a BFC (block formatting context)?", a: "An isolated layout region: floats are contained, margins don't collapse across its boundary, and it doesn't overlap floats. Created by flow-root (the purpose-built one), overflow≠visible, floats, flex/grid items, inline-blocks. Classic uses: containing floats (clearfix's modern replacement is display:flow-root) and preventing text wrap-under next to a float." },
      { q: "flex: 1 vs flex: auto — what's the difference?", a: "flex:1 = 1 1 0 — basis zero, so ALL container space is distributed equally; items end up equal regardless of content. flex:auto = 1 1 auto — items start at content size and share only the leftover, so bigger content stays bigger. Follow-up: a flex item won't shrink below its content's min size until you set min-width: 0 (or overflow: hidden) — the truncated-text bug." },
      { q: "How would you build a responsive grid of cards without media queries?", a: [
        { type: "code", lang: "css", code: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));\n  gap: 1rem;\n}` },
        { type: "p", text: "minmax gives each column a floor of 250px and lets it grow; auto-fill creates as many columns as fit and wraps the rest. auto-fit additionally collapses empty tracks so two cards stretch across the row. One declaration, fully fluid." },
      ]},
      { q: "Why do we animate transform/opacity instead of top/width?", a: "The rendering pipeline is layout → paint → composite. top/width/height invalidate layout — the browser recomputes geometry for affected elements every frame, on the main thread. transform/opacity are compositor-only: the element is promoted to a GPU layer and moved/faded without layout or paint, often off the main thread — smooth even while JS is busy. Check any animation in DevTools Performance: purple (layout) every frame = jank source." },
      { q: "rem vs em — and why does it matter for accessibility?", a: "rem is relative to the root font-size, em to the current element's (inherited) font-size — em compounds when nested, rem doesn't. Accessibility: users can raise their browser's default font size; rem-based type and spacing scale with that preference, px ignores it. Convention: rem for font sizes and layout spacing, em for spacing that should scale with a component's own text (like button padding), px for hairline details." },
      { q: "What are cascade layers and what problem do they solve?", a: "@layer establishes explicit priority tiers — later-declared layers beat earlier ones regardless of selector specificity. This structurally ends specificity wars: declare `@layer reset, base, components, utilities` and a one-class utility reliably overrides a complex component selector. Also perfect for demoting third-party CSS into a low layer so your styles always win without !important." },
      { q: "Explain :has() with real use cases.", a: "The relational ('parent') selector: `.card:has(> img)` — cards that contain an image; `form:has(:invalid)` — style the submit area when errors exist; `label:has(+ input:focus)` — highlight a label while its input is focused; `body:has(dialog[open])` — lock scroll when a modal is open. It selects the anchor element based on its descendants/siblings — things that previously required JS state classes." },
      { q: "Media queries vs container queries?", a: "Media queries respond to viewport/device conditions — right for page-level layout (sidebar collapse, nav swap). Container queries respond to the size of an ancestor container — right for components, which may render in a wide main area or a narrow sidebar on the same viewport. CQs are what make a design-system card genuinely context-independent. Requires container-type on the queried ancestor; component can't self-query its own size." },
      { q: "How do CSS custom properties differ from preprocessor variables?", a: "Preprocessor variables are compile-time text substitution — gone at runtime, can't respond to anything. Custom properties live in the cascade: they inherit, can be redefined per selector/media query/theme class, animate (with @property), and bridge to JS both ways. Runtime theming (dark mode) fundamentally requires custom properties. Best practice: SASS for structure and loops, custom properties for every design token." },
      { q: "position: sticky isn't sticking. Why?", a: "The four classic causes: (1) an ancestor has overflow: hidden/auto/scroll — the sticky containment becomes that scroll container; (2) no offset set (needs top/left etc.); (3) the sticky element is as tall as its container — no room to travel; (4) a parent with height constraints from flex/grid stretching. Debug by walking up ancestors checking computed overflow." },
      { q: "What does isolation: isolate do?", a: "Creates a new stacking context with no other side effects (unlike opacity/transform hacks). Use it on component roots so internal z-index values (dropdown: 10, tooltip: 20) can never leak out and fight with other components — z-index becomes locally scoped by design." },
      { q: "How do you theme a site for dark mode?", a: "Define semantic tokens as custom properties on :root (--bg, --text, --accent), override them under [data-theme=dark] and/or a prefers-color-scheme media query, and set color-scheme: dark so form controls and scrollbars follow. Persist choice to localStorage and apply it in a tiny inline script before first paint to avoid the flash of wrong theme. Never hardcode colors in components — only tokens." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Your CSS bundle is 900KB and render-blocking. Attack plan?", a: "Measure first: DevTools Coverage tab to quantify unused CSS (often 80%+). Then: purge unused rules (PurgeCSS/Tailwind JIT); split per-route CSS via the bundler and CSS Modules; extract and inline critical above-the-fold CSS, loading the rest async; remove duplicate framework imports and dead theme files; compress (brotli) and cache immutably with hashed filenames. Long-term: adopt scoped styles so dead CSS becomes deletable with its component." },
      { q: "A dropdown menu renders behind a card elsewhere on the page. Walk through debugging.", a: "This is stacking contexts. Inspect the dropdown's ancestors in DevTools looking for context creators (transform, opacity, filter, will-change, position+z-index). The dropdown's context is capped by its ancestor's stack level. Fixes: raise the ancestor's z-index, remove the accidental context (e.g. a leftover transform), portal the dropdown to body level (what UI libraries do), or use the Popover API / top layer which escapes stacking entirely." },
      { q: "The design team wants glassmorphism panels but they jank while scrolling on low-end devices. Options?", a: "backdrop-filter blur is expensive — it re-blurs on every frame of what's behind. Options: reduce blur radius (cost scales with it); apply it to small fixed areas (header) not large scrolling panels; swap to semi-transparent solid backgrounds on low-end via prefers-reduced-transparency or a perf-based class; pre-blur a static background image instead of live blurring; ensure the panel is its own compositor layer so at least it doesn't repaint neighbors." },
      { q: "Text overflows its card in German and gets cut. What robust fixes apply?", a: "Design for text expansion: avoid fixed heights on text containers (min-height instead); overflow-wrap: break-word for long compound words; hyphens: auto with lang attribute set; line-clamp with ellipsis where truncation is acceptable (plus title/tooltip for full text); prefer intrinsic sizing (min-content awareness) and test with pseudo-localization. Never rely on 'it fits in English'." },
      { q: "You join a codebase where every rule has !important. How do you dig out?", a: "Don't big-bang rewrite. Freeze: lint rule banning new !important. Quarantine: wrap legacy CSS in a low cascade layer (@layer legacy) — new code in higher layers now wins without !important, letting you delete old ones opportunistically. Migrate component-by-component to scoped styles (CSS Modules) with flat specificity, and add visual regression tests (Chromatic/Percy) so cleanup is safe." },
    ]},

    { type: "h2", text: "Coding Questions" },
    { type: "qa", items: [
      { q: "Center a div — show the three standard ways.", tag: "easy", a: [
        { type: "code", lang: "css", code:
`/* 1. Grid (cleanest) */
.parent { display: grid; place-items: center; }

/* 2. Flexbox */
.parent { display: flex; justify-content: center; align-items: center; }

/* 3. Absolute (overlays, unknown parent display) */
.child {
  position: absolute; top: 50%; left: 50%;
  translate: -50% -50%;
}` },
      ]},
      { q: "Build the 'holy grail' layout: header, footer, 3 columns, sticky footer on short pages.", tag: "medium", a: [
        { type: "code", lang: "css", code:
`body {
  display: grid;
  min-height: 100dvh;
  grid-template-rows: auto 1fr auto;
  grid-template-columns: 200px 1fr 200px;
  grid-template-areas:
    "header header header"
    "nav    main   aside"
    "footer footer footer";
}
header { grid-area: header; }
nav    { grid-area: nav; }
main   { grid-area: main; }
aside  { grid-area: aside; }
footer { grid-area: footer; }

@media (max-width: 768px) {
  body {
    grid-template-columns: 1fr;
    grid-template-areas: "header" "nav" "main" "aside" "footer";
  }
}` },
        { type: "p", text: "The 1fr middle row pushes the footer to the viewport bottom on short content — the sticky-footer requirement solved structurally. Rearranging areas in one media query is the whole responsive story." },
      ]},
      { q: "Pure-CSS toggle switch (no JS), accessible.", tag: "medium", a: [
        { type: "code", lang: "html", code:
`<label class="switch">
  <input type="checkbox" role="switch">
  <span class="track" aria-hidden="true"></span>
  Enable notifications
</label>` },
        { type: "code", lang: "css", code:
`.switch { display: inline-flex; align-items: center; gap: .5rem; }
.switch input { position: absolute; opacity: 0; }  /* keep it focusable! */

.track {
  width: 44px; height: 24px; border-radius: 999px;
  background: #cbd5e1; position: relative; transition: background .2s;
}
.track::after {
  content: ""; position: absolute; inset: 2px auto 2px 2px;
  width: 20px; border-radius: 50%; background: #fff;
  transition: translate .2s;
}
input:checked + .track { background: #6366f1; }
input:checked + .track::after { translate: 20px 0; }
input:focus-visible + .track { outline: 2px solid #6366f1; outline-offset: 2px; }` },
        { type: "p", text: "Key points interviewers check: the real checkbox stays in the DOM (opacity:0, not display:none) so keyboard and screen readers work; :checked + sibling drives the visuals; :focus-visible ring is forwarded to the track; label wraps everything for a big hit target." },
      ]},
      { q: "Single-element loading spinner.", tag: "easy", a: [
        { type: "code", lang: "css", code:
`.spinner {
  width: 32px; height: 32px;
  border: 3px solid rgba(99,102,241,.25);
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin { to { rotate: 1turn; } }` },
        { type: "p", text: "Bonus a11y: pair with role=status and visually-hidden 'Loading…' text; wrap the animation in @media (prefers-reduced-motion: no-preference)." },
      ]},
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Fighting specificity with !important instead of restructuring (or using layers/:where).",
      "Absolute positioning for page layout — brittle; grid/flex first, absolute for overlays only.",
      "Fixed px heights on text containers — breaks with translation, zoom, and user font settings.",
      "Animating layout properties (width/top/margin) and shipping jank.",
      "z-index arms race (9999…) instead of understanding stacking contexts.",
      "Removing focus outlines (`outline: none`) without a :focus-visible replacement — a11y failure.",
      "Margins for gaps between flex/grid children instead of gap.",
      "Deep descendant selectors coupling CSS to DOM structure (.page .list .item .title span).",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Design tokens as custom properties; components only reference tokens.",
      "Flat, single-class selectors (BEM or CSS Modules); reserve the cascade for tokens and typography.",
      "Mobile-first media queries for pages, container queries for components.",
      "Animate transform/opacity; honor prefers-reduced-motion.",
      "Adopt @layer ordering: reset → base → components → utilities.",
      "Let content define breakpoints; use clamp() for fluid type; max-width in ch for readable lines.",
      "Audit with the Coverage tab; purge and split CSS per route.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "The CSS bar at 6 YOE: explain the full cascade (origins → layers → specificity → order), debug stacking contexts and margin collapse from memory, know flex vs grid trade-offs and the shorthand math, theme with custom properties, adapt components with container queries, keep animations compositor-only, and have an architecture opinion (scoped styles + tokens + layers) you can defend. The coding classics — centering, holy grail, toggle, spinner — should take you minutes, not tries." },
  ],
};
