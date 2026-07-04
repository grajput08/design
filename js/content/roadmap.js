export default {
  id: "roadmap",
  title: "Frontend Interview Roadmap",
  description:
    "How senior frontend interviews actually work in 2026 — every round, what's evaluated, and how to prepare for each one with 6 years of experience.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "At 6 years of experience, interviews are no longer about whether you can center a div. Companies are checking three things: **depth** (do you actually understand what you've been using?), **judgment** (can you make trade-offs and defend them?), and **ownership** (can you drive a feature end-to-end without hand-holding?). Every round below maps to one of those signals." },
    { type: "callout", kind: "tip", title: "The one mindset shift that matters", body: "Stop answering like a candidate and start answering like a colleague. When asked 'what is debouncing?', a junior defines it. A senior defines it, gives a real place they used it, mentions the edge case that bit them (losing the last keystroke, cleanup on unmount), and names the trade-off vs throttling. That structure — definition → real usage → edge case → trade-off — works for nearly every question in this guide." },

    { type: "h2", text: "The Interview Process at a Glance" },
    { type: "steps", items: [
      { title: "Recruiter / HR Screen (30 min)", desc: "Background, motivation, notice period, salary expectations. Goal: don't get filtered out, don't anchor low." },
      { title: "Technical Round 1 — Core JS/CSS/HTML (60 min)", desc: "Deep fundamentals: closures, event loop, promises, specificity, layout. Often includes output-based questions and small coding problems." },
      { title: "Machine Coding Round (90–120 min)", desc: "Build a working widget or mini-app (autocomplete, kanban, data table) with clean code, in vanilla JS or React." },
      { title: "Technical Round 2 — Framework + Depth (60 min)", desc: "React internals, performance, testing, real project deep-dives. Expect 'why' questions about your own resume." },
      { title: "Frontend System Design (60 min)", desc: "Design a feed, chat app, or dashboard. Component architecture, state, caching, API contracts, performance budgets." },
      { title: "Hiring Manager Round (45–60 min)", desc: "Ownership stories, conflict, mentoring, failures, delivery under pressure. Behavioral with technical follow-ups." },
      { title: "Client / Culture-fit Round (30–45 min)", desc: "Common in services companies. Communication clarity, requirement handling, saying 'no' professionally." },
      { title: "Offer & Salary Negotiation", desc: "Compensation discussion. Leverage comes from competing offers and demonstrated seniority, not from asking nicely." },
    ]},

    { type: "h2", text: "HR Round" },
    { type: "p", text: "The HR screen filters for red flags and collects negotiation data. The recruiter usually cannot evaluate your tech skills — they evaluate clarity, stability, and salary fit." },
    { type: "h3", text: "What they actually ask" },
    { type: "list", items: [
      "**Tell me about yourself** — prepare a tight 90-second version: current role → strongest skills → one flagship project with impact → why you're looking.",
      "**Why are you leaving?** — never badmouth. 'Looking for larger scale / more ownership / modern stack' works. Keep it forward-looking.",
      "**Current and expected CTC** — deflect the expected number early: 'I'd like to understand the role first; I'm sure we can align if there's mutual fit.' If forced, give a range anchored ~30–40% above current.",
      "**Notice period** — be honest. If it's 60–90 days, mention buyout options only if you're willing.",
      "**Employment gaps / short stints** — have a one-line, non-defensive explanation ready.",
    ]},
    { type: "callout", kind: "warn", title: "Common mistake", body: "Revealing your exact expected salary in the first call. Whatever number you say becomes your ceiling. Ranges and deferrals keep the ceiling open until you have leverage (i.e., after they want you)." },

    { type: "h2", text: "Technical Round" },
    { type: "p", text: "For a 6-YOE candidate, the technical round goes deep, not wide. Interviewers pick 3–4 topics and drill until they find your boundary. The most common drill paths:" },
    { type: "table", headers: ["Starting question", "Where the drill usually goes"], rows: [
      ["What is a closure?", "Practical uses → memory leaks → loops with var/let → module pattern → currying"],
      ["Explain the event loop", "Microtasks vs macrotasks → output questions → starvation → rendering timing → Node differences"],
      ["What is specificity?", "Calculating specificity → :where()/:is() → cascade layers → why !important is a smell"],
      ["How does React re-render?", "Reconciliation → keys → memo/useMemo → why context re-renders → Fiber scheduling"],
      ["Promise vs async/await", "Error handling → Promise.all vs allSettled → sequential vs parallel → race conditions"],
    ]},
    { type: "p", text: "Prepare by writing answers out loud, not just reading. The gap between recognizing an answer and producing one is where most seniors fail." },

    { type: "h2", text: "Machine Coding Round" },
    { type: "p", text: "You get 90–120 minutes to build something that works. Evaluation criteria, in rough priority order:" },
    { type: "list", items: [
      "**It works** — a working 70% solution beats a broken 100% attempt. Cut scope aggressively, tell the interviewer what you cut.",
      "**Code organization** — small functions, separated concerns (state / render / events), meaningful names.",
      "**Edge cases** — empty states, loading, errors, rapid clicks, long text. Naming them out loud counts even if you don't handle all.",
      "**No framework magic abuse** — they want to see YOU, not a library. Ask what's allowed before starting.",
      "**Accessibility & semantics** — buttons that are buttons, labels on inputs. Cheap points most candidates leave on the table.",
    ]},
    { type: "callout", kind: "tip", title: "The first 10 minutes", body: "Don't code immediately. Spend 5–10 minutes on: clarify requirements → list features in must/should/could → sketch component/state shape → THEN code the must-haves. Interviewers explicitly score this planning behavior at the senior level." },
    { type: "p", text: "The most common asks are covered with full approaches in the [Machine Coding](#/machine-coding) section: autocomplete, infinite scroll, kanban, data table, shopping cart, form builder." },

    { type: "h2", text: "System Design Round" },
    { type: "p", text: "Frontend system design is NOT backend design with different words. The interviewer wants to see you structure ambiguity. A reliable framework — **RADIO**:" },
    { type: "steps", items: [
      { title: "Requirements", desc: "Functional (what it does) + non-functional (perf targets, devices, offline, i18n, a11y). Ask about scale: users, data volume, update frequency." },
      { title: "Architecture", desc: "Component tree, rendering strategy (CSR/SSR/ISR), routing, code-splitting boundaries, monorepo vs polyrepo if relevant." },
      { title: "Data model", desc: "Client state shape, normalization, what lives in server-cache (React Query) vs client state (Zustand/Redux) vs URL." },
      { title: "Interface (API)", desc: "Endpoints or GraphQL queries, pagination style (cursor vs offset), optimistic updates, error contracts, websockets vs polling." },
      { title: "Optimizations", desc: "Virtualization, caching layers, prefetching, image strategy, bundle budget, Core Web Vitals, race condition handling." },
    ]},
    { type: "p", text: "Full worked designs (search, chat, dashboard, infinite feed, file upload) are in the [System Design](#/system-design) section." },

    { type: "h2", text: "Manager Round" },
    { type: "p", text: "The hiring manager is answering one question: 'If I give this person a messy, important problem, what happens?' Prepare 6–8 stories in **STAR** format (Situation, Task, Action, Result) covering:" },
    { type: "list", items: [
      "A project you **owned end-to-end** — with a measurable result (perf numbers, conversion, adoption).",
      "A **conflict** with a teammate/PM and how you resolved it without escalation drama.",
      "A **failure or production incident** — what broke, what YOU did, what changed afterward. Owning it beats deflecting it.",
      "A time you **mentored** someone or raised the team's bar (code reviews, docs, testing culture).",
      "A **hard technical decision** — the trade-off, the options you rejected, and why.",
      "A time you **pushed back** on a deadline or requirement with data.",
    ]},
    { type: "callout", kind: "info", title: "Numbers make stories senior", body: "'I improved performance' is junior. 'LCP went from 4.1s to 1.8s, bounce rate dropped 12%' is senior. Dig up real numbers from your past projects before interviewing — even approximate ones." },

    { type: "h2", text: "Client Round" },
    { type: "p", text: "Common in consulting/services companies and client-facing product teams. They test whether they can put you in front of a customer. Evaluated on:" },
    { type: "list", items: [
      "**Clarity** — explain a technical topic without jargon. Practice explaining SSR or caching to a non-engineer.",
      "**Requirement handling** — when given a vague ask, do you ask clarifying questions or start promising things?",
      "**Saying no gracefully** — 'That's possible, but it adds X weeks; here's a lighter alternative that gets 80% of the value.'",
      "**Composure** — they may deliberately push back on your answers to see if you get defensive.",
    ]},

    { type: "h2", text: "Salary Negotiation" },
    { type: "p", text: "Negotiation starts working the moment they decide they want you — never before, so don't negotiate in round one and don't be memorable for demands." },
    { type: "steps", items: [
      { title: "Never give the first number if avoidable", desc: "Ask for the band: 'What's the budgeted range for this role?' Many companies will share it, and it becomes your floor." },
      { title: "Anchor high with justification", desc: "If you must give a number, anchor above your target and tie it to value: market data (levels.fyi, peer conversations), competing processes, scope of the role." },
      { title: "Negotiate the package, not just base", desc: "Signing bonus, joining bonus, equity refreshers, variable pay structure, remote flexibility, title. Signing bonuses are the easiest yes." },
      { title: "Use competing offers honestly", desc: "'I have an offer at X; I prefer your team — can you close the gap?' is the single most effective sentence in negotiation." },
      { title: "Get it in writing, then decide", desc: "Verbal numbers aren't offers. Take 2–3 days; urgency pressure ('respond today') is a tactic, not a deadline." },
    ]},
    { type: "callout", kind: "warn", title: "Don't bluff offers", body: "Fabricating a competing offer can unravel with one question about the company's interview process. Real leverage only: parallel interviews are the honest way to create it." },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "Walk me through your most impactful project.", a: "Structure: one-line context → your specific role (not 'we') → 2–3 hard problems and how you solved them → measurable outcome → what you'd do differently. Keep it under 3 minutes and let the interviewer pull details. The 'what you'd do differently' part is what separates senior answers — it shows reflection." },
      { q: "Why should we hire you over someone with 10 years of experience?", a: "Don't compete on years — compete on relevance and trajectory. Point to: your stack matching theirs exactly, recent hands-on depth (some 10-YOE folks have drifted into pure management), demonstrated ownership, and speed of ramp-up with a concrete example of learning something fast." },
      { q: "Where do you see yourself in 3 years?", a: "They're checking retention risk and ambition alignment. Safe honest answer: deep IC growth toward staff/lead, wanting to own larger systems and mentor. Avoid 'I want to move into management' unless the role feeds that path, and avoid 'I don't know'." },
      { q: "What's your biggest weakness?", a: "Give a real, non-fatal weakness plus the mitigation system you built. Example: 'I over-engineer when requirements are vague — I now timebox a spike and force myself to ship a v1 behind a flag.' Never use disguised strengths ('I work too hard') — interviewers roll their eyes." },
      { q: "Why is there a gap in your resume / why so many switches?", a: "One calm sentence, no over-explaining, pivot to what you built or learned. Over-justifying reads as insecurity. 'I took 8 months for family reasons; during that time I kept current by building X' then move on." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "The interviewer asks something you don't know. What do you do?", a: "Say so, then reason out loud: 'I haven't used X, but based on how Y works, I'd expect...' Interviewers at the senior level often ask unknowable questions specifically to watch your reasoning under uncertainty. Bluffing is the only losing move — one follow-up exposes it." },
      { q: "You finish the machine coding task with 30 minutes left. What now?", a: "In priority order: (1) test edge cases manually — empty input, rapid clicks, long strings; (2) add error/loading states; (3) improve accessibility — keyboard nav, aria labels; (4) refactor naming and extract functions; (5) write a README comment on what you'd do with more time. Announce each step — silent polishing earns nothing." },
      { q: "You disagree with the interviewer's 'correct' answer. How do you handle it?", a: "State your reasoning with evidence, once, respectfully: 'My understanding is X because of Y — for example...' If they hold firm, note it gracefully ('interesting, I'll dig into that') and move on. Arguing to win loses the room; folding instantly signals no conviction. The graceful middle is itself a senior signal." },
      { q: "The recruiter demands your expected CTC in the first call and won't move on without it.", a: "Give a researched range, not a point: 'Based on market data for this level and stack, I'm targeting the X–Y range, flexible for the right role.' A range keeps room to negotiate while unblocking the call." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Rehearsing definitions but never practicing **out-loud explanations** — fluency under pressure is a trained skill.",
      "Treating the machine coding round as a speed contest and skipping the 10-minute plan.",
      "Not preparing **questions to ask them** — 'no questions' reads as low interest. Ask about deploy frequency, incident culture, how frontend decisions get made.",
      "Badmouthing a previous employer — instant red flag in every round.",
      "Negotiating before the offer, or accepting on the phone under pressure.",
      "Ignoring behavioral prep because 'I'm strong technically' — at 6 YOE, manager rounds reject more candidates than technical rounds.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Maintain a **brag document** — every project, metric, and incident story in one file. Interview prep becomes assembly, not archaeology.",
      "Do 2–3 **mock interviews** (Pramp, peers) before real ones; burn your nerves on interviews you don't care about first.",
      "Interview at 2–3 companies in parallel — leverage for negotiation and lower stakes per interview.",
      "For every technology on your resume, prepare the answer to 'why did you choose it and what are its downsides?'",
      "After each interview, write down every question you fumbled — it WILL repeat elsewhere.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Six-YOE interviews test depth, judgment, and ownership across ~6 rounds. Fundamentals get drilled deep (JS/CSS internals), machine coding tests working code under time pressure, system design tests structured thinking, and the manager round tests stories with numbers. Prepare out loud, keep a brag doc, run parallel processes, and never negotiate until they want you." },
  ],
};
