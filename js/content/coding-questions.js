export default {
  id: "coding-questions",
  title: "Coding Questions",
  description:
    "Easy → medium → hard problems with solutions, explanations, and complexity — the JS coding round, end to end.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Frontend coding rounds lean on **practical JS** — array/string manipulation, async orchestration, and the utility classics — more than LeetCode graph theory. For every problem: talk before coding, state complexity unprompted, test with an edge case aloud. The utility classics (debounce, memoize, Promise.all, EventEmitter, deepEqual, promisePool) live in the [JavaScript](#/javascript) section; machine-coding widgets in [Machine Coding](#/machine-coding)." },

    { type: "h2", text: "Easy" },
    { type: "qa", items: [
      { q: "Reverse a string / check palindrome", tag: "easy", a: [
        { type: "code", lang: "js", code:
`const reverse = (s) => [...s].reverse().join("");
// [...s] over s.split("") — spread respects unicode surrogate pairs

function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let i = 0, j = clean.length - 1;
  while (i < j) {
    if (clean[i++] !== clean[j--]) return false;
  }
  return true;
}` },
        { type: "p", text: "Two pointers beat reverse-and-compare by avoiding the extra allocation and enabling early exit. **Time O(n), space O(1)** beyond the cleaned copy. Edge cases to say: empty string (true), unicode, punctuation policy." },
      ]},
      { q: "Find duplicates / remove duplicates in an array", tag: "easy", a: [
        { type: "code", lang: "js", code:
`const unique = (arr) => [...new Set(arr)];

function findDuplicates(arr) {
  const seen = new Set(), dups = new Set();
  for (const x of arr) (seen.has(x) ? dups : seen).add(x);
  return [...dups];
}` },
        { type: "p", text: "Set gives O(1) membership → **O(n) time, O(n) space**, versus the naive nested-loop O(n²). Note Set uses SameValueZero (NaN equals NaN; objects by reference — mention if asked about object arrays: key by JSON or an id field)." },
      ]},
      { q: "FizzBuzz without ugly if-chains", tag: "easy", a: [
        { type: "code", lang: "js", code:
`for (let i = 1; i <= 100; i++) {
  const out = (i % 3 ? "" : "Fizz") + (i % 5 ? "" : "Buzz");
  console.log(out || i);
}` },
        { type: "p", text: "String composition scales to FizzBuzzJazz without new branches — the point of the question is spotting that. O(n)." },
      ]},
      { q: "Count character frequency / first non-repeating character", tag: "easy", a: [
        { type: "code", lang: "js", code:
`function firstUnique(s) {
  const freq = new Map();
  for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  for (const ch of s) if (freq.get(ch) === 1) return ch;
  return null;
}` },
        { type: "p", text: "Two passes with a Map — **O(n) time, O(k) space** (k = alphabet). The frequency-map pattern also solves anagram checks (compare maps) and 'most common element'." },
      ]},
      { q: "Chunk an array into groups of size n", tag: "easy", a: [
        { type: "code", lang: "js", code:
`function chunk(arr, size) {
  if (size < 1) throw new RangeError("size must be >= 1");
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}
chunk([1,2,3,4,5], 2);  // [[1,2],[3,4],[5]]` },
        { type: "p", text: "Index-stepping beats splice-in-a-loop (which mutates and is O(n²)). **O(n)**. Edge cases: size > length (one chunk), empty array, invalid size." },
      ]},
    ]},

    { type: "h2", text: "Medium" },
    { type: "qa", items: [
      { q: "Flatten a deeply nested object into dot-paths", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function flattenObj(obj, prefix = "", out = {}) {
  for (const [key, val] of Object.entries(obj)) {
    const path = prefix ? prefix + "." + key : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      flattenObj(val, path, out);
    } else {
      out[path] = val;
    }
  }
  return out;
}
// { a: { b: 1, c: [2] } } → { "a.b": 1, "a.c": [2] }` },
        { type: "p", text: "DFS with a path accumulator — **O(n) over all keys**. Discuss the policy calls: arrays (kept vs indexed paths a.c.0), null (typeof null === 'object' — guarded), cycles (add a WeakSet if input is untrusted). The inverse (unflatten) is a common follow-up: split paths and rebuild." },
      ]},
      { q: "Implement groupBy(arr, keyFn)", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function groupBy(arr, keyFn) {
  const groups = new Map();
  for (const item of arr) {
    const key = keyFn(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}
groupBy(users, (u) => u.role);   // Map { admin → […], user → […] }` },
        { type: "p", text: "**O(n)**. Map over object avoids prototype-key collisions and keeps any key type. Mention the platform catch-up: Object.groupBy/Map.groupBy now exist — knowing both the implementation and the built-in is the ideal answer." },
      ]},
      { q: "Two Sum — return indices of the pair summing to target", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function twoSum(nums, target) {
  const seen = new Map();               // value → index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}` },
        { type: "p", text: "One pass with a complement map: **O(n) time, O(n) space** vs O(n²) brute force. The 'check before insert' order handles duplicates correctly (e.g. [3,3], 6). This complement-lookup pattern generalizes to many pair problems." },
      ]},
      { q: "Longest substring without repeating characters", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= start) {
      start = lastSeen.get(ch) + 1;     // jump past the repeat
    }
    lastSeen.set(ch, i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}
// "abcabcbb" → 3 ("abc")` },
        { type: "p", text: "**Sliding window** — the highest-yield interview pattern: a moving [start, i] window that stays valid, with a Map jumping start past repeats. **O(n) time, O(k) space**. Walk an example aloud; off-by-ones live in the `>= start` check." },
      ]},
      { q: "Implement getByPath(obj, 'a.b[0].c', fallback) — lodash get", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function get(obj, path, fallback) {
  const keys = Array.isArray(path)
    ? path
    : path.replace(/\\[(\\d+)\\]/g, ".$1").split(".");

  let cur = obj;
  for (const key of keys) {
    if (cur == null) return fallback;
    cur = cur[key];
  }
  return cur === undefined ? fallback : cur;
}` },
        { type: "p", text: "Normalize bracket syntax to dots, walk with null-safe steps — **O(depth)**. Edge cases graders poke: null mid-path, value that IS undefined vs missing, array indices, empty path. Real-world relevance: safe API-response access (though optional chaining covers static paths)." },
      ]},
      { q: "Serialize/deserialize query strings (parseQS / stringifyQS)", tag: "medium", a: [
        { type: "code", lang: "js", code:
`function parseQS(qs) {
  const params = {};
  for (const [k, v] of new URLSearchParams(qs)) {
    if (k in params) {
      params[k] = [].concat(params[k], v);   // repeated key → array
    } else {
      params[k] = v;
    }
  }
  return params;
}

function stringifyQS(obj) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    for (const item of [].concat(v)) sp.append(k, item);
  }
  return sp.toString();
}` },
        { type: "p", text: "Lead with URLSearchParams (encoding handled correctly — the hard part), add the repeated-key policy yourself. If told 'no URLSearchParams', split on & and =, decodeURIComponent each side, and mention + vs %20. **O(n)**." },
      ]},
      { q: "Implement pipe/compose for async functions", tag: "medium", a: [
        { type: "code", lang: "js", code:
`const pipeAsync = (...fns) => (input) =>
  fns.reduce(
    (acc, fn) => acc.then(fn),
    Promise.resolve(input)
  );

const handler = pipeAsync(validate, enrich, save, format);
await handler(payload);   // each step awaits the previous` },
        { type: "p", text: "Reduce over a promise chain — sync and async steps compose transparently since .then wraps returns. An early throw skips remaining steps to the caller's catch (middleware semantics). Sequential by design — **O(steps)** round trips; contrast with Promise.all for independent work." },
      ]},
    ]},

    { type: "h2", text: "Hard" },
    { type: "qa", items: [
      { q: "LRU Cache with O(1) get and put", tag: "hard", a: [
        { type: "code", lang: "js", code:
`class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();          // Map preserves insertion order!
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);          // re-insert = move to "most recent"
    this.map.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value;  // first = LRU
      this.map.delete(oldest);
    }
  }
}` },
        { type: "p", text: "JS's ordered Map makes the classic doubly-linked-list + hashmap design unnecessary: delete+set moves an entry to the tail, first key is the LRU — all **O(1)**. Say that you know the textbook design and why Map replaces it here. Real-world tie-in: memoize caches, HTTP caches, the autocomplete cache from Machine Coding." },
      ]},
      { q: "Deep clone with cycle handling (structuredClone from scratch)", tag: "hard", a: [
        { type: "code", lang: "js", code:
`function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);        // cycle!

  let clone;
  if (Array.isArray(value)) clone = [];
  else if (value instanceof Date) return new Date(value);
  else if (value instanceof Map) {
    clone = new Map();
    seen.set(value, clone);
    for (const [k, v] of value)
      clone.set(deepClone(k, seen), deepClone(v, seen));
    return clone;
  }
  else if (value instanceof Set) {
    clone = new Set();
    seen.set(value, clone);
    for (const v of value) clone.add(deepClone(v, seen));
    return clone;
  }
  else clone = Object.create(Object.getPrototypeOf(value));

  seen.set(value, clone);
  for (const key of Reflect.ownKeys(value)) {
    clone[key] = deepClone(value[key], seen);
  }
  return clone;
}` },
        { type: "p", text: "The graded parts: **WeakMap for cycles** (and shared references — cloned once, not duplicated), special-casing Date/Map/Set, prototype preservation, symbol keys via Reflect.ownKeys. **O(n) nodes**. State the limits like a senior: functions/DOM nodes aren't clonable; in production use structuredClone." },
      ]},
      { q: "Flatten an array iteratively (no recursion — stack overflow safe)", tag: "hard", a: [
        { type: "code", lang: "js", code:
`function flattenIterative(arr) {
  const stack = [...arr];
  const out = [];
  while (stack.length) {
    const item = stack.pop();
    if (Array.isArray(item)) stack.push(...item);
    else out.push(item);
  }
  return out.reverse();     // pop() reversed the order
}` },
        { type: "p", text: "The follow-up to recursive flat: recursion depth = nesting depth, which can overflow the call stack; an explicit stack is bounded only by memory. **O(n) total elements**. The reverse() at the end (or unshift-avoidance) is the detail that shows you traced the order." },
      ]},
      { q: "Schedule tasks with dependencies (topological order) — build pipeline style", tag: "hard", a: [
        { type: "code", lang: "js", code:
`// tasks: { build: ["lint", "test"], lint: [], test: ["lint"] }
function topoSort(tasks) {
  const indegree = new Map(), graph = new Map();
  for (const [task, deps] of Object.entries(tasks)) {
    indegree.set(task, deps.length);
    for (const d of deps) {
      if (!graph.has(d)) graph.set(d, []);
      graph.get(d).push(task);           // d unblocks task
    }
  }

  const queue = [...indegree].filter(([, n]) => n === 0).map(([t]) => t);
  const order = [];
  while (queue.length) {
    const t = queue.shift();
    order.push(t);
    for (const next of graph.get(t) ?? []) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }

  if (order.length !== Object.keys(tasks).length)
    throw new Error("Cycle detected");
  return order;   // ["lint", "test", "build"]
}` },
        { type: "p", text: "Kahn's algorithm — **O(V+E)**. The one graph algorithm frontend interviews actually use, because it IS how bundlers order modules, task runners order jobs, and forms resolve dependent fields. The cycle check via count mismatch is the part candidates forget. Async follow-up: run each level's ready tasks with Promise.all (combine with promisePool from the JS section)." },
      ]},
      { q: "Virtual DOM diff — render(vnode) and a minimal patch", tag: "hard", a: [
        { type: "code", lang: "js", code:
`// vnode: { type: "div", props: { class: "x" }, children: [vnode|string] }
function render(vnode) {
  if (typeof vnode === "string") return document.createTextNode(vnode);
  const el = document.createElement(vnode.type);
  for (const [k, v] of Object.entries(vnode.props ?? {})) {
    k.startsWith("on")
      ? el.addEventListener(k.slice(2).toLowerCase(), v)
      : el.setAttribute(k, v);
  }
  (vnode.children ?? []).forEach((c) => el.appendChild(render(c)));
  return el;
}

function patch(parent, oldV, newV, index = 0) {
  const el = parent.childNodes[index];
  if (oldV == null) return parent.appendChild(render(newV));   // mount
  if (newV == null) return el.remove();                        // unmount
  if (changed(oldV, newV))
    return parent.replaceChild(render(newV), el);              // replace
  if (typeof newV !== "string") {                              // recurse
    const len = Math.max(oldV.children.length, newV.children.length);
    for (let i = len - 1; i >= 0; i--)
      patch(el, oldV.children[i], newV.children[i], i);
  }
}

const changed = (a, b) =>
  typeof a !== typeof b ||
  (typeof a === "string" && a !== b) ||
  a.type !== b.type;` },
        { type: "p", text: "A ~40-line React-in-miniature: same-type → recurse, different-type → replace subtree — exactly the reconciliation heuristics from the React section, now demonstrated. Discuss what's missing for real React: keys for list moves, prop diffing instead of replace, batching, components/state. This question is the bridge between 'uses React' and 'understands React'." },
      ]},
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Coding silently, then explaining — narrate the approach BEFORE the first line.",
      "Not stating complexity unprompted, or hand-waving 'it's fast'.",
      "Mutating inputs (sort() in place, splice in loops) without flagging it.",
      "Skipping the dry run — trace one example aloud; off-by-ones die there.",
      "Jumping to the optimal solution silently: state brute force + its complexity, THEN improve.",
      "Forgetting the null/empty/single-element cases that take 10 seconds to handle.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Pattern recognition beats memorization: frequency map, two pointers, sliding window, complement lookup, stack-instead-of-recursion, BFS/topo — most frontend rounds draw from these six.",
      "Use the platform: Map/Set, URLSearchParams, structuredClone, Intl — then show you could build them.",
      "Write testable pure functions; invite the interviewer to pick the next edge case.",
      "Time/space for every solution, including the rejected brute force.",
      "Practice typing the utility classics cold — they anchor confidence for the harder ones.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "The coding round distills to six patterns applied through practical problems, plus the utility classics from the JavaScript section. Easy questions test fluency, mediums test patterns (sliding window, maps, safe traversal), hards test composition (LRU via ordered Map, cycle-safe cloning, topo sort, mini-VDOM). Narrate, state complexity, dry-run — the process is graded as much as the code." },
  ],
};
