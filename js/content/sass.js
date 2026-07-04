export default {
  id: "sass",
  title: "SASS",
  description:
    "Variables, mixins, functions, the module system (@use/@forward), loops, maps, and the 7-1 architecture used in real projects.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "SASS interviews check two things: do you know the **module system** (because @import is dead and many resumes still say otherwise), and can you **architect** styles for a team. The syntax is easy; the questions that differentiate are @use vs @forward, mixin vs function vs placeholder, and when NOT to nest." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Variables" },
    { type: "code", lang: "scss", code:
`$accent: #6366f1;
$spacing-unit: 8px;
$font-stack: "Inter", system-ui, sans-serif;

.btn {
  background: $accent;
  padding: $spacing-unit * 2;   // real math, compile-time
}

// !default = overridable config (how libraries expose settings)
$border-radius: 8px !default;` },
    { type: "p", text: "Remember from the CSS section: SASS variables are **compile-time** — they can't power runtime theming. The professional pattern is SASS variables feeding CSS custom properties: structure at build time, theming at runtime." },
    { type: "h3", text: "Nesting" },
    { type: "code", lang: "scss", code:
`.card {
  padding: 1rem;

  &:hover { box-shadow: 0 4px 12px rgba(0,0,0,.1); }   // & = parent
  &--featured { border-color: gold; }                   // BEM modifier
  &__title { font-weight: 600; }                        // BEM element

  .icon { color: gray; }        // descendant — use sparingly
  @media (min-width: 768px) { padding: 2rem; }  // nested media query
}` },
    { type: "callout", kind: "warn", title: "The nesting rule interviewers want to hear", body: "Max 2–3 levels. Deep nesting compiles to long descendant selectors that (1) inflate specificity, (2) couple CSS to DOM structure, and (3) bloat output. Nest pseudo-classes, media queries, and BEM &-suffixes — not element hierarchies." },
    { type: "h3", text: "Partials and the module system" },
    { type: "code", lang: "scss", code:
`// _buttons.scss — leading underscore = partial, no standalone CSS file

// @use: loads a module ONCE, with a namespace
@use "abstracts/mixins";
@use "abstracts/variables" as v;       // custom namespace
@use "config" with ($accent: hotpink); // override !default config

.btn { background: v.$accent; @include mixins.focus-ring; }

// @forward: re-exports members (for barrel/index files)
// abstracts/_index.scss:
@forward "variables";
@forward "mixins";
// consumers just: @use "abstracts";` },
    { type: "table", headers: ["", "@import (deprecated)", "@use / @forward"], rows: [
      ["Loading", "Copies file every time it's imported → duplicate CSS", "Loads each module exactly once"],
      ["Scope", "Everything global — name collisions", "Namespaced per module"],
      ["Privacy", "None", "-_prefixed members are private"],
      ["Config", "Mutate globals before import (fragile)", "Explicit `with ()` configuration"],
      ["Status", "Removed in Dart Sass 3.0", "The standard since 2019"],
    ]},

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Mixins vs functions vs placeholders" },
    { type: "code", lang: "scss", code:
`// MIXIN: outputs declarations. Accepts args, defaults, @content blocks.
@mixin flex-center($direction: row) {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: $direction;
}
@mixin respond($bp) {
  @media (min-width: $bp) { @content; }   // @content = passed block
}
.hero {
  @include flex-center(column);
  @include respond(768px) { flex-direction: row; }
}

// FUNCTION: returns a VALUE, used inside declarations
@function rem($px, $base: 16px) {
  @return math.div($px, $base) * 1rem;
}
h1 { font-size: rem(32px); }   // → 2rem

// PLACEHOLDER: extend-only ruleset — merges SELECTORS, zero output if unused
%visually-hidden {
  position: absolute;
  width: 1px; height: 1px;
  clip-path: inset(50%);
  overflow: hidden;
}
.sr-only { @extend %visually-hidden; }` },
    { type: "list", items: [
      "**Mixin** → reusable *declarations* (may duplicate output per include; gzip mostly neutralizes this).",
      "**Function** → computes a *value* (unit conversion, color math, map lookups).",
      "**@extend/%placeholder** → merges selectors into one rule — less output, but creates surprising selector unions and breaks across media queries. Modern guidance: prefer mixins; @extend only with placeholders, never real classes.",
    ]},
    { type: "h3", text: "Maps and loops" },
    { type: "code", lang: "scss", code:
`@use "sass:map";

$breakpoints: (sm: 640px, md: 768px, lg: 1024px, xl: 1280px);
$colors: (primary: #6366f1, success: #059669, danger: #dc2626);

// @each over a map → generate utilities
@each $name, $color in $colors {
  .text-#{$name} { color: $color; }        // #{} = interpolation
  .bg-#{$name}   { background: $color; }
}

// @for → spacing scale
@for $i from 1 through 8 {
  .mt-#{$i} { margin-top: #{$i * 4}px; }
}

// map-driven mixin
@mixin respond($key) {
  $bp: map.get($breakpoints, $key);
  @if $bp == null { @error "Unknown breakpoint: #{$key}"; }
  @media (min-width: $bp) { @content; }
}

// @while exists but is rarely needed; @if/@else for logic` },
    { type: "p", text: "This is how design systems generate their utility classes and theme scales — one source-of-truth map, looped into CSS. Mentioning `@error`/`@warn` for guarding bad arguments is a nice touch: it makes your mixin library fail at build time instead of silently." },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "The 7-1 architecture pattern" },
    { type: "code", lang: "scss", title: "Classic 7-1 folder layout", code:
`sass/
├── abstracts/   // no CSS output: variables, functions, mixins
│   ├── _variables.scss
│   ├── _mixins.scss
│   └── _index.scss        // @forward everything
├── base/        // reset, typography, base element styles
├── components/  // one file per component: _button, _card, _modal
├── layout/      // header, sidebar, grid, footer
├── pages/       // page-specific styles
├── themes/      // theme overrides
├── vendors/     // third-party CSS
└── main.scss    // only @use statements — no rules` },
    { type: "p", text: "Seven folders + one entry file. The rules that matter: **abstracts emit no CSS** (safe to @use everywhere), each folder gets an `_index.scss` that @forwards its members, and `main.scss` contains nothing but @use lines. Small projects legitimately use a trimmed 4-1 version (abstracts, base, layout, components) — this site does exactly that, and saying so in an interview shows you adapt patterns rather than cargo-cult them." },
    { type: "h3", text: "Built-in modules and modern niceties" },
    { type: "list", items: [
      "`sass:math` — `math.div()` (slash division is deprecated!), percentages, clamp helpers.",
      "`sass:color` — `color.adjust()`, `color.mix()`, `color.scale()` for hover states and palettes (compile-time; use CSS `color-mix()` for runtime).",
      "`sass:map`, `sass:list`, `sass:string`, `sass:meta` — the data-structure toolbox for design-token systems.",
      "Know that **native CSS now nests and has variables** — the honest senior take: SASS's remaining killer features are mixins, functions, loops/maps, and file organization with @use. If asked 'do we still need SASS?', that's the answer, both sides.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A responsive mixin + token pipeline exactly as you'd ship it — SASS structure emitting CSS custom properties for runtime theming:" },
    { type: "code", lang: "scss", code:
`// abstracts/_tokens.scss
$themes: (
  light: (bg: #ffffff, text: #18181b, accent: #6366f1),
  dark:  (bg: #0a0a0c, text: #f4f4f5, accent: #818cf8),
);

// Emit custom properties per theme
:root {
  @each $key, $val in map.get($themes, light) {
    --#{$key}: #{$val};
  }
}
[data-theme="dark"] {
  @each $key, $val in map.get($themes, dark) {
    --#{$key}: #{$val};
  }
}

// components/_card.scss — components consume only runtime tokens
.card {
  background: var(--bg);
  color: var(--text);

  @include respond(md) { padding: 2rem; }
}` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "SCSS vs SASS syntax?", a: "Two syntaxes for the same preprocessor. SCSS (.scss) is a CSS superset — braces and semicolons, every valid CSS file is valid SCSS — which is why it won. The indented syntax (.sass) drops braces/semicolons for indentation, Python-style. Everything compiles identically; virtually all modern codebases use SCSS." },
      { q: "Why was @import deprecated and what replaced it?", a: "Four structural problems: everything global (collisions across large codebases), files re-imported multiple times (duplicate output CSS), no privacy, and configuration only via mutating globals. @use fixes all four — load-once, namespaced, underscore-private members, explicit `with ()` config — and @forward provides re-export for building public APIs (index files). Dart Sass removes @import entirely in 3.0." },
      { q: "Mixin vs @extend — trade-offs?", a: "Mixin copies declarations into each caller: more output (gzip largely absorbs it), fully predictable, works with arguments and @content, safe in media queries. @extend rewrites selectors to share one rule: less output but produces surprising selector unions, can explode selector lists, doesn't work across @media, and creates action-at-a-distance. Modern default: mixins; @extend only with % placeholders when you deliberately want selector grouping." },
      { q: "What is @content?", a: "A slot inside a mixin where the caller's block gets injected — the mechanism behind responsive mixins: `@mixin respond($bp) { @media (min-width: $bp) { @content; } }`. Callers write `@include respond(768px) { … }` and their rules land inside the media query. Also supports passing arguments back to the block via @content(args) with using()." },
      { q: "How would you generate utility classes from a design-token map?", a: [
        { type: "code", lang: "scss", code: `$spacings: (0: 0, 1: 4px, 2: 8px, 3: 16px, 4: 24px);\n\n@each $key, $val in $spacings {\n  .m-#{$key}  { margin: $val; }\n  .p-#{$key}  { padding: $val; }\n  .gap-#{$key} { gap: $val; }\n}` },
        { type: "p", text: "One map as source of truth, @each + interpolation to emit classes. Follow-up worth volunteering: guard with @error for unknown keys, and purge unused output in the build if the generated set is large." },
      ]},
      { q: "What does !default do and who uses it?", a: "Assigns only if the variable is currently undefined/null — the library configuration mechanism. A library declares `$radius: 8px !default;` and consumers override via `@use 'lib' with ($radius: 4px)`. Bootstrap's entire theming system is !default variables." },
      { q: "How do SASS maps differ from CSS custom properties, and when do you use each?", a: "Maps are compile-time data structures for build logic — loops, lookups, generating scales; they vanish in output. Custom properties are runtime values in the cascade — theming, JS interop, per-component overrides. The production pattern combines them: maps define token sets, loops emit them as custom properties, components consume only var()." },
      { q: "Explain the 7-1 pattern and when you'd deviate.", a: "Seven folders — abstracts, base, components, layout, pages, themes, vendors — plus one main.scss that only @uses. Abstracts emit no CSS; each folder exposes an _index.scss via @forward. Deviate freely: small sites collapse to 4-1; component-framework apps (React + CSS Modules) often keep only abstracts + base globally and co-locate the rest with components. The pattern is a shelving system, not a law." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Your compiled CSS doubled in size after the team adopted a shared mixin library. Diagnose.", a: "Likely culprits: heavyweight mixins (10+ declarations) included in dozens of selectors — consider a shared class or placeholder for the static parts, mixin only for the varying parts; utility loops generating thousands of unused classes — purge or generate on demand; legacy @import causing duplicate module output — migrate to @use; and identical media-query blocks repeated per component — acceptable usually, but group where it hurts. Measure with a CSS analyzer before and after." },
      { q: "Two teams' SASS variables collide ($primary means different colors). Fix without a rewrite?", a: "This is exactly what the module system solves. Move both teams' tokens behind @use namespaces (`@use 'team-a/tokens' as a; a.$primary`), stop any remaining @import globals, and expose a curated shared API through a @forwarded index with explicit show/hide. Longer term: converge on one token source emitting CSS custom properties so the compile-time names stop mattering." },
      { q: "You need dark mode but the codebase uses SASS color variables everywhere. Migration plan?", a: "Mechanical, low-risk path: (1) introduce semantic custom properties (--bg, --text, --accent) defined from the existing SASS values; (2) codemod var usages: `color: $text` → `color: var(--text)` component by component; (3) add the [data-theme=dark] override block; (4) keep SASS variables only as the build-time source feeding the custom-property emission. No component rewrite needed, and the site is theme-able the moment step 3 lands." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Nesting to mirror DOM depth — 5-level selectors, specificity pain, unreadable output.",
      "Still using @import and division with / (both deprecated; use @use and math.div).",
      "@extend on real classes, creating selector unions nobody expected.",
      "Trying to do runtime theming with SASS variables.",
      "Monolithic single .scss file instead of partials — merge conflicts and no code ownership.",
      "Interpolation everywhere it isn't needed (#{} is only for selectors/property names/strings).",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "@use/@forward with _index.scss barrels; main.scss is imports only.",
      "Abstracts emit zero CSS — safe to use anywhere without output cost.",
      "Nest max 2–3 levels: pseudo-classes, BEM suffixes, media queries.",
      "Tokens in maps → emitted as custom properties → consumed via var().",
      "Guard mixins/functions with @error; document args with defaults.",
      "Lint with stylelint (+ scss plugin) in CI.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "SASS at senior level = the module system (@use/@forward, why @import died), the three reuse tools and their trade-offs (mixin / function / placeholder), maps + loops as the token engine, disciplined nesting, and 7-1 (adapted, not worshipped) for structure. Plus the honest framing: native CSS closed the variables/nesting gap, and SASS's enduring value is build-time logic and file architecture." },
  ],
};
