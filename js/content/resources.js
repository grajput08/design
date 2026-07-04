export default {
  id: "resources",
  title: "Resources",
  description:
    "The books, channels, repos, blogs, docs, and practice platforms actually worth a senior developer's time.",
  blocks: [
    { type: "h2", text: "How to choose" },
    { type: "p", text: "At 6 YOE the constraint is time, not material. Pick **one** resource per category and finish it; collection is procrastination. Everything below is chosen for depth-per-hour and senior relevance." },

    { type: "h2", text: "Books" },
    { type: "cards", cols: 2, items: [
      { icon: "📕", title: "You Don't Know JS Yet — Kyle Simpson", desc: "The deepest treatment of scope, closures, this, and prototypes in print. Free on GitHub. Books 1–2 cover 80% of JS interview depth." },
      { icon: "📗", title: "Eloquent JavaScript — Marijn Haverbeke", desc: "Free online. Elegant fundamentals refresher with exercises; chapters on async and the DOM age remarkably well." },
      { icon: "📘", title: "JavaScript: The Definitive Guide — David Flanagan", desc: "The reference. Not for cover-to-cover reading — for authoritative answers when two blog posts disagree." },
      { icon: "📙", title: "Refactoring UI — Wathan & Schoger", desc: "The fastest design-judgment upgrade an engineer can buy. Directly improves your machine-coding round polish." },
      { icon: "📔", title: "Designing Data-Intensive Applications — Kleppmann", desc: "Backend-leaning, but the chapters on caching, replication, and consistency give frontend seniors real system-design vocabulary." },
      { icon: "📓", title: "Inclusive Components — Heydon Pickering", desc: "Accessible widget patterns (tabs, menus, dialogs) built up from first principles — the a11y section's spiritual companion." },
    ]},

    { type: "h2", text: "YouTube Channels" },
    { type: "cards", cols: 2, items: [
      { icon: "🎬", title: "Philip Roberts — 'What the heck is the event loop?'", desc: "The single most recommended JS talk ever (JSConf EU). If you watch one thing before an interview, watch this." },
      { icon: "🎬", title: "Jake Archibald — 'In The Loop'", desc: "The event loop sequel: tasks, microtasks, rAF timing with brilliant visuals. Pairs with the JS section here." },
      { icon: "🎬", title: "Theo (t3.gg) / Jack Herrington", desc: "Current React/Next ecosystem thinking, server components debates, real architecture takes — good for staying conversational about 2025-26 topics." },
      { icon: "🎬", title: "Kevin Powell", desc: "THE CSS channel — modern layout, container queries, has(), explained with craft. Fixes the 'I just tweak until it works' gap." },
      { icon: "🎬", title: "Lydia Hallie — JavaScript Visualized", desc: "Animated internals: event loop, hoisting, closures, prototypes. The visual versions of this guide's JS section." },
      { icon: "🎬", title: "Chrome for Developers", desc: "Web Vitals deep dives, DevTools features, performance case studies from the source." },
    ]},

    { type: "h2", text: "GitHub Repositories" },
    { type: "cards", cols: 2, items: [
      { icon: "⭐", title: "getify/You-Dont-Know-JS", desc: "The full book series, free. Star of the books list, lives on GitHub." },
      { icon: "⭐", title: "sudheerj/javascript-interview-questions", desc: "1000+ JS Q&As. Use as a checklist of gaps, not a script — answers here are shallower than an interviewer will want." },
      { icon: "⭐", title: "sudheerj/reactjs-interview-questions", desc: "The React equivalent — same caveat, same usefulness as a coverage audit." },
      { icon: "⭐", title: "greatfrontend/awesome-front-end-system-design", desc: "Curated frontend system design resources — the interview format this guide's System Design section targets." },
      { icon: "⭐", title: "lydiahallie/javascript-questions", desc: "Output-based JS quiz questions with explanations — perfect retrieval practice for the format used in technical screens." },
      { icon: "⭐", title: "ryanmcdermott/clean-code-javascript", desc: "Clean Code principles translated to JS — useful vocabulary for code-review discussions in interviews." },
    ]},

    { type: "h2", text: "Blogs & Newsletters" },
    { type: "cards", cols: 2, items: [
      { icon: "✍️", title: "Josh Comeau (joshwcomeau.com)", desc: "Interactive deep dives on CSS and React — 'The Rules of Margin Collapse' and the flexbox/positioning guides are canonical." },
      { icon: "✍️", title: "Overreacted — Dan Abramov", desc: "React mental models from a core author: 'A Complete Guide to useEffect' rewired how a generation writes effects." },
      { icon: "✍️", title: "Kent C. Dodds (kentcdodds.com)", desc: "Testing Trophy, 'Stop mocking fetch', React patterns — the testing section's primary sources." },
      { icon: "✍️", title: "web.dev + Chrome Developers blog", desc: "Core Web Vitals guidance straight from the metric owners; every performance claim here can be verified there." },
      { icon: "✍️", title: "Smashing Magazine / CSS-Tricks", desc: "Long-form CSS, a11y, and UX engineering; the CSS-Tricks flexbox & grid guides remain the best single-page references." },
      { icon: "✍️", title: "Bytes / Frontend Focus (newsletters)", desc: "Low-effort ecosystem awareness — enough to answer 'what's new in frontend?' credibly." },
    ]},

    { type: "h2", text: "Official Documentation" },
    { type: "cards", cols: 2, items: [
      { icon: "📖", title: "MDN Web Docs", desc: "The ground truth for HTML/CSS/JS/Web APIs. Interview prep move: read the full page for APIs you 'know' — the details sections are where senior questions come from." },
      { icon: "📖", title: "react.dev", desc: "The rewritten docs are genuinely excellent — 'Escape Hatches' and 'You Might Not Need an Effect' are required reading for the React round." },
      { icon: "📖", title: "nextjs.org/docs", desc: "The caching and rendering chapters map one-to-one onto this guide's Next.js section — read them once fully." },
      { icon: "📖", title: "WAI ARIA Authoring Practices (APG)", desc: "The keyboard/ARIA contract for every widget pattern — what 'make it accessible' concretely means." },
      { icon: "📖", title: "TypeScript Handbook", desc: "Even in JS-focused loops, typed thinking shows; the narrowing and generics chapters pay off fastest." },
    ]},

    { type: "h2", text: "Practice Platforms" },
    { type: "cards", cols: 2, items: [
      { icon: "🏋️", title: "GreatFrontEnd", desc: "Purpose-built frontend interview prep: UI coding, JS utilities, system design — the closest match to real frontend loops." },
      { icon: "🏋️", title: "BigFrontEnd (bfe.dev)", desc: "Implement-from-scratch JS problems (debounce, promise utilities, VDOM) — exactly this guide's coding sections as interactive practice." },
      { icon: "🏋️", title: "LeetCode (targeted)", desc: "Top-interview-150 easies/mediums for algorithm hygiene; frontend loops rarely go beyond arrays, strings, maps, and BFS." },
      { icon: "🏋️", title: "Frontend Mentor", desc: "Realistic UI builds from designs — machine-coding stamina and CSS fluency." },
      { icon: "🏋️", title: "Pramp / interviewing.io", desc: "Free/paid mock interviews with real humans — the single highest-ROI prep activity for interview nerves." },
      { icon: "🏋️", title: "CSSBattle / Flexbox Froggy / Grid Garden", desc: "Gamified CSS reps for layout intuition — surprisingly effective warm-ups." },
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "A complete senior prep stack: one JS depth source (YDKJS), one visual event-loop talk (Roberts/Archibald), react.dev's escape hatches, MDN as ground truth, GreatFrontEnd or BigFrontEnd for reps, and two mock interviews. Everything else is optional enrichment — finish this guide's sections, drill the cheat sheets, and go interview." },
  ],
};
