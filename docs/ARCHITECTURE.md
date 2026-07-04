# Architecture

## Overview

The site is a hash-routed single-page documentation app with zero runtime dependencies.
Three layers:

1. **Shell** (`index.html`) — semantic landmarks (header/nav/main/aside), SEO meta,
   the search `<dialog>`, and a pre-paint inline script that applies the persisted
   theme before first render (prevents theme flash).
2. **Engine** (`script.js`) — everything interactive.
3. **Content** (`js/content/*.js`) — 20 declarative data modules, lazy-loaded.

## Routing

`#/<section-id>/<heading-slug>` — handled by a `hashchange` listener.
The section id is looked up in `js/sections.js`; its content module is dynamically
imported (and cached in a Map) on first visit. The optional heading slug scrolls to
an anchored heading after render. Unknown routes fall back to the home/hero view.

## Content model

Each module default-exports `{ id, title, description, blocks }` where `blocks` is an
array of typed nodes:

| Block | Renders as |
|---|---|
| `h2` / `h3` | Anchored heading (feeds TOC + scroll spy) |
| `p` / string | Paragraph with inline `code`/**bold**/*italic* formatting |
| `list` | ul/ol |
| `table` | Responsive scrollable table |
| `code` | Dark code block + language label + copy button + highlighting |
| `qa` | Accordion group of `<details>` questions (counted in section meta) |
| `callout` | info/tip/warn/danger aside |
| `cards` | Card grid (used on home + resources) |
| `steps` | Numbered step list |

Rendering escapes all text before applying inline formatting; code highlighting
tokenizes raw source and escapes each token, so content can never inject HTML.

## Search

Built lazily: first open (or idle time via `requestIdleCallback`) imports all content
modules and flattens them into `{ sectionId, heading, slug, text }` entries. Queries
are term-AND matched with heading hits weighted 5×, deduped per heading, capped at 20.
The dialog is a native `<dialog>` (focus trap + Esc + backdrop free), with full
keyboard navigation (↑↓/Enter) and match highlighting via `<mark>`.

## Styling

SASS 7-1-inspired: `abstracts/` holds design tokens as **CSS custom properties**
(runtime-themeable) plus mixins; `base/`, `layout/`, `components/` follow.
Dark mode = `[data-theme="dark"]` overriding the token set; `color-scheme` keeps
native controls consistent. Compiled with dart-sass, compressed, single file.

## Performance decisions

- Content ships as 20 small ES modules loaded on demand — the initial payload is
  the shell + engine + one section.
- The syntax highlighter, icons, and fonts are all local/inline — zero third-party
  requests, so no preconnect/CDN variance.
- Scroll work (progress bar, back-to-top) is rAF-throttled; scroll spy and reveal
  animations use IntersectionObserver.
- `scroll-behavior: smooth` and all animations are disabled under
  `prefers-reduced-motion`.

## Accessibility decisions

- Skip link → `main` with `tabindex="-1"`.
- Accordions are native `<details>/<summary>`; search is native `<dialog>`.
- Sidebar current section marked with `aria-current="page"`; TOC labeled nav.
- Focus rings via `:focus-visible` mixin everywhere; contrast tokens checked for
  AA in both themes; reading progress bar exposed as `role="progressbar"`.
