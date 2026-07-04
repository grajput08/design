export default {
  id: "revision",
  title: "Revision Notes",
  description:
    "Structured revision plans for whatever time you have left: one day, three hours, or thirty minutes before the interview.",
  blocks: [
    { type: "h2", text: "How to revise (not re-learn)" },
    { type: "p", text: "Revision at 6 YOE is retrieval practice, not reading: for each topic, try to **say the answer out loud first**, then check. Reading feels productive and retains nothing; retrieval feels harder and is what shows up under pressure. Every plan below alternates recall bursts with targeted checks against this guide." },

    { type: "h2", text: "1-Day Revision Plan" },
    { type: "p", text: "For the day before a full loop. ~8 focused hours with breaks. Skip what your loop won't cover; double what your resume emphasizes." },
    { type: "steps", items: [
      { title: "Hour 1 — JavaScript core (the non-negotiable)", desc: "Closures, event loop ordering, this precedence, prototype chain. Do the output questions in the JavaScript section cold. Write debounce + Promise.all from memory — actually type them." },
      { title: "Hour 2 — Async + patterns", desc: "Promise combinators, async/await parallel vs sequential, AbortController race fix, retry with backoff. Then memoize, curry, EventEmitter from memory." },
      { title: "Hour 3 — React re-render mastery", desc: "The three render triggers, keys, memo semantics + why it fails, context trap, stale closures, effect cleanup discipline, state classification table. Skim the React scenario questions." },
      { title: "Hour 4 — CSS + HTML rapid pass", desc: "Cascade order (all four steps), stacking contexts, flex vs grid + shorthand math, container queries, storage table, defer/async, srcset vs picture, dialog/details. Use the cheat sheets, expand weak rows." },
      { title: "Hour 5 — Machine coding rehearsal", desc: "Build ONE classic end-to-end, timed 45 min: autocomplete or data table. State shape first. Then read the approach notes for the other ten." },
      { title: "Hour 6 — System design dry run", desc: "Pick feed or dashboard; do a full RADIO answer out loud, 25 minutes, whiteboard or paper. Check against the worked example. Review pagination/upload/chat building blocks." },
      { title: "Hour 7 — Auth, backend, performance", desc: "Refresh flow narration, token storage defense, CORS explanation, 401 vs 403, CWV thresholds + one lever each, cache layers. These are short-answer topics — pure retrieval practice." },
      { title: "Hour 8 — Behavioral + logistics", desc: "Rehearse 4 STAR stories with numbers, your 90-second intro, questions to ask them, salary range. Prepare setup (IDE, quiet room). Then STOP — sleep beats one more hour." },
    ]},

    { type: "h2", text: "3-Hour Revision Plan" },
    { type: "p", text: "For the evening before, or a same-day gap. Highest-frequency material only." },
    { type: "steps", items: [
      { title: "Hour 1 — JavaScript + async retrieval", desc: "Out loud: closure (with loop gotcha), event loop trace of a mixed setTimeout/promise snippet, this rules, == traps. Type debounce and Promise.all from memory — 15 minutes, no peeking. Check against the JS section." },
      { title: "Hour 2 — React + one framework pass", desc: "Re-render triggers, keys, memo failure modes, effect cleanup, state classification. Then your loop's framework: Next rendering strategies + cache layers walkthrough. Scan both sections' scenario Q&As." },
      { title: "Hour 3 — Cheat sheets + weak spots + behavioral", desc: "Full cheat-sheet skim, expanding only rows that don't fire instantly (20 min per weak area, max two). Finish with your intro + two STAR stories aloud." },
    ]},

    { type: "h2", text: "30-Minute Revision Plan" },
    { type: "p", text: "In the car, in the lobby, between rounds. Confidence assembly, not learning." },
    { type: "steps", items: [
      { title: "Minutes 0–10 — Most Asked skim", desc: "Speed-read the Most Asked Questions section. Don't study — just re-fire the answers. Flag nothing; keep moving." },
      { title: "Minutes 10–20 — The big five, out loud", desc: "Closures. Event loop ordering. React re-render triggers. CORS in two sentences. Refresh token flow. If you can say these five fluently, you'll open every technical thread strongly." },
      { title: "Minutes 20–27 — Your resume's top claim", desc: "The project/tech you'll be asked about first: rehearse the 2-minute walkthrough — problem, your role, hard decision, measurable result, what you'd change." },
      { title: "Minutes 27–30 — Reset", desc: "Water, breathe, posture. Remind yourself: reasoning aloud > right answers; 'I'd verify X' > bluffing; you've done this job for six years." },
    ]},

    { type: "h2", text: "The night-before checklist" },
    { type: "list", items: [
      "**Say-it-cold list**: closures · event loop trace · this precedence · flex vs grid · stacking contexts · re-render triggers · keys · effect cleanup · SSG/ISR/SSR choice · CORS · 401 vs 403 · refresh flow · CWV numbers · debounce from memory · RADIO.",
      "**Stories ready**: intro (90s), ownership story, conflict story, failure story, mentoring story — each with a number in it.",
      "**Logistics**: environment tested (editor, screen share, camera), interviewer names read, questions-to-ask written, salary range decided.",
      "**Anti-checklist**: no new topics tonight, no doom-reading 'top 500 questions' lists, no past 11pm.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Match the plan to the time you actually have, practice retrieval out loud over re-reading, always type the two classics (debounce, Promise.all) from memory, and end every plan with behavioral rehearsal — at 6 YOE the manager round is where offers are actually decided. Then rest: recall quality tracks sleep more than it tracks last-minute volume." },
  ],
};
