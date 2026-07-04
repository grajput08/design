export default {
  id: "machine-coding",
  title: "Machine Coding",
  description:
    "Implementation approaches for the 11 most common machine-coding prompts — state shape, edge cases, and the details that score senior points.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Machine coding rounds give you 90–120 minutes to build a working widget. The evaluation rubric (from the [Roadmap](#/roadmap)): working core > clean structure > edge cases > a11y > polish. This section gives you the **approach** for each classic — state shape, component breakdown, edge cases, and the senior details — so in the round you're recalling, not inventing." },
    { type: "callout", kind: "tip", title: "Universal template", body: "For ANY prompt: (1) clarify + scope must/should/could; (2) define the state shape FIRST and say it aloud; (3) build static UI → wire state → add interactions → edge cases; (4) narrate trade-offs while typing. State-first beats UI-first because the state shape is 80% of the design." },

    { type: "h2", text: "Debounced Search / Autocomplete" },
    { type: "list", items: [
      "**State**: `query`, `results`, `status` (idle/loading/success/error), `activeIndex` (keyboard highlight), `isOpen`.",
      "**Flow**: input → debounce 300ms → min 2 chars → abort previous request → fetch → render. Cache results per query (Map, LRU-capped) for instant back-typing.",
      "**Edge cases that score**: race conditions (AbortController — the big one), empty results state, error + retry, clearing input closes the list, click-outside closes, loss of focus, very fast typing then delete-all.",
      "**Keyboard + ARIA**: combobox pattern — ArrowUp/Down move activeIndex, Enter selects, Esc closes; aria-expanded, aria-activedescendant, role=listbox/option (full markup in [Accessibility](#/accessibility)).",
      "**Senior detail to mention**: debounce reduces request *count*, abort fixes *ordering* — you need both.",
    ]},

    { type: "h2", text: "Pagination Component" },
    { type: "list", items: [
      "**State**: `page`, `pageSize`, `totalItems` (from server); derived: `totalPages`. Keep page in the **URL** (shareable, refresh-proof) — saying this is a senior marker.",
      "**Page-number windowing**: show first, last, current ±1, with ellipsis: `1 … 4 [5] 6 … 20`. Write the helper that returns that array — it's the actual algorithm being tested.",
      "**Edge cases**: page out of range after data changes (clamp), disabled prev/next at bounds, pageSize change resets to page 1, loading state that doesn't collapse layout (fixed table height / keepPreviousData).",
      "**A11y**: nav element labeled 'Pagination', aria-current=page on the active button, real buttons.",
    ]},
    { type: "code", lang: "js", title: "The windowing algorithm", code:
`function pageWindow(current, total, delta = 1) {
  const pages = [];
  const from = Math.max(2, current - delta);
  const to = Math.min(total - 1, current + delta);

  pages.push(1);
  if (from > 2) pages.push("…");
  for (let p = from; p <= to; p++) pages.push(p);
  if (to < total - 1) pages.push("…");
  if (total > 1) pages.push(total);
  return pages;
}` },

    { type: "h2", text: "Infinite Scroll" },
    { type: "list", items: [
      "**Core**: IntersectionObserver on a sentinel element after the list — never scroll-event math. Observer fires → if `!loading && hasMore` → fetch next cursor → append.",
      "**State**: `items`, `cursor`, `loading`, `hasMore`, `error`. Guard double-fetch with a ref/flag (the observer can fire again during a slow request).",
      "**Edge cases**: error with retry button at the bottom (don't kill the whole list), end-of-list message, first page loading skeleton, fast scrollers outrunning fetches, filters changing → reset list + cursor + scroll.",
      "**Follow-ups to expect**: 'what if 10k items load?' → virtualization (windowing — implementation in the [React](#/react) section); 'how do you restore scroll on back?' → cache items + scroll offset.",
    ]},

    { type: "h2", text: "Todo App (the state-management classic)" },
    { type: "list", items: [
      "It looks trivial — they're grading **state modeling and immutability**. State: `todos: [{id, text, done, createdAt}]`, `filter: all|active|done`. Derive filtered lists — never store them.",
      "**Operations**: add (trim, ignore empty, generated id), toggle, delete, edit-in-place (double-click → input, Enter commits, Esc cancels — the fiddly part), clear completed, toggle-all.",
      "**Persistence**: localStorage sync (load lazily, save on change) — cheap wow factor.",
      "**A11y**: form for adding, labeled checkboxes, focus management on delete (focus next item), live region announcing '3 items left'.",
      "**If in React**: useReducer shows better modeling than five useStates; every mutation immutably (map/filter/spread).",
    ]},

    { type: "h2", text: "Kanban Board" },
    { type: "list", items: [
      "**State (normalization is the test)**: `columns: {id: {id, title, cardIds: []}}`, `cards: {id: {id, text}}`, `columnOrder: []`. Card position lives ONLY in cardIds arrays — one source of truth for ordering.",
      "**Drag & drop, vanilla**: dragstart (store cardId + source column in dataTransfer/state) → dragover on columns (preventDefault to allow drop, show placeholder) → drop (remove from source cardIds, insert at index in target). Insertion index: compare pointer Y against card midpoints.",
      "**Edge cases**: drop on itself (no-op), empty columns still droppable (min-height), drag between reorder-within-column vs move-across, cancel via Esc/drag-end without drop.",
      "**A11y follow-up (have an answer)**: keyboard alternative — select card, arrow keys move it, announced via live region. HTML5 DnD is keyboard-inaccessible by itself; naming this limitation scores.",
      "Add/edit/delete cards and columns if time; persistence to localStorage.",
    ]},

    { type: "h2", text: "Shopping Cart" },
    { type: "list", items: [
      "**State**: `cart: {productId: quantity}` (map — dedupe by design) + product catalog by id. Derive everything: line totals, subtotal, discounts, tax, grand total. Storing derived totals is the classic mistake they watch for.",
      "**Operations**: add (increment if exists), quantity stepper (min 1, max stock, remove-at-zero confirmation), remove, clear. Coupon: `{type: 'pct'|'flat', value}` applied in one pure `computeTotals(cart, catalog, coupon)` — unit-testable, and say so.",
      "**Money handling**: integer cents, never floats (0.1+0.2 from the [JS](#/javascript) section); format with Intl.NumberFormat.",
      "**Edge cases**: item removed from catalog/stock while in cart, quantity typed manually (validate), persistence across refresh, empty-cart state.",
      "**React version**: cart context + reducer; optimistic sync to server with rollback if asked to integrate an API.",
    ]},

    { type: "h2", text: "Data Table (sort / filter / paginate)" },
    { type: "list", items: [
      "**The architecture point**: one pipeline — `rows → filter → sort → paginate → render` — recomputed from raw data + params. Never mutate the source array; never store intermediate results as state.",
      "**State**: `sortKey`, `sortDir` (cycle asc→desc→none), `filters` (per column or global search), `page`, `pageSize`. Column definitions as config: `{key, label, sortable, render?}` — a config-driven table is the senior structure.",
      "**Sorting**: comparator per type (string localeCompare, number, date); stable sort; nulls last.",
      "**Edge cases**: filter reduces below current page (clamp), empty state vs no-match state, sorting indicator a11y (aria-sort on th).",
      "**Follow-ups**: row selection with select-all (indeterminate checkbox), virtualization at 10k rows, column resize, server-side mode (state → query params).",
    ]},

    { type: "h2", text: "Form Builder (config-driven form)" },
    { type: "list", items: [
      "**The prompt**: render a form from a JSON schema — `[{type: 'text'|'select'|'checkbox'|…, name, label, required, options?, validations?, showIf?}]` — and collect/validate values.",
      "**Architecture**: field-registry map `{type → Component}` + a generic `<FieldRenderer>` — adding a field type = one registry entry (the extensibility they're testing).",
      "**State**: `values: {name: value}`, `errors: {name: msg}`, `touched: {name: bool}`. Validate on blur + on submit; validation rules interpreted from config (required, pattern, min/max, custom fn).",
      "**Conditional fields**: `showIf: {field, equals}` — evaluate against values; clear hidden fields' values (or keep — state your choice).",
      "**A11y**: label htmlFor, aria-describedby to errors, role=alert on error messages, fieldset for groups.",
    ]},

    { type: "h2", text: "Dashboard Widget Grid" },
    { type: "list", items: [
      "**Scope carefully** — usually: a grid of widgets (chart/stat/list) with add/remove/reorder and independent data loading. Config-driven: `widgets: [{id, type, title, settings}]` + a type→component registry (same pattern as form builder — reuse your explanation).",
      "Each widget: own loading skeleton, own error + retry, own refresh. Simulate fetches with delayed promises if no API given.",
      "**Reorder**: drag handles (kanban logic, single list) or simpler up/down buttons if time is short — cutting scope aloud is fine.",
      "Persistence of layout to localStorage; responsive grid via CSS grid auto-fill.",
    ]},

    { type: "h2", text: "Other regulars — 30-second approaches" },
    { type: "qa", items: [
      { q: "Star rating", a: "N radio inputs (accessible for free) styled as stars, or buttons with aria-pressed. Hover preview via mouseenter index vs committed value — two pieces of state. Half-stars: value in 0.5 steps, CSS clip on the star. Keyboard: arrows via radio semantics." },
      { q: "Modal dialog", a: "Native dialog + showModal gives focus trap, Esc, ::backdrop, top layer. Hand-rolled: portal to body, trap Tab at edges, Esc closes, restore focus to trigger, aria-modal + labelledby, scroll-lock body. Always say the native option first." },
      { q: "Tabs", a: "Compound component (full code in [React](#/react)): tablist/tab/tabpanel roles, roving tabindex, arrow-key navigation, aria-selected. Lazy-mount panels as the follow-up." },
      { q: "Accordion", a: "details/summary (with name for exclusivity) or button + region with aria-expanded/aria-controls. Animate height via grid-template-rows: 0fr→1fr trick or max-height." },
      { q: "Toast notifications", a: "Singleton container (portal, aria-live=polite region), queue with auto-dismiss timers (pause on hover — clearTimeout/restart), max visible with overflow queue, imperative api toast.success() via a small event emitter/store." },
      { q: "Carousel", a: "Track as flex row, translateX by index; prev/next + dots (aria-current); touch via pointer events with threshold; keyboard arrows; pause autoplay on hover/focus/reduced-motion; announce slide X of N politely." },
      { q: "Poll widget", a: "Options with vote → optimistic percentage bars (animate width), one-vote state persisted, results view vs vote view, totals derived not stored." },
      { q: "Countdown timer / stopwatch", a: "Never trust setInterval for elapsed time — store target/start timestamp, render diff each tick (interval merely schedules renders). Handles tab throttling correctly; cleanup on unmount; format with padStart." },
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "Complete vanilla-JS autocomplete skeleton — the single most-asked machine coding prompt, in the shape you'd actually write it:" },
    { type: "code", lang: "js", code:
`function autocomplete(input, listEl, fetchFn) {
  let items = [], active = -1, controller = null;
  const cache = new Map();

  const search = debounce(async (q) => {
    if (cache.has(q)) return render(cache.get(q));
    controller?.abort();
    controller = new AbortController();
    try {
      const data = await fetchFn(q, controller.signal);
      cache.set(q, data);
      render(data);
    } catch (e) {
      if (e.name !== "AbortError") renderError();
    }
  }, 300);

  function render(data) {
    items = data; active = -1;
    listEl.innerHTML = "";
    input.setAttribute("aria-expanded", String(data.length > 0));
    data.forEach((item, i) => {
      const li = document.createElement("li");
      li.role = "option";
      li.id = "opt-" + i;
      li.textContent = item.label;
      li.addEventListener("mousedown", () => select(i));  // before blur!
      listEl.appendChild(li);
    });
  }

  function highlight(i) {
    active = (i + items.length) % items.length;      // wrap around
    [...listEl.children].forEach((li, j) =>
      li.classList.toggle("active", j === active));
    input.setAttribute("aria-activedescendant", "opt-" + active);
    listEl.children[active]?.scrollIntoView({ block: "nearest" });
  }

  function select(i) {
    input.value = items[i].label;
    render([]);
    input.dispatchEvent(new CustomEvent("select", { detail: items[i] }));
  }

  input.addEventListener("input", () => {
    const q = input.value.trim();
    q.length >= 2 ? search(q) : render([]);
  });

  input.addEventListener("keydown", (e) => {
    if (!items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); highlight(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); highlight(active - 1); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); select(active); }
    else if (e.key === "Escape") render([]);
  });

  document.addEventListener("click", (e) => {   // click outside closes
    if (!listEl.contains(e.target) && e.target !== input) render([]);
  });
}` },

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Coding before scoping — 40 minutes on a perfect UI, no working logic.",
      "Storing derived data (filtered lists, totals, totalPages) as state.",
      "Skipping loading/error/empty states — three cheap points per widget.",
      "Divs with click handlers under time pressure (buttons cost nothing).",
      "No cleanup: observers, timers, aborts — say it even if you skip it.",
      "Silent coding — narration is half the grade.",
      "Ignoring the race condition in anything that fetches on input.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "State shape first, on paper/aloud; derive everything derivable.",
      "Config/registry-driven structure for anything list-like (fields, widgets, columns).",
      "One concern per function: state transitions, rendering, event wiring separated.",
      "Edge-case checklist per widget: empty, loading, error, extremes (0, 1, 10k), rapid input, keyboard.",
      "Timebox: 10 plan / 60 must-haves / 20 edges+a11y / 10 refactor+walkthrough.",
      "Practice each classic once for real — recall beats invention under pressure.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Eleven prompts, one meta-pattern: model minimal state, derive the rest, isolate concerns, and defend the edges (races, empties, errors, keyboard). Autocomplete tests async discipline, kanban tests normalization, cart tests derivation and money math, data table tests pipelines, form builder tests config-driven extensibility. Prepare the state shapes in advance and the round becomes assembly." },
  ],
};
