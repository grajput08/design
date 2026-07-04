export default {
  id: "react",
  title: "ReactJS",
  description:
    "Hooks, Fiber, re-render mechanics, state management, performance, testing, and architecture — React at the depth a 6-YOE interview demands.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "React questions at the senior level are really one question asked twenty ways: **do you understand when and why components re-render?** Everything — memo, useMemo, context splitting, keys, state placement — flows from that. The second theme is judgment: what state goes where, and what would you NOT use Redux for." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "The mental model" },
    { type: "p", text: "UI = f(state). You never mutate the DOM; you change state, React re-runs your component functions to get the new UI description (elements — plain objects), diffs it against the previous description, and patches the real DOM minimally. JSX is sugar for element-creating calls. Components must be **pure during render** — same props/state → same output, side effects only in handlers and effects." },
    { type: "h3", text: "Re-rendering — the rules" },
    { type: "list", items: [
      "A component re-renders when: its **state changes**, its **parent re-renders** (regardless of whether props changed!), or a **context it consumes** changes.",
      "Props changing is NOT the trigger — parent rendering is. `React.memo` adds the props check to skip when they're shallow-equal.",
      "State updates are **batched** within an event handler (and everywhere in React 18+), and `setState(x)` where Object.is(x, current) bails out.",
      "Re-rendering ≠ DOM update. Render is cheap-ish (running your function + diff); commit only touches DOM nodes that actually changed. Optimize renders when they're measurably expensive, not by superstition.",
    ]},
    { type: "h3", text: "Reconciliation, keys, Fiber" },
    { type: "list", items: [
      "**Diffing heuristics**: different element type at the same position → destroy subtree and rebuild (state lost). Same type → update props, recurse. Lists → matched by **key**.",
      "**Keys** must be stable and unique among siblings. Index-as-key breaks when the list reorders/inserts: React matches old items to wrong new items — state (input values, animations) sticks to positions instead of items. Also useful: changing a key on purpose to force a remount (reset a form).",
      "**Fiber** is the reconciler architecture: each element gets a fiber node (a unit of work in a linked tree), letting React **pause, resume, prioritize, and abandon** render work instead of recursing synchronously. That's what enables concurrent features: interruptible rendering, `startTransition` (mark updates non-urgent), `useDeferredValue`, Suspense. Render phase = interruptible & must be pure; commit phase = synchronous (DOM, layout effects).",
    ]},

    { type: "h2", text: "Hooks" },
    { type: "h3", text: "The core hooks, with their interview edges" },
    { type: "code", lang: "js", code:
`// useState — updater form when next depends on prev:
setCount(c => c + 1);          // safe under batching; setCount(count+1) twice is a bug

// Lazy init — expensive initial value computed once:
const [data] = useState(() => buildIndex(props.rows));

// useEffect — sync with external systems; ALWAYS return cleanup for subs:
useEffect(() => {
  const ctrl = new AbortController();
  load(id, ctrl.signal);
  return () => ctrl.abort();   // runs before next effect AND on unmount
}, [id]);

// useRef — mutable box that survives renders WITHOUT causing them:
const latest = useRef(value);  // DOM nodes, timers, previous values

// useMemo / useCallback — referential stability + skip expensive work:
const rows = useMemo(() => expensiveSort(data), [data]);
const onSave = useCallback(() => save(id), [id]);
// useCallback(fn, deps) === useMemo(() => fn, deps)` },
    { type: "list", items: [
      "**Rules of hooks**: top level only, same order every render — because hook state is stored positionally in a linked list on the fiber. Conditional hooks shift positions → chaos. That's the 'why', which is the senior answer.",
      "**useEffect timing**: after paint. **useLayoutEffect**: after DOM mutation, before paint — for measuring/synchronous visual adjustments only (it blocks painting).",
      "**Stale closures**: an effect/callback captures the render's values; a `[]`-deps interval logging state sees its initial value forever. Fixes: correct deps, updater functions, or a ref holding the latest value.",
      "**useReducer** when next state depends on prev across many actions, or updates need to be testable/centralized. **useContext** reads the nearest provider value and re-renders on change.",
      "React 18/19 additions worth naming: useSyncExternalStore (subscribing to external stores correctly), useTransition/useDeferredValue (de-prioritize heavy updates), useId (SSR-safe ids), use() and Actions/useOptimistic in 19.",
    ]},
    { type: "h3", text: "Custom hooks" },
    { type: "code", lang: "js", code:
`// Custom hooks = extract & share STATEFUL LOGIC (each caller gets own state)
function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; }
    catch { return initial; }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}` },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Controlled vs uncontrolled components & forms" },
    { type: "p", text: "**Controlled**: React state is the single source of truth (`value` + `onChange`) — instant validation, dependent fields, programmatic control; cost: a render per keystroke. **Uncontrolled**: the DOM owns the value; read it on submit via refs/FormData — less code, faster for big simple forms. Libraries: React Hook Form is mostly-uncontrolled with subscriptions (fast); Formik is controlled. Senior answer: controlled where the UI must react to input live, uncontrolled + validation-on-submit elsewhere; never half-controlled (value without onChange)." },
    { type: "h3", text: "Context API — and its performance trap" },
    { type: "code", lang: "js", code:
`const ThemeCtx = createContext(null);

function App() {
  const [theme, setTheme] = useState("dark");
  // ⚠ value={{theme, setTheme}} inline = new object every render
  //   → EVERY consumer re-renders even if nothing changed.
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}` },
    { type: "list", items: [
      "Every consumer of a context re-renders when the provider's value changes identity — memo on the consumer does NOT help (context bypasses it).",
      "Mitigations: memoize the value; **split contexts** (state context + dispatch context — dispatch never changes); keep high-frequency values out of context; or use an external store with selectors.",
      "Context is dependency injection, not a state manager: perfect for theme/auth/locale (low-frequency), wrong for rapidly-changing data consumed widely.",
    ]},
    { type: "h3", text: "State management: Redux, RTK, React Query, Zustand" },
    { type: "table", headers: ["Kind of state", "Right tool"], rows: [
      ["Local UI (input, open/closed)", "useState/useReducer in the component"],
      ["Shared client state (cart, filters, theme)", "Lift up / Context (low-freq) / Zustand / Redux Toolkit"],
      ["Server state (API data)", "React Query / SWR / RTK Query — NOT hand-rolled Redux"],
      ["URL state (page, tab, search)", "Router params — shareable & survives refresh"],
      ["Form state", "React Hook Form / native form"],
    ]},
    { type: "list", items: [
      "**Redux**: single store, actions → pure reducers, unidirectional flow; devtools time travel. **Redux Toolkit** is the mandatory modern layer: createSlice (Immer-powered 'mutating' reducers), configureStore, RTK Query. Nobody should write hand-rolled Redux in 2026.",
      "**React Query** reframes API data as *server state* with staleness semantics: caching by query key, deduping, background refetch, retries, optimistic mutations, invalidation. It typically deletes 60–80% of what teams used Redux for.",
      "**Zustand**: minimal store with selector subscriptions — components re-render only for slices they select. Great Redux replacement for moderate client state.",
      "The senior framing: 'what state library?' is the wrong question — classify each piece of state per the table, and most apps end up React Query + a small client store + URL.",
    ]},
    { type: "h3", text: "Error boundaries" },
    { type: "code", lang: "js", code:
`class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { reportToSentry(error, info); }
  render() {
    if (this.state.error) return this.props.fallback;
    return this.props.children;
  }
}
// Still class-only (react-error-boundary wraps this for hooks ergonomics).
// Catches render/lifecycle errors in the subtree.
// Does NOT catch: event handlers (use try/catch), async/promises,
// SSR errors, or errors in the boundary itself.
// Place per-route/per-widget so one crashing widget ≠ blank app.` },
    { type: "h3", text: "React Router essentials" },
    { type: "list", items: [
      "Declarative nested routes render into `<Outlet/>`; `useParams`, `useNavigate`, `useSearchParams` for the URL as state.",
      "Data APIs (v6.4+): route `loader`/`action` move fetching out of components — closer to how frameworks (Next/Remix) work.",
      "Code-split routes with `lazy()` + Suspense — the highest-value split in any SPA.",
      "Know the classic gotchas: index routes, relative links, `<Navigate>` redirects, and protecting routes via layout-route guards.",
    ]},

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Performance optimization" },
    { type: "code", lang: "js", code:
`// 1. memo: skip re-render when props are shallow-equal
const Row = React.memo(function Row({ item, onSelect }) { … });

// 2. …but memo is USELESS if props change identity every render:
<Row onSelect={() => pick(item.id)} />        // new fn each time ✗
const onSelect = useCallback(pick, []);        // stable ✓

// 3. Push state DOWN (isolate re-renders)…
function Page() {
  return <><SearchBox/><HeavyTable/></>;   // typing re-renders only SearchBox
}
// …or lift content UP via children:
function Wiggler({ children }) {           // children prop is referentially
  const [pos, setPos] = useState(0);       // stable → doesn't re-render
  return <div style={{ left: pos }}>{children}</div>;
}

// 4. Virtualize long lists (react-window), lazy-load routes:
const Chart = lazy(() => import("./Chart"));
<Suspense fallback={<Spinner/>}><Chart/></Suspense>

// 5. Non-urgent updates:
startTransition(() => setFilter(text));   // keep typing responsive` },
    { type: "list", items: [
      "Order of attack (say this!): **measure with React DevTools Profiler first** → restructure state placement (composition fixes most cases for free) → memo/useMemo/useCallback for what remains → virtualization for long lists → transitions for heavy updates.",
      "The React 19 note: the **React Compiler** auto-memoizes, making manual memo/useCallback largely unnecessary going forward — knowing this signals currency; knowing the manual techniques signals depth. Interviews want both.",
    ]},
    { type: "h3", text: "Suspense, lazy, and concurrent features" },
    { type: "p", text: "`lazy(() => import(...))` + `<Suspense fallback>` = code splitting with declarative loading UI. Suspense also wraps **data fetching** in frameworks (RSC, React Query's suspense mode): components 'suspend' while their data loads and the nearest boundary shows the fallback. `useTransition` marks state updates as interruptible (spinner-free filtering of big lists); `useDeferredValue` lets an expensive subtree lag behind fast-changing input. These exist *because* Fiber made rendering interruptible." },
    { type: "h3", text: "Refs, forwardRef, portals" },
    { type: "list", items: [
      "Refs escape the declarative model for: focus/scroll/measure, imperative widget APIs, storing mutable non-render values.",
      "`forwardRef` passes a ref through a component to an inner DOM node (design-system inputs); `useImperativeHandle` curates what the ref exposes. React 19: ref is a normal prop, forwardRef no longer needed — worth mentioning.",
      "`createPortal(children, domNode)` renders outside the parent DOM (modals, toasts — escaping overflow/stacking contexts) while keeping React context and event bubbling through the *React* tree.",
    ]},
    { type: "h3", text: "Testing React" },
    { type: "code", lang: "js", code:
`// React Testing Library philosophy: test what the USER sees, not internals.
test("adds a todo", async () => {
  const user = userEvent.setup();
  render(<TodoApp />);

  await user.type(screen.getByRole("textbox", { name: /new todo/i }), "Ship it");
  await user.click(screen.getByRole("button", { name: /add/i }));

  expect(screen.getByRole("listitem")).toHaveTextContent("Ship it");
});
// Query priority: getByRole > getByLabelText > getByText > getByTestId (last resort).
// findBy* = async (waits); queryBy* = expecting absence.
// Mock the network boundary with MSW, not your own fetch wrapper.` },
    { type: "p", text: "Full testing strategy (pyramid/trophy, Cypress/Playwright, coverage philosophy) lives in the [Functional Testing](#/testing) section." },
    { type: "h3", text: "Folder structure & architecture" },
    { type: "code", lang: "js", title: "Feature-based structure (the scalable default)", code:
`src/
├── app/            // providers, router, store setup
├── features/       // THE unit of organization
│   ├── cart/
│   │   ├── components/     // feature-private UI
│   │   ├── api.js          // queries/mutations
│   │   ├── hooks.js
│   │   └── index.js        // PUBLIC API of the feature
│   └── checkout/
├── components/     // truly shared, dumb UI (Button, Modal)
├── hooks/  lib/  utils/    // shared cross-cutting code
└── pages|routes/   // thin route components composing features
// Rule: features import from features ONLY via their index (public API).
// Enforce with ESLint (import/no-internal-modules / boundaries).` },

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A typical senior interview exercise: a searchable, paginated user list with React Query — notice what you DON'T write (loading flags, race handling, caches):" },
    { type: "code", lang: "js", code:
`function useUsers(search, page) {
  return useQuery({
    queryKey: ["users", { search, page }],   // cache identity
    queryFn: ({ signal }) =>
      api.get("/users", { params: { search, page }, signal }),
    placeholderData: keepPreviousData,        // no flash between pages
    staleTime: 30_000,
  });
}

function UserDirectory() {
  const [params, setParams] = useSearchParams();       // URL = state
  const search = params.get("q") ?? "";
  const page = Number(params.get("page") ?? 1);
  const debounced = useDebouncedValue(search, 300);

  const { data, isPending, isError, refetch } = useUsers(debounced, page);

  if (isError) return <Retry onClick={() => refetch()} />;
  return (
    <>
      <SearchInput value={search}
                   onChange={(q) => setParams({ q, page: "1" })} />
      {isPending ? <SkeletonRows /> : <UserTable rows={data.items} />}
      <Pager page={page} total={data?.total}
             onPage={(p) => setParams({ q: search, page: String(p) })} />
    </>
  );
}` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "Why does React need keys, and why is index-as-key a bug?", a: "During list diffing, keys tell React which old child corresponds to which new child, so it moves/updates instead of destroying and recreating. With index keys, inserting or reordering shifts every index: React matches item A's old fiber to item B's new element — component state (inputs, focus, animations) stays glued to the *position*, producing the classic 'my input values jumped rows' bug. Index is acceptable only for static, never-reordered, no-state lists. Bonus: deliberately changing a key force-remounts (form reset trick)." },
      { q: "useEffect vs useLayoutEffect vs no effect at all?", a: "useEffect runs after paint — right for data fetching, subscriptions, logging. useLayoutEffect runs after DOM mutation but before paint — only for reading layout and synchronously adjusting (tooltip positioning, scroll restoration) to avoid flicker; it blocks painting so keep it rare. And the senior addition: the best effect is none — deriving data from props belongs in render/useMemo, responding to clicks belongs in handlers; 'You Might Not Need an Effect' is core modern doctrine." },
      { q: "Why do we need cleanup functions in useEffect?", a: "The effect re-runs whenever deps change, and the component unmounts eventually — without cleanup, each run stacks another subscription/listener/timer on top: memory leaks, duplicate handlers, setState-after-unmount warnings, and race conditions from stale fetches. Cleanup runs before the next effect and at unmount, making the effect self-contained: subscribe/unsubscribe as a pair. AbortController in cleanup is the fetch-specific version." },
      { q: "Explain stale closure bugs with a concrete example.", a: [
        { type: "code", lang: "js", code:
`const [count, setCount] = useState(0);
useEffect(() => {
  const id = setInterval(() => {
    console.log(count);        // ALWAYS 0 — captured from first render
    setCount(count + 1);       // 0+1 forever → count stuck at 1
  }, 1000);
  return () => clearInterval(id);
}, []);                        // empty deps froze the closure

// Fixes:
setCount(c => c + 1);          // 1) updater form — no dependency on count
// 2) add count to deps (interval recreated each tick — fine here)
// 3) useRef holding latest value for read-only access` },
      ]},
      { q: "React.memo didn't stop my component re-rendering. Why?", a: "In likelihood order: (1) a prop changes identity every render — inline object/array/function literals or an unmemoized callback; (2) it consumes a context whose value changed (context bypasses memo); (3) its own state changed; (4) the comparison is shallow and a nested object was recreated; (5) children as JSX is a new element each render. Diagnose with the Profiler's 'why did this render'. The structural fix is often better: move the state down or pass content as children." },
      { q: "What problem do useMemo and useCallback solve — and when are they waste?", a: "Two problems: skipping genuinely expensive computations, and **referential stability** — keeping object/function identity stable so memoized children, effect deps, and context values don't see phantom changes. They're waste when: the computation is trivial (the memoization bookkeeping costs more), nothing downstream depends on identity, or deps change every render anyway. And they're never *correctness* tools — React may discard memo caches. React Compiler automates all of this going forward." },
      { q: "How does Suspense for data fetching actually work?", a: "A component that needs pending data throws a promise (via a Suspense-integrated source: RSC, React Query suspense mode, use()). React catches it, walks up to the nearest Suspense boundary, renders the fallback, and retries the subtree when the promise settles. Benefits: loading states become declarative tree structure (no isLoading plumbing), boundaries compose (page-level + widget-level), and SSR can stream HTML boundary-by-boundary. Errors pair with error boundaries the same way." },
      { q: "Class lifecycle → hooks mapping?", a: "constructor → useState initializers; componentDidMount → useEffect with []; componentDidUpdate → useEffect with deps; componentWillUnmount → effect cleanup; shouldComponentUpdate → React.memo; getDerivedStateFromError/componentDidCatch → still class-only (error boundaries). The deeper shift: lifecycles group unrelated logic by *time*, hooks group related logic by *concern* — that's the actual reason hooks won, and worth saying." },
      { q: "What are Higher-Order Components and render props — and why did hooks replace them?", a: "Both share stateful logic: HOC wraps a component returning an enhanced one (withRouter); render props pass a function-as-child that receives the state. Costs: wrapper hell in devtools, prop-name collisions (HOC), rightward drift (render props), and static typing pain. Custom hooks share the same logic as plain functions with no tree changes. Still relevant: memo IS an HOC; some libs keep render-prop APIs; legacy codebases interview on them." },
      { q: "Controlled vs uncontrolled — and how does React Hook Form get its speed?", a: "Controlled = React state as source of truth, render per keystroke, instant cross-field logic. Uncontrolled = DOM holds the value, read on demand. RHF registers inputs as uncontrolled (refs), tracks values outside React state, and re-renders only subscribed consumers (formState, watch) — so a 50-field form doesn't re-render on every keystroke. That design story is a great performance answer in itself." },
      { q: "How would you share logic between components in 2026?", a: "Custom hooks for stateful logic (each caller gets isolated state); plain functions/modules for pure logic; composition + children for UI structure; context for dependency injection of low-frequency values; and external stores (Zustand/RTK) when state must outlive or span the tree. HOCs/render-props only when integrating libs that use them." },
      { q: "What is hydration and what causes hydration mismatch errors?", a: "Hydration attaches React to server-rendered HTML: it renders in memory, expects output identical to the server's HTML, and wires up event handlers without rebuilding DOM. Mismatches come from non-deterministic render output: Date.now()/random values, locale/timezone differences, browser-only branches (typeof window checks changing markup), user-specific data rendered differently, invalid HTML nesting the browser 'fixed'. Fixes: render deterministic first pass, defer browser-only bits to useEffect, suppressHydrationWarning for genuinely-variable text." },
    ]},

    { type: "h2", text: "Top React Questions — Rapid-fire Bank" },
    { type: "p", text: "High-frequency questions drawn from the canonical [sudheerj/reactjs-interview-questions](https://github.com/sudheerj/reactjs-interview-questions) collection (300+ questions), curated and answered at the depth a 6-YOE loop expects." },
    { type: "qa", items: [
      { q: "What is JSX and what does it compile to?", a: "A syntax extension that compiles to element-creating function calls — modern runtime: `jsx(type, props, key)` (older: React.createElement). JSX is expressions, not templates: it returns plain element objects, which is why you can map over it, assign it, and pass it as props. Consequences: className/htmlFor naming, expressions in braces, one parent (or Fragment)." },
      { q: "What is the difference between an element and a component?", a: "An element is a cheap immutable description — `{type, props}` — of what to render. A component is a function (or class) that *returns* elements. React builds element trees every render and diffs them; components are the factories. Understanding this dissolves half of React's 'magic'." },
      { q: "What are fragments and why do they exist?", a: "`<>…</>` (or `<Fragment key={…}>` in lists) groups children without adding a DOM node. Exists because components must return one root, but wrapper divs break CSS (flex/grid parents), tables (tr must parent td), and bloat the tree. Keyed fragments are the niche form worth mentioning." },
      { q: "What are controlled vs uncontrolled components in one breath?", a: "Controlled: React state owns the value (value + onChange). Uncontrolled: the DOM owns it; read via ref/FormData. Full trade-offs in the Forms section above — the rapid-fire answer is 'controlled when the UI must react per keystroke, uncontrolled otherwise'." },
      { q: "What are synthetic events?", a: "React's cross-browser wrapper around native events, delegated to the React root rather than each node. e.nativeEvent exposes the original. Since React 17 there's no event pooling (e.persist() is history — worth saying to date your knowledge correctly). preventDefault/stopPropagation work as expected; stopping propagation doesn't stop separately-attached native listeners." },
      { q: "Why must state updates be immutable?", a: "React detects changes by reference (Object.is): mutate an object and the reference is unchanged — memo bails, effects don't fire, context doesn't propagate, and time-slicing may read torn state. New objects per change make detection O(1) and renders predictable. Immer/RTK gives mutable *syntax* over immutable updates." },
      { q: "What is prop drilling and the ways to avoid it?", a: "Passing props through layers that don't use them. Fixes in preference order: **composition** (pass the composed JSX down as children/slots — eliminates most drilling for free), context for genuinely app-wide low-frequency values, an external store for shared client state. Jumping straight to context/Redux for a two-level drill is the junior tell." },
      { q: "What are default props and how do you do them now?", a: "Function components: default parameter values `function Btn({ variant = 'primary' })` — defaultProps on functions is deprecated (React 19 removed the warning path). Destructuring defaults only apply on undefined, not null — a real edge case worth naming." },
      { q: "What is StrictMode and why does everything run twice?", a: "A dev-only wrapper that intentionally double-invokes renders, state initializers, and (18+) mounts effects → cleanup → effects again, to expose impure renders and missing effect cleanup. Nothing doubles in production. 'My effect runs twice' is not a bug report; it's StrictMode catching a cleanup you haven't written." },
      { q: "How does React batch state updates, and what changed in 18?", a: "Multiple setStates in one context flush as one re-render. Pre-18: only inside React event handlers (timeouts/promises flushed per-set). React 18's createRoot batches **everywhere** — automatic batching. Escape hatch: flushSync for the rare must-read-DOM-now case (and it's a perf smell)." },
      { q: "What is the children prop and its power patterns?", a: "Whatever you nest inside a component, delivered as props.children — the composition primitive. Patterns: layout shells, slots via named props (header={<…>}), render props (children as function), and the performance trick — children created by the parent don't re-render when the wrapper's state changes (the 'lift content up' optimization above)." },
      { q: "How do you loop in JSX and why not forEach?", a: "map returns the array of elements JSX embeds; forEach returns undefined — nothing renders. Add keys at the top level of the mapped element. Filter-then-map or flatMap for conditionals; extract to a variable/component when nesting gets deep." },
      { q: "What are the ways to conditionally render, and the 0-gotcha?", a: "&&, ternary, early return, variables, lookup maps for multi-state. The gotcha: `count && <List/>` renders a literal 0 when count is 0 (0 is falsy but renderable) — write count > 0 && …. Also know null/undefined/false render nothing, but empty string does not equal nothing in text contexts." },
      { q: "What is lifting state up?", a: "Moving state to the nearest common ancestor of components that need it, passing values down and callbacks up. It's the first-resort answer to 'two components must share state' — before context, before stores. Its inverse — pushing state *down* to isolate re-renders — is the performance counterpart (both in the Performance section)." },
      { q: "What is reconciliation vs rendering vs committing?", a: "Render: call components to produce new element trees (pure, interruptible under Fiber). Reconciliation: diff new elements against current fibers to compute minimal changes. Commit: apply changes to the DOM synchronously, run layout effects. Cleanly separating the three phases in your answer is itself the senior signal." },
      { q: "What is the key prop's exact contract?", a: "Stable (same item → same key across renders), unique among siblings, decided at the array level. It's identity for reconciliation — not order, not a React-visible prop (components can't read it). Covered deeply above; rapid-fire version: 'keys are identity; index keys break identity when order changes'." },
      { q: "What are portals and what still bubbles through?", a: "createPortal renders children into another DOM container (modals, toasts, tooltips escaping overflow/stacking). Crucially, React context and **event bubbling follow the React tree**, not the DOM tree — a click in the portal bubbles to the React parent. That sentence is the whole question." },
      { q: "What is server-side rendering vs static generation in React terms?", a: "Both render components to HTML off-client (renderToString/streams); SSR per request, SSG at build. The client then hydrates. The React-level answer is that simple — the interesting depth (streaming, RSC, caching) lives in the Next.js section." },
      { q: "What are error boundaries' exact blind spots?", a: "They catch render/lifecycle errors in children. They do NOT catch: event handler errors (try/catch yourself), async/promise rejections (unhandledrejection), errors in the boundary itself, and SSR errors. Rapid-fire the four blind spots; full pattern above." },
      { q: "What is useRef beyond DOM access?", a: "A mutable `.current` box persisting across renders without triggering them: previous values, timer ids, 'latest' mirrors for stale-closure escapes, imperative instance state (isDragging), gating one-time effects. Rule: if changing it should update the UI, it's state, not a ref." },
      { q: "What is useLayoutEffect's SSR problem?", a: "It can't run during server render (no layout), so React warns; the standard fix is a useIsomorphicLayoutEffect alias (useLayoutEffect on client, useEffect on server) or restructuring so the measurement happens client-only. Knowing the *warning* exists proves real SSR contact." },
      { q: "What is useId for?", a: "Stable, SSR-safe unique ids for accessibility wiring — label htmlFor/input id, aria-describedby — guaranteed to match between server and client render. Not for keys (it's per-component-instance, not per-data-item). Replaces ad-hoc Math.random ids that caused hydration mismatches." },
      { q: "What is useSyncExternalStore and who needs it?", a: "The 18+ hook for subscribing to stores outside React (Redux, Zustand internals, browser APIs like matchMedia): subscribe + getSnapshot, with tearing-safe semantics under concurrent rendering. App devs mostly consume it via libraries; knowing it exists — and why (tearing) — is the senior marker." },
      { q: "What is the useEffect dependency array's exact semantics?", a: "Omitted: run after every render. []: run once after mount (cleanup at unmount). [a, b]: run after renders where any dep changed (Object.is). Deps must include every reactive value the effect reads — the lint rule is right; 'fixing' it by deleting deps creates stale closures. Object/function deps changing identity every render → memoize them or restructure." },
      { q: "How do you fetch data on mount correctly without a library?", a: "useEffect with an AbortController aborted in cleanup, res.ok check, error/loading state machine — the full useFetch is in the Coding Questions above. Then say: React's own docs recommend a library (React Query/SWR) or framework loader because effects-based fetching has waterfalls, no cache, and race traps." },
      { q: "What are render props vs HOCs vs hooks — the one-line history?", a: "Three generations of logic reuse: HOCs wrap components (wrapper hell), render props pass functions as children (nesting hell), hooks extract logic as plain functions (current answer). Full comparison above; memo is the one HOC everyone still uses daily." },
      { q: "What is the Profiler component/API?", a: "<Profiler id onRender={cb}> measures render timings for a subtree programmatically — the API twin of DevTools Profiler, usable for RUM-style render telemetry in production builds (with profiling bundle). Rapid-fire value: knowing measurement exists beyond the devtools GUI." },
      { q: "What is flushSync and why is it a smell?", a: "ReactDOM.flushSync(fn) forces the state updates inside fn to commit synchronously — needed only when you must read the updated DOM immediately (imperative focus/scroll after insert). It defeats batching and concurrent scheduling, so each usage should justify itself; most are better solved with effects or refs." },
      { q: "How does code splitting work in React?", a: "lazy(() => import('./Page')) + <Suspense fallback> — the bundler splits at the dynamic import; React suspends until the chunk loads. Split at routes first, heavy widgets second. Named-export gotcha: lazy needs a default export (or a .then remapping). Preload on hover/intent for snappy UX." },
      { q: "What is hydration mismatch in React terms and the suppress escape hatch?", a: "Server HTML ≠ first client render → React warns and patches (or falls back to client render in 18). Causes: time/random/locale/window branching. suppressHydrationWarning silences a single element's text mismatch (timestamps) — an escape hatch, not a fix. Structural mismatches must be fixed by deterministic first render + effects for client-only bits." },
      { q: "What are uncontrolled-to-controlled warnings about?", a: "An input whose value prop goes undefined → defined (or back) between renders — usually state initialized to undefined instead of ''. React warns because ownership is ambiguous. Fix: initialize to '', or fully commit to uncontrolled with defaultValue. This tiny warning is a favorite 'have you built forms' probe." },
      { q: "What is React.memo's comparison function for?", a: "Second argument (prev, next) => boolean to customize the shallow check — e.g., compare only item.id for heavy rows, or deep-compare one small config object. Return true = skip render. Misuse warning: expensive custom comparators can cost more than the render they save; and correctness still must not depend on skipping." },
      { q: "What is the difference between useState and useReducer — decision rule?", a: "useState for independent simple values. useReducer when: next state depends on previous across multiple action types, updates must stay consistent as a unit (complex forms, undo), or you want dispatch stability + testable pure transitions. dispatch is always referentially stable — a hidden perf perk worth naming." },
      { q: "What are React Server Components in one paragraph?", a: "Components that run only on the server: zero bundle bytes, direct data/secret access, streamed as a payload the client merges — with 'use client' marking the interactive islands. They change the default question from 'why server?' to 'why client?'. Full mechanics in the Next.js section — say that and redirect, don't re-derive." },
      { q: "What are Actions / useOptimistic in React 19?", a: "Form actions (`<form action={fn}>`) integrate mutations with pending/error states (useActionState, useFormStatus); useOptimistic applies temporary state that auto-reverts on settle. Plus: ref as a normal prop (forwardRef optional), use() for reading promises/context conditionally, and the Compiler auto-memoizing. Naming 2–3 of these dates your React knowledge as current." },
      { q: "How do you test a custom hook?", a: "Through a component using it (preferred — tests behavior), or renderHook from Testing Library for pure logic hooks: `const { result } = renderHook(() => useCounter()); act(() => result.current.increment())`. Wrap context deps via the wrapper option. Deep testing philosophy lives in the Testing section." },
      { q: "Why is direct DOM manipulation inside React dangerous, and the sanctioned escape?", a: "React owns its DOM: manual mutations get overwritten on the next render or corrupt reconciliation assumptions (worst case: removeChild crashes). Sanctioned escapes: refs for reads and non-conflicting imperative calls (focus, scroll, canvas, third-party widgets mounted into a ref'd container React never touches inside)." },
      { q: "What decides where state should live — the 30-second framework?", a: "Per piece of state ask: server-owned? → query cache. Shareable via URL? → router. Used by one component? → local. Siblings? → lift to common parent. App-wide, low-frequency? → context. App-wide, high-frequency? → store with selectors. Recite this and most state-management questions collapse into applications of it." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Typing in a search box lags because it filters 10k rows on every keystroke. Fix path?", a: "Profile first. Then, in order of preference: (1) useDeferredValue/startTransition so typing stays urgent and filtering is interruptible; (2) debounce the filter input; (3) memoize the filtered result (useMemo on [query, rows]) and memo the row components; (4) virtualize the list so only ~20 rows render regardless; (5) if filtering itself is the cost, move it to a Web Worker or the server. Usually 1+4 solves it completely." },
      { q: "Your app crashes to a white screen when one widget's API returns malformed data. Design the defense.", a: "Layered: error boundaries per route and per independent widget (crash isolation — the dashboard survives one dead card); runtime validation at the API edge (zod schema parse) so malformed data becomes a handled error, not a render crash; React Query error states + retry affordances; global error/unhandledrejection reporting to Sentry with component stacks; and a top-level boundary with a 'reload' fallback as last resort." },
      { q: "Two components need the same server data; requests fire twice and update out of sync. Fix?", a: "This is why server state belongs in a cache, not component state. React Query with a shared queryKey dedupes in-flight requests, shares one cache entry, keeps both components consistent, and handles refetching/invalidations. Without RQ: lift the fetch to a common ancestor or context, or useSyncExternalStore over a small cache module. The anti-pattern to name: copying fetched data into multiple useStates — now there are two sources of truth." },
      { q: "A modal loses its state when the user resizes the window. What's probably happening?", a: "Something in the tree changes component *type or position* on resize — e.g. `isMobile ? <MobileLayout>{modal}</MobileLayout> : <DesktopLayout>{modal}</DesktopLayout>` — so reconciliation unmounts and remounts the modal subtree, discarding state. Fixes: keep the component's position/type stable across the breakpoint (CSS-responsive single layout), lift the modal's state up above the switching point, or use the same component with different props instead of different components." },
      { q: "PM asks: 'Can we ship dark mode this sprint?' — what's your React implementation?", a: "Semantic CSS custom properties on :root with a [data-theme] override (from the CSS section); a ThemeProvider context exposing theme + setTheme; persist to localStorage; initialize from storage or prefers-color-scheme in a pre-hydration inline script to avoid the flash; color-scheme for native controls. Components never branch on theme in JS — they consume tokens. Estimate honestly: tokens migration is the real work if colors are hardcoded." },
    ]},

    { type: "h2", text: "Coding Questions" },
    { type: "qa", items: [
      { q: "Build a useFetch hook with loading/error/abort handling.", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function useFetch(url) {
  const [state, setState] = useState({ status: "idle", data: null, error: null });

  useEffect(() => {
    if (!url) return;
    const ctrl = new AbortController();
    setState({ status: "loading", data: null, error: null });

    fetch(url, { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError")
          setState({ status: "error", data: null, error });
      });

    return () => ctrl.abort();       // cancels on url change & unmount
  }, [url]);

  return state;
}` },
        { type: "p", text: "Grading points: abort in cleanup (race + leak safety), AbortError filtered, res.ok checked, status as one state machine field instead of independent booleans. Then say: 'in production I'd use React Query — this is what it abstracts.'" },
      ]},
      { q: "Implement a Tabs compound component.", tag: "medium", a: [
        { type: "code", lang: "js", code:
`const TabsCtx = createContext(null);

function Tabs({ defaultValue, children }) {
  const [active, setActive] = useState(defaultValue);
  const value = useMemo(() => ({ active, setActive }), [active]);
  return <TabsCtx.Provider value={value}>{children}</TabsCtx.Provider>;
}

Tabs.List = function List({ children }) {
  return <div role="tablist">{children}</div>;
};

Tabs.Tab = function Tab({ value, children }) {
  const { active, setActive } = useContext(TabsCtx);
  return (
    <button role="tab" aria-selected={active === value}
            tabIndex={active === value ? 0 : -1}
            onClick={() => setActive(value)}>
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ value, children }) {
  const { active } = useContext(TabsCtx);
  return active === value ? <div role="tabpanel">{children}</div> : null;
};

// <Tabs defaultValue="a">
//   <Tabs.List><Tabs.Tab value="a">A</Tabs.Tab>…</Tabs.List>
//   <Tabs.Panel value="a">…</Tabs.Panel>
// </Tabs>` },
        { type: "p", text: "Demonstrates: compound components via context (flexible composition without prop drilling), ARIA tab semantics, roving tabindex. Extensions if asked: arrow-key navigation, controlled mode (value + onChange props), lazy panel mounting." },
      ]},
      { q: "Write a component that renders a 100k-item list smoothly (virtualization from scratch).", tag: "hard", a: [
        { type: "code", lang: "js", code:
`function VirtualList({ items, rowHeight = 36, height = 480, overscan = 5 }) {
  const [scrollTop, setScrollTop] = useState(0);

  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const visible = Math.ceil(height / rowHeight) + overscan * 2;
  const slice = items.slice(start, start + visible);

  return (
    <div style={{ height, overflowY: "auto" }}
         onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
      <div style={{ height: items.length * rowHeight, position: "relative" }}>
        {slice.map((item, i) => (
          <div key={item.id}
               style={{ position: "absolute", top: (start + i) * rowHeight,
                        height: rowHeight, width: "100%" }}>
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}` },
        { type: "p", text: "The idea: a spacer div creates true scroll height; only the visible window (+overscan buffer) renders, absolutely positioned at its virtual offset. Real ids as keys so recycled rows update properly. Discuss extensions: variable heights (measure + offset cache), scrollToIndex, and why you'd use react-window/virtuoso in production." },
      ]},
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Effects for derived state (compute in render) or for reacting to clicks (use handlers).",
      "Index keys on dynamic lists; missing keys warnings ignored.",
      "Unmemoized context values and inline objects defeating memo everywhere.",
      "Copying props into state ('mirroring') and letting them drift.",
      "Server data in useState instead of a query cache — races, staleness, duplication.",
      "Blanket memo/useCallback superstition without profiling.",
      "setState after unmount / fetches without abort; intervals without cleanup.",
      "Conditional hooks or hooks in loops (breaking positional state).",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Classify state (local / shared / server / URL / form) before choosing tools.",
      "Composition first: push state down, lift content up; memo is the second resort.",
      "Every effect: correct deps + cleanup; prefer no effect at all.",
      "Feature-based folders with enforced public APIs.",
      "Error + Suspense boundaries per route/widget; zod-validate at API edges.",
      "Profile with React DevTools before optimizing; test with RTL user-behavior queries.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Senior React = re-render mastery (the three triggers, memo semantics, context traps), hooks with their whys (positional storage, stale closures, cleanup discipline), Fiber/concurrent features conceptually, a state-classification framework (React Query for server state is the modern default), performance via composition → memoization → virtualization → transitions, and architecture (feature folders, boundaries, RTL testing). Answer everything through the lens of 'what makes this render, and should it?'" },
  ],
};
