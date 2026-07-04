export default {
  id: "javascript",
  title: "JavaScript",
  description:
    "The biggest section — engine internals, closures, this, prototypes, the event loop, async patterns, collections, and the coding questions that decide offers.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "JavaScript is where senior interviews are won or lost. Frameworks change; the questions below haven't changed in a decade because they test whether you understand the machine you program every day. The bar at 6 YOE: predict output involving closures/hoisting/event-loop **without running it**, implement debounce/memoize/Promise.all from scratch, and explain *why* — not just *what*." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Execution context, call stack, memory" },
    { type: "p", text: "When a function runs, the engine creates an **execution context**: its variable environment (locals + hoisted declarations), a scope-chain reference to its outer environment, and a `this` binding. Contexts stack on the **call stack** (LIFO) — the global context at the bottom, each call pushed on top, popped on return. Stack overflow = recursion without a base case. Memory: primitives and references live on the stack; objects live on the **heap**, garbage-collected when unreachable." },
    { type: "h3", text: "Scope, hoisting, TDZ" },
    { type: "code", lang: "js", code:
`console.log(a);   // undefined  — var is hoisted, initialized to undefined
console.log(b);   // ReferenceError — let is hoisted but in the TDZ
var a = 1;
let b = 2;

function outer() {
  // Lexical scope: functions see the scope where they were DEFINED,
  // not where they're called.
  const x = 10;
  function inner() { console.log(x); }   // 10, always
  return inner;
}` },
    { type: "list", items: [
      "**Hoisting**: declarations are processed before execution. `var` → hoisted and initialized to undefined (function-scoped). `let`/`const` → hoisted but uninitialized: accessing them before the declaration line throws — that window is the **Temporal Dead Zone**. Function declarations hoist fully (callable before definition); function expressions/arrow functions follow their variable's rules.",
      "**Scope types**: global, function, block (let/const), module. `var` ignores blocks — the root of the classic loop bug.",
      "**Scope chain**: name lookup walks outward through defining scopes — lexical (static), decided at author time.",
    ]},
    { type: "h3", text: "Closures" },
    { type: "code", lang: "js", code:
`function createCounter() {
  let count = 0;                 // private state — nothing outside can touch it
  return {
    increment: () => ++count,
    get: () => count,
  };
}
const counter = createCounter();
counter.increment();
counter.get();      // 1  — count survives because the returned
                    // functions keep its scope alive

// THE classic output question:
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));  // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j));  // 0 1 2
// var: one shared binding, loop finished (i=3) before callbacks run.
// let: a NEW binding per iteration — each closure captures its own j.` },
    { type: "p", text: "A closure is a function bundled with its lexical environment — it keeps referenced outer variables alive after the outer function returns. Real uses you should cite: **data privacy/modules**, **function factories** (configured handlers), **debounce/throttle/memoize/once** (state between calls), React hooks (stale-closure bugs are closures misunderstood). The follow-up: closures can leak memory when long-lived handlers capture large objects — release by nulling references or removing listeners." },
    { type: "h3", text: "this, call, apply, bind" },
    { type: "code", lang: "js", code:
`const user = {
  name: "Asha",
  greet()      { return "Hi " + this.name; },        // this = caller
  greetArrow: () => "Hi " + this.name,               // this = enclosing scope!
};

user.greet();               // "Hi Asha"       (implicit: obj before the dot)
const f = user.greet;
f();                        // "Hi undefined"  (lost this; strict: TypeError)

f.call({ name: "Ben" });    // "Hi Ben"   args individually
f.apply({ name: "Ben" }, []);// same, args as array
const bound = f.bind(user); // returns NEW permanently-bound function
bound();                    // "Hi Asha" — bind can't be re-bound` },
    { type: "list", items: [
      "**Binding precedence**: `new` > explicit (bind/call/apply) > implicit (dot call) > default (globalThis, or undefined in strict mode).",
      "**Arrow functions have no own this** — they capture it lexically at definition. Perfect for callbacks inside methods; wrong for object methods, prototypes, and anywhere the caller should define this. They also lack `arguments` and can't be `new`ed.",
      "`bind` partially applies too: `const add5 = add.bind(null, 5)`.",
    ]},
    { type: "h3", text: "Prototypes and inheritance" },
    { type: "code", lang: "js", code:
`// Every object has an internal [[Prototype]] link. Property lookup
// walks the chain until found or null.
const animal = { eats: true };
const dog = Object.create(animal);   // dog --> animal --> Object.prototype
dog.eats;                            // true (inherited)

// class is syntax sugar over exactly this:
class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }   // → Animal.prototype
}
class Dog extends Animal {
  speak() { return super.speak() + " (woof)"; }
}
// new Dog("Rex"): creates {}, links to Dog.prototype, runs constructor,
// returns the object. Dog.prototype.__proto__ === Animal.prototype.` },
    { type: "p", text: "Key distinctions interviewers probe: `__proto__` (the instance's link, access via `Object.getPrototypeOf`) vs `prototype` (a property **of functions** — the object future instances will link to). Methods on the prototype are shared once; methods assigned in the constructor are per-instance copies. `instanceof` walks the chain; `hasOwnProperty` doesn't. Composition ('has-a') is generally preferred over deep inheritance ('is-a') in modern JS." },

    { type: "h2", text: "The Event Loop and Async JavaScript" },
    { type: "h3", text: "Event loop, microtasks, macrotasks" },
    { type: "code", lang: "js", code:
`console.log("1: sync");

setTimeout(() => console.log("4: macrotask"), 0);

Promise.resolve().then(() => console.log("3: microtask"));

console.log("2: sync");
// Output: 1, 2, 3, 4
// Per tick: run ALL sync code → drain the ENTIRE microtask queue
// → (maybe render) → take ONE macrotask → repeat.` },
    { type: "list", items: [
      "**Microtasks**: promise callbacks (.then/catch/finally, awaited continuations), queueMicrotask, MutationObserver. **Macrotasks**: setTimeout/setInterval, I/O, message events, UI events.",
      "The microtask queue is drained **completely** before the next macrotask — a microtask that queues microtasks forever **starves** rendering and events (infinite promise chain = frozen page; infinite setTimeout chain = laggy but alive).",
      "`setTimeout(fn, 0)` is a *minimum* delay: it runs after current sync code, all microtasks, and possibly rendering. Nested timers clamp to ~4ms.",
      "Rendering happens between macrotasks, after microtasks — why long sync work freezes the UI, and why `requestAnimationFrame` is the hook for visual updates.",
      "JS is single-threaded; concurrency comes from the browser's APIs (timers, fetch, DOM events) plus the loop. True parallelism only via Web Workers.",
    ]},
    { type: "h3", text: "Promises" },
    { type: "code", lang: "js", code:
`const p = new Promise((resolve, reject) => {
  // executor runs SYNCHRONOUSLY, immediately
  setTimeout(() => resolve(42), 100);
});

p.then(v => v * 2)             // .then returns a NEW promise → chaining
 .then(v => { throw new Error("boom"); })
 .catch(e => "recovered")      // catches anything above it
 .finally(() => cleanup());    // runs either way, passes value through

// The combinator table — asked constantly:
Promise.all([a, b, c]);        // all fulfill → array; ANY reject → rejects fast
Promise.allSettled([a, b, c]); // never rejects → [{status, value|reason}]
Promise.race([a, b]);          // first to SETTLE (fulfill or reject) wins
Promise.any([a, b]);           // first to FULFILL; all reject → AggregateError` },
    { type: "p", text: "States: pending → fulfilled | rejected, settled exactly once (extra resolve calls are ignored). A promise doesn't 'make code async' — it's a container for an eventual value; the executor is sync. Chaining works because each .then returns a fresh promise resolved with the callback's return (or adopted if you return a promise). Unhandled rejections surface as `unhandledrejection` — always terminate chains with .catch." },
    { type: "h3", text: "async/await" },
    { type: "code", lang: "js", code:
`async function load() {
  try {
    // SEQUENTIAL — b waits for a. Only do this if b needs a.
    const a = await fetchA();
    const b = await fetchB();

    // PARALLEL — start both, then await. The interview classic.
    const [x, y] = await Promise.all([fetchA(), fetchB()]);
    return x + y;
  } catch (err) {
    // catches rejections from any awaited promise above
    throw new Error("load failed", { cause: err });
  }
}
// async functions ALWAYS return a promise.
// await pauses THIS function only (yields to the event loop),
// resuming as a microtask — the rest of the app keeps running.` },
    { type: "h3", text: "fetch and AJAX" },
    { type: "code", lang: "js", code:
`async function getUser(id, { signal } = {}) {
  const res = await fetch("/api/users/" + id, {
    headers: { Accept: "application/json" },
    signal,                       // AbortController support
  });
  if (!res.ok) {                  // fetch does NOT reject on 404/500!
    throw new Error("HTTP " + res.status);
  }
  return res.json();              // body parsing is itself async
}

// Cancellation — the senior detail:
const ctrl = new AbortController();
getUser(1, { signal: ctrl.signal });
ctrl.abort();                     // rejects with AbortError

// Timeout: AbortSignal.timeout(5000) as the signal.` },
    { type: "p", text: "The three fetch gotchas everyone gets asked: (1) it **only rejects on network failure**, not HTTP errors — check `res.ok`; (2) cookies aren't sent cross-origin unless `credentials: 'include'`; (3) cancellation needs AbortController. 'AJAX' historically = XMLHttpRequest; fetch is its promise-based successor (XHR's only remaining edge: upload progress events)." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Debounce and throttle" },
    { type: "code", lang: "js", code:
`// DEBOUNCE: run only after activity STOPS for `+"`wait`"+` ms.
// Search inputs, resize handlers, autosave.
function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

// THROTTLE: run at most once per `+"`wait`"+` ms while activity continues.
// Scroll position tracking, drag, rate-limited APIs.
function throttle(fn, wait) {
  let last = 0, timer;
  return function (...args) {
    const now = Date.now();
    const remaining = wait - (now - last);
    if (remaining <= 0) {
      last = now;
      fn.apply(this, args);
    } else if (!timer) {          // trailing call so the final event isn't lost
      timer = setTimeout(() => {
        last = Date.now(); timer = null; fn.apply(this, args);
      }, remaining);
    }
  };
}` },
    { type: "p", text: "One-liner distinction to lead with: debounce waits for silence; throttle guarantees a steady rate. Details that mark implementations senior: preserving `this` and arguments (hence function + apply, not arrow), trailing/leading options, a `.cancel()` method for unmount cleanup." },
    { type: "h3", text: "Currying and composition" },
    { type: "code", lang: "js", code:
`// Currying: f(a, b, c) → f(a)(b)(c)
const curry = (fn) => {
  return function curried(...args) {
    return args.length >= fn.length
      ? fn.apply(this, args)
      : (...more) => curried.apply(this, [...args, ...more]);
  };
};

const log = curry((level, tag, msg) => level + " [" + tag + "] " + msg);
const warnAuth = log("WARN")("auth");   // specialized logger
warnAuth("token expired");

const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);` },
    { type: "h3", text: "Memoization" },
    { type: "code", lang: "js", code:
`function memoize(fn, keyFn = JSON.stringify) {
  const cache = new Map();
  return function (...args) {
    const key = keyFn(args);
    if (!cache.has(key)) cache.set(key, fn.apply(this, args));
    return cache.get(key);
  };
}
// Discussion points: cache invalidation & unbounded growth (add LRU),
// key strategy for object args, only for PURE functions.
// React's useMemo/memo are this idea applied to render outputs.` },
    { type: "h3", text: "Iterators and generators" },
    { type: "code", lang: "js", code:
`// Iterator protocol: { next() → { value, done } }.
// Iterable protocol: [Symbol.iterator]() → iterator.
// for...of, spread, destructuring all consume iterables.

function* idGenerator() {
  let id = 1;
  while (true) yield id++;      // pauses here, resumes on next()
}
const ids = idGenerator();
ids.next().value;  // 1
ids.next().value;  // 2

// Lazy pipelines over big data — nothing computed until consumed:
function* take(n, iterable) {
  let i = 0;
  for (const v of iterable) {
    if (i++ >= n) return;
    yield v;
  }
}
// Generators also power sagas (redux-saga) and were the
// pre-async/await coroutine pattern.` },
    { type: "h3", text: "Map, Set, WeakMap, WeakSet" },
    { type: "table", headers: ["Structure", "Keys/values", "Why it exists"], rows: [
      ["Map", "Any key type, insertion-ordered, .size", "Object-as-key, frequent add/delete, no prototype pollution; O(1) lookups"],
      ["Set", "Unique values", "Dedupe ([...new Set(arr)]), membership checks in O(1)"],
      ["WeakMap", "Object keys only, held weakly", "Attach metadata to objects WITHOUT preventing their GC — caches, private data. Not iterable, no size (GC-nondeterministic)"],
      ["WeakSet", "Objects only, weak", "'Have I seen this object?' tracking without leaks"],
    ]},
    { type: "p", text: "The interview line: use WeakMap when the *lifetime of the data should follow the lifetime of the object* — e.g., a DOM-node → handler cache that self-cleans when nodes are removed. A regular Map there is a memory leak." },
    { type: "h3", text: "Proxy and Reflect" },
    { type: "code", lang: "js", code:
`const state = new Proxy({ count: 0 }, {
  get(target, prop, receiver) {
    track(prop);                              // dependency tracking
    return Reflect.get(target, prop, receiver);
  },
  set(target, prop, value, receiver) {
    const ok = Reflect.set(target, prop, value, receiver);
    trigger(prop);                            // notify subscribers
    return ok;
  },
});
// This IS Vue 3's reactivity and the core of many state libraries.
// Other traps: has (in), deleteProperty, apply, construct.
// Reflect mirrors the default behaviors so traps can delegate correctly
// (preserving receiver for getters — the subtle part).` },
    { type: "h3", text: "Modules and tree shaking" },
    { type: "list", items: [
      "**ESM** (`import/export`): static structure analyzable at build time, async-loaded, strict mode, live bindings. **CommonJS** (`require`): dynamic, synchronous, value copies — Node legacy. Static structure is what enables **tree shaking**: bundlers drop unimported exports.",
      "Tree shaking breakers to name: CommonJS deps, `import * as` then dynamic access, side-effectful modules (set `\"sideEffects\": false` in package.json), barrel files re-exporting everything, transpilers downgrading ESM to CJS.",
      "`import()` (dynamic) returns a promise → code splitting: route-level chunks, on-demand heavy libs.",
      "Top-level await works in modules; modules are singletons (evaluated once, cached).",
    ]},
    { type: "h3", text: "Garbage collection and memory leaks" },
    { type: "p", text: "V8 uses generational **mark-and-sweep**: from roots (globals, stack), mark everything reachable, sweep the rest. Reachability — not reference counting — so cycles are fine. The frontend leak checklist: forgotten **event listeners** on long-lived targets, **timers** never cleared, **closures** capturing large structures, detached DOM nodes still referenced from JS, ever-growing caches/Maps (→ WeakMap or LRU), and stale subscriptions in SPAs (why every useEffect needs its cleanup). Diagnose with DevTools Memory: heap snapshots diffed across interactions, 'Detached' search, allocation timelines." },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Event delegation and DOM patterns" },
    { type: "code", lang: "js", code:
`// One listener on the ancestor handles ALL current & FUTURE children.
document.querySelector("#list").addEventListener("click", (e) => {
  const item = e.target.closest("[data-id]");   // robust target resolution
  if (!item) return;
  select(item.dataset.id);
});
// Why: N listeners → 1 (memory), works for dynamically added rows,
// simpler cleanup. This is how React's synthetic events work at the root.

// Event phases: capture (down) → target → bubble (up).
// addEventListener(type, fn, { capture, once, passive })
// passive: true promises no preventDefault → browser can scroll immediately.
// stopPropagation vs preventDefault — different things, know both.` },
    { type: "h3", text: "Virtual DOM vs direct DOM" },
    { type: "p", text: "DOM operations themselves aren't slow — **layout thrashing** is: interleaving reads (offsetHeight) and writes forces synchronous reflows. The Virtual DOM is a JS tree diffed against the previous render to compute a minimal patch — its real value is the **programming model** (UI = f(state), no manual mutation bookkeeping), not raw speed; hand-tuned direct DOM is faster (and Svelte/Solid skip the VDOM via compilation/fine-grained reactivity). When touching the DOM directly: batch reads then writes, use DocumentFragment for bulk inserts, requestAnimationFrame for visual updates." },
    { type: "h3", text: "Error handling" },
    { type: "code", lang: "js", code:
`// Sync + await: try/catch. Promise chains: .catch.
try {
  const data = await risky();
} catch (err) {
  if (err instanceof ValidationError) show(err.field);   // typed handling
  else throw new Error("Save failed", { cause: err });   // wrap, keep chain
} finally { spinner.hide(); }

// try/catch CANNOT catch async errors it didn't await:
try {
  setTimeout(() => { throw new Error("escapes!"); });     // uncaught
} catch { /* never runs */ }

// Global nets (report to Sentry etc.):
window.addEventListener("error", report);
window.addEventListener("unhandledrejection", report);

class ValidationError extends Error {
  constructor(field) { super("Invalid " + field); this.name = "ValidationError"; this.field = field; }
}` },
    { type: "h3", text: "Performance essentials" },
    { type: "list", items: [
      "Long tasks (>50ms) block interaction → chunk work (`scheduler.yield()`, setTimeout batches) or move it to a **Web Worker**.",
      "Debounce/throttle high-frequency events; use `passive` listeners for scroll/touch.",
      "Avoid layout thrashing: batch DOM reads before writes; measure in rAF.",
      "Structural: code-split, tree-shake, lazy-load — covered fully in the [Performance](#/performance) section.",
      "Measure before optimizing: DevTools Performance profiler, `performance.mark/measure`, the Long Tasks API.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A tiny search module combining the section's concepts — closures for state, debounce, AbortController for race-condition-free fetches, event delegation, and error handling:" },
    { type: "code", lang: "js", code:
`function createSearch(input, list, { minLength = 2 } = {}) {
  let controller = null;                       // closure state

  const search = debounce(async (term) => {
    controller?.abort();                       // kill the stale request
    controller = new AbortController();
    try {
      const res = await fetch("/api/search?q=" + encodeURIComponent(term), {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      render(await res.json());
    } catch (err) {
      if (err.name !== "AbortError") renderError(err);  // aborts are expected
    }
  }, 300);

  input.addEventListener("input", () => {
    const term = input.value.trim();
    if (term.length >= minLength) search(term);
    else render([]);
  });

  list.addEventListener("click", (e) => {      // delegation
    const row = e.target.closest("[data-id]");
    if (row) select(row.dataset.id);
  });

  return { destroy: () => controller?.abort() };  // cleanup API
}` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "== vs === and the coercion traps?", a: "=== compares type and value with no coercion — the default. == coerces first: '' == 0 is true, '0' == 0 is true, null == undefined is true (and they equal nothing else), NaN equals nothing including itself (use Number.isNaN or Object.is). Objects compare by reference under both. The only semi-legit == idiom: `x == null` to match null and undefined together." },
      { q: "let vs const vs var — full answer?", a: "var: function-scoped, hoisted+initialized to undefined, re-declarable, attaches to globalThis at top level — effectively legacy. let/const: block-scoped, hoisted but TDZ'd, no re-declaration. const forbids **reassignment**, not mutation (const arr can push). Default to const, let when rebinding, var never — and be ready for the loop-closure output question that hinges on per-iteration bindings." },
      { q: "What are the falsy values?", a: "Exactly eight: false, 0, -0, 0n, '', null, undefined, NaN. Everything else is truthy — including '0', 'false', [], and {}. Corollary gotchas: [] == false is true (coercion), but if ([]) runs (truthy). ?? (nullish coalescing) only treats null/undefined as missing — use it over || when 0 or '' are valid values." },
      { q: "Explain the output: typeof null, typeof function, typeof undefined vs undeclared.", a: "typeof null === 'object' — a 25-year-old bug kept for compatibility (check null with === null). typeof function is 'function'. typeof is the only operator safe on undeclared identifiers (returns 'undefined' instead of throwing) — but note typeof still throws for let/const names in their TDZ." },
      { q: "Shallow vs deep copy — how do you actually deep-clone?", a: "Spread/Object.assign copy one level; nested objects stay shared references. structuredClone() is the modern correct answer — handles cycles, Dates, Maps, Sets, typed arrays; it can't clone functions or DOM nodes. JSON.parse(JSON.stringify(x)) is the legacy hack: drops functions/undefined, mangles Dates to strings, throws on cycles. Lodash cloneDeep when you need function-bearing structures." },
      { q: "Implement Array.prototype.flat for arbitrary depth.", a: [
        { type: "code", lang: "js", code:
`function flat(arr, depth = 1) {
  return depth < 1
    ? arr.slice()
    : arr.reduce(
        (acc, v) =>
          acc.concat(Array.isArray(v) ? flat(v, depth - 1) : v),
        []
      );
}
flat([1, [2, [3, [4]]]], Infinity);  // [1,2,3,4]` },
      ]},
      { q: "What will this log? (the async ordering classic)", a: [
        { type: "code", lang: "js", code:
`async function a() {
  console.log("a-start");
  await null;                 // everything after = microtask
  console.log("a-end");
}
console.log("script-start");
setTimeout(() => console.log("timeout"));
a();
Promise.resolve().then(() => console.log("promise"));
console.log("script-end");

// script-start, a-start, script-end, a-end, promise, timeout` },
        { type: "p", text: "Reasoning: sync runs first (script-start, a-start — the async fn body runs sync until await — script-end). await queued a-end as a microtask *before* the .then registered 'promise', so microtasks drain in that order. The macrotask timeout goes last." },
      ]},
      { q: "Implement Promise.all from scratch.", a: [
        { type: "code", lang: "js", code:
`function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let remaining = promises.length;
    if (remaining === 0) return resolve([]);

    promises.forEach((p, i) => {
      Promise.resolve(p).then((value) => {   // wrap: items may be plain values
        results[i] = value;                  // preserve ORDER, not finish order
        if (--remaining === 0) resolve(results);
      }, reject);                            // first rejection wins
    });
  });
}` },
        { type: "p", text: "The four things graders look for: order preserved by index (not push), non-promise values handled via Promise.resolve, empty-array case, fail-fast rejection. Follow-ups: modify into allSettled (never reject, wrap outcomes) or race (resolve/reject on first settle)." },
      ]},
      { q: "Implement a promise-based retry with exponential backoff.", a: [
        { type: "code", lang: "js", code:
`async function retry(fn, { attempts = 3, base = 300 } = {}) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn(i);
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) {
        const delay = base * 2 ** i + Math.random() * 100;  // jitter
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }
  throw lastErr;
}` },
        { type: "p", text: "Senior notes: jitter prevents thundering herds; only retry idempotent/safe operations or transient errors (5xx/network, not 400); cap total time; combine with AbortSignal for cancellation." },
      ]},
      { q: "What is optional chaining / nullish coalescing and their gotchas?", a: "`a?.b` short-circuits to undefined when a is null/undefined (also a?.[k], fn?.()). `x ?? d` falls back only on null/undefined — unlike || which also swallows 0, '' and false. Gotchas: ?. doesn't guard against *undeclared* variables; overuse hides data-contract bugs — sometimes you *want* the throw; can't assign through it (a?.b = 1 is a syntax error)." },
      { q: "Explain generators vs async/await relationship.", a: "async/await is essentially generators + promises + an auto-runner: the function pauses at await (like yield) and the runtime resumes it when the promise settles. Before ES2017, libraries like co implemented async/await by driving generators that yielded promises. Generators remain useful for lazy sequences, infinite streams, and redux-saga-style effect systems; async generators (for await...of) combine both for async streams like paginated APIs." },
      { q: "What is a symbol and where is it used?", a: "A primitive guaranteed-unique value: Symbol('desc') !== Symbol('desc'). Uses: collision-free object keys (library metadata on user objects), well-known symbols customizing language behavior — Symbol.iterator (makes things for-of-able), Symbol.asyncIterator, Symbol.toPrimitive, Symbol.toStringTag. Symbol keys are skipped by JSON.stringify, for...in, and Object.keys — semi-hidden, not secure-private (getOwnPropertySymbols reveals them)." },
      { q: "How do ES6 classes differ from constructor functions under the hood?", a: "Mostly sugar over prototypes with real semantic differences: class bodies are strict mode; classes aren't hoisted usably (TDZ); methods are non-enumerable; calling a class without new throws; extends wires both the prototype chain and static inheritance; super is real syntax with no clean pre-class equivalent; private fields (#x) are genuinely private (not name-mangled). Property lookup remains pure prototype-chain walking." },
      { q: "Explain debounce vs throttle vs requestAnimationFrame for scroll handlers.", a: "Debounce fires after scrolling *stops* — right for 'user finished' actions (save scroll position). Throttle fires at a fixed max rate — right for continuous tracking with bounded cost. rAF-alignment (schedule work on next frame, skip if one is pending) is often the best for visual updates: exactly one update per rendered frame, auto-paused in background tabs. Also mention passive: true so the browser never waits on your handler to scroll." },
      { q: "What is tree shaking and what silently breaks it?", a: "Dead-code elimination powered by ESM's static imports/exports: the bundler builds a usage graph and drops unused exports. Breakers: CommonJS anywhere in the chain, side-effectful module top-levels (mark 'sideEffects': false), barrel files that import everything to re-export it, dynamic property access on namespace imports, and transpile configs converting ESM→CJS before the bundler sees it. Verify with a bundle analyzer, not faith." },
      { q: "Event capturing vs bubbling; stopPropagation vs preventDefault?", a: "Events travel capture phase (window→target), hit the target, then bubble back up (most listeners run here; addEventListener's third arg/capture opts into the way down). stopPropagation halts further travel (stopImmediatePropagation also stops same-node listeners); preventDefault cancels the browser's default action (navigation, form submit) but the event keeps propagating. Delegation relies on bubbling — and some events (focus, blur) don't bubble; use focusin/focusout." },
      { q: "How would you detect and fix a memory leak in an SPA?", a: "Reproduce: perform the suspect flow repeatedly; watch heap in Performance monitor — sawtooth that trends upward after GC = leak. Diagnose: heap snapshot before/after N iterations, diff by constructor, search 'Detached' for orphaned DOM; allocation timeline to find the allocating stack. Usual suspects in order: listeners on window/document never removed, setInterval without clear, subscriptions (store/websocket) without unsubscribe, module-level caches growing unbounded, closures pinning big arrays. Fix = pair every subscribe with cleanup (useEffect return, AbortController, WeakMap caches, LRU limits)." },
      { q: "Explain 'this' in the four invocation patterns with one example each.", a: [
        { type: "code", lang: "js", code:
`function who() { return this; }

// 1. Default: who() → globalThis (undefined in strict mode)
// 2. Implicit: obj.who() → obj
// 3. Explicit: who.call(x) / who.apply(x) / who.bind(x)() → x
// 4. Constructor: new Who() → the freshly created instance
// Arrow functions: none of the above — lexical this, frozen at definition.` },
      ]},
      { q: "What are labeled statements, and comma/void operators? (curveball tier)", a: "Rarely used but asked as depth probes. Labels let break/continue target an outer loop (outer: for(...) { inner: for(...) { break outer; } }). The comma operator evaluates left-to-right returning the last value (mostly seen in minified code and for-loop headers). void evaluates and returns undefined — void 0 as a safe undefined, javascript:void(0) legacy links. Knowing them signals you've read real-world weird code." },
    ]},

    { type: "h2", text: "Top JavaScript Questions — Rapid-fire Bank" },
    { type: "p", text: "A high-frequency bank drawn from the canonical [sudheerj/javascript-interview-questions](https://github.com/sudheerj/javascript-interview-questions) collection (1000+ questions), curated to the ones that actually recur in senior loops and answered at senior depth." },
    { type: "qa", items: [
      { q: "What are the possible ways to create objects in JavaScript?", a: "Object literal `{}` (the default), `Object.create(proto)` (explicit prototype), constructor functions with `new`, ES6 classes (sugar over constructors), factory functions returning literals (closure-based privacy), and `Object.assign`/spread for composition. Senior take: literals + factories for data, classes when you genuinely need shared methods and instanceof." },
      { q: "What is the difference between slice and splice?", a: "slice(start, end) returns a shallow **copy** — non-mutating, used everywhere immutability matters. splice(start, deleteCount, ...items) **mutates** in place, removing/inserting, and returns the removed items. In React code, splice on state is a bug; toSpliced() is the new non-mutating variant." },
      { q: "How do you compare Object and Map?", a: "Map: any key type (objects!), insertion-ordered iteration, .size, no prototype-key collisions, optimized for frequent add/delete. Object: string/symbol keys only, JSON-friendly, destructuring/spread ergonomics. Data keyed by unknown/dynamic values → Map; fixed-shape records → object." },
      { q: "What is a first-class function?", a: "Functions are values: assignable to variables, passable as arguments, returnable from functions, storable in structures. This single property enables callbacks, higher-order functions, closures, and functional composition — i.e., most of JavaScript's idioms." },
      { q: "What is a higher-order function?", a: "A function that takes a function and/or returns one: map/filter/reduce, debounce, memoize, middleware, HOCs. They abstract *patterns* of behavior (iteration, timing, caching) away from *specific* behavior." },
      { q: "What is a pure function?", a: "Same inputs → same output, zero side effects (no mutation, I/O, or reliance on external mutable state). Pure functions are trivially testable, memoizable, and parallelizable — why React render must be pure and why reducers are pure by contract." },
      { q: "What is an IIFE and why did it matter?", a: "Immediately Invoked Function Expression — `(function(){ … })()`. Pre-ES6 it was the only way to create private scope and avoid polluting globals (the module pattern). Today ES modules give file-level scope, so IIFEs survive mainly in generated bundles and quick script isolation." },
      { q: "What is the difference between let and var in a loop with closures?", a: "var: one function-scoped binding shared by all iterations — callbacks see the final value. let: a fresh binding per iteration — each closure captures its own. This is THE most-asked output question; the full trace is in the Closures section above." },
      { q: "What is memoization?", a: "Caching a pure function's results by argument key so repeat calls return instantly. Implementation and trade-offs (unbounded growth → LRU, object-key strategy) are in the Intermediate section; React's useMemo/memo apply the idea to renders." },
      { q: "What is the difference between == null and === null checks?", a: "`x == null` is the one idiomatic loose-equality use: true for both null and undefined, nothing else. `x === null` matches only null. For 'is it missing?', == null (or modern `x ?? fallback`) is cleaner than the double strict check." },
      { q: "What is the purpose of the Array.from method?", a: "Builds arrays from iterables and array-likes: `Array.from(nodeList)`, `Array.from({length: 5}, (_, i) => i * 2)` (the map callback avoids a second pass), `Array.from(new Set(arr))`. Spread `[...x]` covers iterables; Array.from additionally handles non-iterable array-likes (arguments, {length})." },
      { q: "How do you check if a key exists in an object?", a: "`'key' in obj` (includes prototype chain), `Object.hasOwn(obj, 'key')` (own properties — the modern hasOwnProperty), or `obj.key !== undefined` (fails for keys legitimately set to undefined). Default to Object.hasOwn." },
      { q: "What is the difference between for...in and for...of?", a: "for...in iterates enumerable **keys** (including inherited ones — the trap) and is meant for objects. for...of iterates **values** of any iterable (arrays, strings, Maps, Sets, NodeLists). For arrays, for...of or forEach; for...in on an array is a bug waiting (string indices, inherited props, order)." },
      { q: "What are template literals' lesser-known features?", a: "Beyond interpolation and multiline: **tagged templates** — a function receives the raw strings + values (`sql\\`SELECT…\\``, styled-components, i18n), and String.raw for unescaped backslashes. Tags are how libraries build safe DSLs on top of template syntax." },
      { q: "What is destructuring and its power features?", a: "Pattern-extracting values: `const {a, b: renamed = 5, ...rest} = obj`, array skipping `[, second]`, nested patterns, swap `[a, b] = [b, a]`, parameter destructuring with defaults `function f({limit = 10} = {})`. That last double-default pattern (destructure + whole-arg default) is the senior tell." },
      { q: "What is a polyfill vs a transpiler?", a: "Polyfill: runtime code implementing a missing API (Array.prototype.at for old browsers) — fixes *APIs*. Transpiler (Babel/SWC/esbuild): compile-time syntax conversion (optional chaining → ES5 equivalents) — fixes *syntax*. You typically need both, driven by browserslist targets; core-js is the standard polyfill source." },
      { q: "What is the difference between setTimeout, setImmediate, and process.nextTick?", a: "Browser: setTimeout(fn, 0) queues a macrotask (min ~1ms, 4ms nested). Node adds setImmediate (check phase, after I/O) and process.nextTick (before *any* other queue — even microtasks, can starve). Interview one-liner: nextTick > promise microtasks > timers/immediate, and setImmediate vs setTimeout(0) order after I/O callbacks favors setImmediate." },
      { q: "What is an event handler property vs addEventListener?", a: "el.onclick = fn holds exactly ONE handler (assignments overwrite) and mixes into HTML attributes. addEventListener stacks multiple handlers, supports options (once, passive, capture, signal for auto-removal via AbortController), and is the only way to listen on capture phase. Always addEventListener in app code." },
      { q: "What is the purpose of the new.target?", a: "Inside a function, new.target is the constructor when called with new, undefined otherwise — lets a function enforce or branch on construction: `if (!new.target) throw new Error('use new')`. Classes throw automatically; this is the manual mechanism." },
      { q: "What are getters and setters?", a: "Accessor properties: `get fullName() { … }` computes on read; `set fullName(v) { … }` intercepts writes. Uses: computed properties, validation, backward-compatible API changes (field → computed), and they're the primitive Vue 2 reactivity was built on (Object.defineProperty). Keep them cheap — property access shouldn't hide O(n) work." },
      { q: "What is the difference between Object.freeze, Object.seal, and const?", a: "const freezes the *binding*, not the value. Object.seal: no add/remove properties, existing ones writable. Object.freeze: no add/remove/write — but **shallow** (nested objects stay mutable; deep-freeze requires recursion). Freeze is dev-time protection, not security; strict mode makes violations throw instead of failing silently." },
      { q: "What is a WeakRef and FinalizationRegistry?", a: "WeakRef holds a reference that doesn't prevent GC (deref() may return undefined); FinalizationRegistry runs callbacks after objects are collected. Uses: caches that release under memory pressure. Senior caveat: GC timing is non-deterministic — never build program logic on finalizers; prefer WeakMap for the common metadata case." },
      { q: "How does JSON.stringify surprise people?", a: "Drops functions, undefined, and symbol values (in objects; null in arrays); Dates become ISO strings (won't round-trip); throws on cycles and BigInt; respects toJSON. The replacer/space params handle filtering and pretty-printing; the reviver on parse reverses transforms. For real cloning: structuredClone." },
      { q: "What is the module pattern vs revealing module pattern?", a: "Both use an IIFE + closure for privacy; the revealing variant defines everything privately and returns an object 'revealing' chosen references. Historically important, now expressed natively: ES modules where unexported = private. Worth knowing to read older codebases and to explain closures' practical value." },
      { q: "What is function composition?", a: "Combining small functions so the output of one feeds the next: `pipe(validate, normalize, save)`. Implementation is a reduce over the function list (code in the Coding Questions section). It's the functional alternative to intermediate variables and the mental model behind middleware chains and RxJS pipelines." },
      { q: "What is the arguments object and why do rest parameters replace it?", a: "An array-*like* of all passed arguments, available in non-arrow functions. Problems: not a real array (no map/filter without conversion), doesn't exist in arrows, links weirdly to parameters in sloppy mode. `...rest` gives a real array, works everywhere, and self-documents. arguments survives only in legacy code." },
      { q: "How do you detect the data type reliably?", a: "typeof for primitives (mind typeof null === 'object'); Array.isArray for arrays; instanceof for class instances (fails across realms/iframes); Object.prototype.toString.call(x) → '[object Date]' as the heavyweight fallback. Senior take: in app code prefer designing so you don't need runtime type sniffing — or use a schema validator (zod) at boundaries." },
      { q: "What is event.target vs event.currentTarget?", a: "target = the element where the event originated (deepest); currentTarget = the element whose listener is running now. In delegation, target is the clicked child, currentTarget the delegating ancestor — and `e.target.closest(selector)` bridges the two robustly." },
      { q: "What is the difference between preventDefault and return false?", a: "In addEventListener handlers, return false does **nothing** — you must call e.preventDefault() (and separately stopPropagation() if wanted). return false only works in old jQuery handlers (did both) and inline on* attributes. A classic 'have you actually used this' filter question." },
      { q: "What are async iterators / for await...of?", a: "The async twin of iteration: objects with [Symbol.asyncIterator] yield promises; `for await (const page of fetchPages())` consumes them sequentially. Perfect for paginated APIs, streams (fetch body streams are async iterable), and line-by-line file reading in Node. Async generators (`async function*`) are the easy way to produce them." },
      { q: "What is optional chaining's short-circuit scope?", a: "When `a?.b` hits null/undefined, the **entire chain** after it short-circuits — `a?.b.c.d()` won't throw even though only the first link used ?.. It returns undefined for the whole expression. It does not catch errors thrown by called functions, and can't be used on the left of an assignment." },
      { q: "How does 'use strict' change behavior?", a: "Assignments to undeclared variables throw (no accidental globals); this is undefined in plain function calls; silent failures become errors (writing to frozen/read-only props); duplicate params banned; with banned. Modules and class bodies are strict automatically — which is why 'why does this differ in my module?' questions usually resolve to strict mode." },
      { q: "What is a Blob, File, and ArrayBuffer?", a: "ArrayBuffer: raw fixed-length binary memory, viewed through TypedArrays/DataView. Blob: immutable binary chunk with a MIME type (URL.createObjectURL for previews/downloads). File: a Blob with name/lastModified — what file inputs and drag-drop give you. FileReader/blob.arrayBuffer()/blob.text() convert between them; fetch bodies accept and produce all three." },
      { q: "What is the Intl API and why should you reach for it first?", a: "Built-in internationalization: Intl.NumberFormat (currency, units, compact '1.2M'), Intl.DateTimeFormat (locale/timezone-correct dates), RelativeTimeFormat ('3 days ago'), Collator (locale-aware sort), ListFormat, PluralRules, Segmenter (grapheme-safe string ops). It deletes moment.js/numeral.js from your bundle — a performance answer disguised as an i18n answer." },
      { q: "What is the difference between innerHTML += and appendChild in a loop?", a: "innerHTML += re-serializes and re-parses the ENTIRE container every iteration (O(n²)), destroying existing listeners and state. appendChild/append adds incrementally; a DocumentFragment batches into one layout-triggering insert. This question tests whether you understand innerHTML is a serialization round-trip, not a list push." },
      { q: "How can tagged template literals improve security?", a: "A tag function (e.g. an `html` tag) receives the literal strings and the interpolated values separately, so it can escape/sanitize every interpolation before joining — safe-by-construction templating, the technique behind lit-html. Contrast with naive string concatenation into innerHTML, which is the XSS anti-pattern." },
      { q: "What is globalThis?", a: "The standard cross-environment global object reference — window (browser), self (workers), global (Node) unified. Needed for isomorphic libraries; also the honest answer to 'what is the global object?' in 2026." },
      { q: "What is the comma between var declarations vs the comma operator?", a: "In `let a = 1, b = 2` the comma separates declarations. The comma *operator* `(a, b)` evaluates both, returns the last — seen in minified code and rarely-justified one-liners. Distinguishing them shows parser-level reading ability, which is exactly why it gets asked." },
      { q: "How do you make an object iterable?", a: [
        { type: "code", lang: "js", code:
`const range = {
  from: 1, to: 5,
  [Symbol.iterator]() {
    let cur = this.from, last = this.to;
    return { next: () => cur <= last
      ? { value: cur++, done: false }
      : { value: undefined, done: true } };
  },
};
[...range];            // [1,2,3,4,5]
// Or the concise way — a generator method:
// *[Symbol.iterator]() { for (let i = this.from; i <= this.to; i++) yield i; }` },
      ]},
      { q: "What is a thunk?", a: "A function wrapping a computation to delay it: `() => fetch(url)` instead of the fetch itself. Passing thunks lets the receiver decide *when/whether* to execute — the idea behind redux-thunk (dispatching functions instead of plain actions), lazy evaluation, and React's lazy(() => import(...))." },
      { q: "What is the output order of: promise chains vs await in the same function?", a: "They're equivalent at the microtask level — `await x` is sugar over .then; each await resumes as a microtask. Interleavings across two async functions follow queue order: each await yields, letting the other function's next step run. The reliable technique for any ordering question: sync-to-completion first, then drain microtasks FIFO, then one macrotask — trace it on paper." },
      { q: "How do you cancel a promise?", a: "Promises aren't cancellable — you cancel the underlying *operation* via AbortController (fetch, addEventListener, and many libs accept signal), or race against a cancellation promise, or flag-check in the consumer ('latest wins'). Saying 'promises can't be cancelled, but here are the three patterns' is precisely the expected senior answer." },
      { q: "What is requestIdleCallback vs requestAnimationFrame?", a: "rAF: run before the next paint — visual updates, measurements, animation steps (~60/s, paused in background tabs). rIC: run when the browser is idle, with a deadline object — prefetching, analytics, index building (this site builds its search index in rIC). Neither is for critical-path logic; both need fallbacks/timeouts." },
      { q: "What is the Notification / Clipboard / Geolocation permission model?", a: "Powerful APIs are gated: secure context (HTTPS) + explicit user permission, usually requiring a user gesture to prompt. navigator.permissions.query lets you check state before prompting. UX rule interviewers like: never prompt on load — ask in context after demonstrating value, and design for denial." },
      { q: "How does the spread operator differ between arrays, objects, and function calls?", a: "Arrays/calls: spreads any *iterable*, element-by-element. Object spread: copies own enumerable properties of *any* object (iterability irrelevant), later keys winning — the standard immutable-update idiom. Both are shallow; both trigger getters. Rest is spread's mirror in destructuring/params." },
      { q: "What is a race condition in frontend code — concrete example?", a: "Two async operations whose completion order changes the outcome: fast-typing search where an older, slower response overwrites the newest results. Fixes: AbortController (kill the stale request), sequence tokens (apply only latest), or single-flight queues for writes. Full pattern in the Real-world Example above — expect this in every senior loop." },
      { q: "What is the difference between microbundle-era UMD and ESM distribution?", a: "UMD: one file detecting CommonJS/AMD/globals at runtime — works everywhere, tree-shakes nowhere. ESM: static imports enabling shaking and browser-native loading. Modern packages ship both via package.json 'exports' with import/require conditions; 'why is my bundle huge' often ends at a dependency shipping only UMD/CJS." },
      { q: "How do you deep-watch object changes?", a: "Proxy with recursive wrapping (traps get/set/deleteProperty; wrap returned objects lazily) — Vue 3's approach, sketched in the Proxy section above. Alternatives: immutable updates + reference comparison (React's approach — change detection by identity), or explicit setters/events. Object.observe is dead; polling snapshots is the desperation option." },
      { q: "What is hoisting order between functions and variables with the same name?", a: "Function declarations hoist above var declarations; a var with the same name is ignored *as a declaration* but its later **assignment** overwrites the function. So the identifier is the function until the assignment line executes. Yes, it's asked; tracing it correctly is the point." },
      { q: "What are the ways to empty an array, and their differences?", a: "arr.length = 0 (mutates in place — all references see empty); arr.splice(0) (mutates, returns removed); arr = [] (rebinds — other references keep the OLD contents, and it fails on const). The reference-vs-binding distinction is what's actually being tested." },
      { q: "What is the event loop's relationship to rendering?", a: "Rendering (style → layout → paint) happens between tasks, after microtasks, at the display's refresh cadence — so one long task or an endless microtask chain blocks paint entirely. rAF callbacks run just before that render step. This mental model explains jank, why setTimeout(0) chunking unblocks the UI, and when DOM reads force sync layout." },
    ]},

    { type: "h2", text: "Output-based Questions" },
    { type: "qa", items: [
      { q: "console.log([1,2,3] + [4,5,6]) → ?", a: "'1,2,34,5,6'. The + operator can't add arrays, so both coerce to primitives via toString → '1,2,3' + '4,5,6' → string concatenation. Same family: [] + [] = '', [] + {} = '[object Object]', {} + [] at a REPL = 0 (the {} parses as a block!)." },
      { q: "console.log(0.1 + 0.2 === 0.3) → ?", a: "false — IEEE-754 doubles can't represent 0.1 or 0.2 exactly; the sum is 0.30000000000000004. Compare with an epsilon: Math.abs(a-b) < Number.EPSILON, work in integer cents for money, or use BigInt/decimal libraries. Every language with binary floats shares this — it's not a JS bug." },
      { q: "let x = { a: 1 }; const y = x; y.a = 2; y = {}; — what happens?", a: "x.a is now 2 — x and y reference the same heap object, so mutation through either is visible to both. The final line throws TypeError: const forbids **rebinding** y, but never prevented mutating the object it points to. Reference vs binding is the whole question." },
      { q: "console.log('5' - 3, '5' + 3) → ?", a: "2 and '53'. Minus only means numeric subtraction, so '5' coerces to 5. Plus prefers string concatenation when either operand is a string. Related: '5' * '2' = 10, true + 1 = 2, null + 1 = 1, undefined + 1 = NaN." },
      { q: "const {a, b = 5, c: renamed, ...rest} = {a: 1, c: 3, d: 4} → values?", a: "a=1; b=5 (default applies because b is undefined); renamed=3 (c extracted under a new name — there is no variable c); rest={d:4}. Add nested + default patterns ({x: {y = 2} = {}}) and you've covered 90% of destructuring questions." },
      { q: "function f() { return\\n {ok: true} } — what does f() return?", a: "undefined. ASI (automatic semicolon insertion) puts a semicolon right after `return` because of the line break; the object literal below becomes an unreachable block. This is THE argument for keeping the value on the return line (or wrapping in parens) — and a favorite trick question." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Users type fast in search and results from an OLD query overwrite the new ones. Fix it.", a: "A race condition — responses arrive out of order. Best fix: AbortController — abort the previous fetch before each new one, and ignore AbortErrors. Alternative: a request-sequence counter or 'latest wins' token compared before applying results. In React: the useEffect cleanup aborts; with React Query this is handled for you. Add debounce to reduce request volume, but debounce alone does NOT fix ordering." },
      { q: "A dashboard tab gets slower the longer it stays open. Where do you look?", a: "Classic slow leak + accumulating work. Check: intervals/polling loops stacking up (navigations that re-subscribe without cleanup), event listeners accumulating on window/document, websocket handlers appended repeatedly, growing arrays/Maps used as caches, and DOM node count climbing (Performance monitor). Heap snapshots diffed over time confirm. The fix is always the same shape: every subscription/timer/listener gets a paired teardown on unmount or re-init." },
      { q: "You must render a 50,000-row list. Options and trade-offs?", a: "Never render 50k nodes. (1) **Virtualization** (react-window / manual: render only visible rows in a spacer container) — the standard answer; constant DOM size, tricky with variable heights. (2) Pagination — simplest, changes UX. (3) Infinite scroll + windowing combined for feeds. Also: content-visibility: auto as a CSS-level assist, Web Worker for filtering/sorting the data so the main thread only renders, and keyed row recycling. Follow-up they want: how virtualization works — scroll offset → visible index range → absolutely-positioned slice." },
      { q: "A third-party script freezes your page for 800ms on load. What can you do?", a: "Load it async/defer so it doesn't block parsing; delay until idle (requestIdleCallback) or until consent/interaction if it's analytics/chat; move it off the main thread with a web worker proxy (Partytown-style) if compatible; sandbox in an iframe if it's a widget; and set a performance budget + Long Tasks monitoring so regressions surface. If contractually stuck with it, isolate its damage — don't let your LCP resources compete with it (fetchpriority, preload)." },
      { q: "fetch works in dev but fails in prod with 'blocked by CORS policy'. Explain and fix.", a: "The browser blocks cross-origin responses unless the SERVER opts in via Access-Control-Allow-Origin (dev worked because of a proxy or same origin). Fixes: correct CORS headers server-side (specific origin — not * if credentials are used, plus allowed methods/headers for preflighted requests), or route through your own backend/BFF proxy. Know the preflight trigger list (non-simple methods/headers, JSON content-type) and that the error is a browser security feature — curl/Postman succeeding proves nothing about CORS." },
    ]},

    { type: "h2", text: "Machine Coding Warm-ups" },
    { type: "qa", items: [
      { q: "Implement an EventEmitter (on, off, once, emit).", tag: "medium", a: [
        { type: "code", lang: "js", code:
`class EventEmitter {
  #listeners = new Map();            // event → Set<fn>

  on(event, fn) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(fn);
    return () => this.off(event, fn);      // unsubscribe handle
  }

  off(event, fn) { this.#listeners.get(event)?.delete(fn); }

  once(event, fn) {
    const wrap = (...args) => { this.off(event, wrap); fn(...args); };
    this.on(event, wrap);
  }

  emit(event, ...args) {
    // copy so handlers that unsubscribe during emit don't skip others
    [...(this.#listeners.get(event) ?? [])].forEach((fn) => fn(...args));
  }
}` },
        { type: "p", text: "Details that score: Set prevents duplicate handlers, on() returns an unsubscriber, once wraps and self-removes, emit iterates a copy. This pattern is pub/sub — the base of every state library." },
      ]},
      { q: "Implement deepEqual(a, b).", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function deepEqual(a, b) {
  if (Object.is(a, b)) return true;                 // handles NaN, -0
  if (typeof a !== "object" || typeof b !== "object" || !a || !b)
    return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;

  return keysA.every(
    (k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k])
  );
}` },
        { type: "p", text: "Mention the extensions you'd add for production: cycle detection with a WeakSet, Date/RegExp/Map/Set handling, and that this is what React's shallowEqual deliberately does NOT do (one level only, for speed)." },
      ]},
      { q: "Implement promisePool(tasks, limit) — run async tasks with bounded concurrency.", tag: "hard", a: [
        { type: "code", lang: "js", code:
`async function promisePool(tasks, limit) {
  const results = new Array(tasks.length);
  let next = 0;

  async function worker() {
    while (next < tasks.length) {
      const i = next++;                  // claim an index (single-threaded: safe)
      results[i] = await tasks[i]();
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, worker)
  );
  return results;
}` },
        { type: "p", text: "The elegant model: spawn `limit` workers that pull from a shared cursor until exhausted. Real uses: batched uploads, API rate limits, image preloading. Extensions: error strategy (fail-fast vs collect), AbortSignal, a queue that accepts tasks over time (that's p-limit)." },
      ]},
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Reciting definitions without a usage story — every concept here needs a 'where I used it'.",
      "await in a loop for independent operations (sequential when parallel was free — Promise.all).",
      "Forgetting fetch doesn't reject on HTTP errors, or omitting .catch/unhandledrejection handling.",
      "Arrow functions as object/prototype methods (broken this).",
      "Mutating shared objects assuming const or spread protected you (shallow!).",
      "Debounce/throttle implementations that lose this/args or can't be cancelled.",
      "Adding listeners/intervals without symmetric cleanup — the SPA leak factory.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "const by default; modules over globals; small pure functions where possible.",
      "Model async with promises end-to-end; parallelize independent awaits; abort what you replace.",
      "Structure code so every subscribe/listen/setInterval visibly returns/keeps its cleanup.",
      "Prefer platform data structures (Map/Set) and platform APIs (AbortController, structuredClone) over utility-lib habits.",
      "Write the classics (debounce, memoize, Promise.all, EventEmitter) from memory until they're muscle memory — they anchor half the interview.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "The JavaScript bar: mechanics (hoisting/TDZ, closures, this precedence, prototype chain), the event loop with microtask/macrotask ordering you can trace on paper, promises + async/await including combinators and race conditions, the utility patterns (debounce/throttle/curry/memoize) implementable from scratch, collections (Map/Set/Weak*), modules + tree shaking, GC + leak hunting, and DOM patterns (delegation, batching). Master this section and the React one becomes 'applied JavaScript'." },
  ],
};
