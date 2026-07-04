# Frontend Developer Interview Guide (6 Years Experience)

A complete interview-preparation website for senior frontend developers — 20 deep-dive
sections, 500+ interview questions, 100+ scenarios, and 60+ code examples, presented as
a premium SaaS-style documentation site.

Built with **HTML5 + SASS + vanilla JavaScript**. No frameworks, no build step beyond
Sass compilation, no external requests at runtime (system fonts, inline SVG icons).

## Features

- 📚 20 sections: Roadmap, HTML, CSS, SASS, JavaScript, React, Next.js, Accessibility,
  Performance, Testing, Backend, Auth, System Design, Machine Coding, Scenarios,
  Most-Asked Questions, Coding Questions, Cheat Sheets, Revision Plans, Resources
- 🔍 Command-palette search across all content (`Ctrl/⌘ K` or `/`)
- 🌗 Dark/light theme (persisted, respects `prefers-color-scheme`, no flash)
- 📑 Sticky sidebar + sticky table of contents with IntersectionObserver scroll spy
- 📊 Reading progress bar, per-section reading time and question counts
- 🪗 Native `<details>` accordions for every Q&A (accessible for free)
- 📋 Copy-to-clipboard buttons and a dependency-free syntax highlighter (JS/CSS/HTML)
- 📱 Fully responsive (mobile drawer navigation), glassmorphism header
- ♿ WCAG AA: skip link, focus-visible rings, landmarks, ARIA states, reduced-motion support
- ⚡ Performance: content modules lazy-loaded via dynamic `import()` per section,
  search index built at idle time, compressed single CSS file, zero third-party requests

## Project structure

```
design/
├── index.html              # App shell (semantic landmarks, SEO/OG meta, JSON-LD)
├── styles.css              # Compiled output — do not edit by hand
├── script.js               # App: router, renderer, search, theme, TOC, highlighter
├── vercel.json             # Deploy config: security + caching headers
├── assets/
│   └── favicon.svg
├── js/
│   ├── sections.js         # Section registry (order, groups, descriptions)
│   └── content/            # One lazy-loaded module per section (20 files)
│       ├── roadmap.js … resources.js
├── sass/                   # 7-1-inspired architecture
│   ├── main.scss           # Entry — @use only
│   ├── abstracts/          # Design tokens (CSS custom props), mixins  (no CSS output)
│   ├── base/               # Reset, typography, utilities
│   ├── layout/             # Header, sidebar, main, TOC
│   └── components/         # Hero, cards, accordion, code, search, misc
└── docs/
    └── ARCHITECTURE.md     # How the pieces fit together
```

## Development

```bash
# Compile SASS (watch mode while editing)
npx sass sass/main.scss styles.css --style=compressed --watch

# Serve locally (any static server works)
python3 -m http.server 8000
# → http://localhost:8000
```

There is no bundler: `script.js` is an ES module that dynamically imports content
modules from `js/content/` on demand, so the site must be served over HTTP (not `file://`).

## Adding a section

1. Create `js/content/<id>.js` exporting `{ id, title, description, blocks }`.
2. Register it in `js/sections.js` (order in the array = sidebar and pager order).
3. Done — routing, TOC, search, reading time, and question counts pick it up automatically.

Content is declarative blocks (`h2`, `p`, `list`, `table`, `code`, `qa`, `callout`,
`cards`, `steps`) rendered by `script.js`; inline text supports `` `code` ``,
`**bold**`, and `*italic*`.

## Deployment (Vercel)

The site is pure static files — no build needed on Vercel:

```bash
npm i -g vercel
vercel --prod        # from the repo root
```

Or connect the GitHub repo in the Vercel dashboard (Framework preset: **Other**,
no build command, output directory: root). `vercel.json` supplies security headers
and cache policy.
