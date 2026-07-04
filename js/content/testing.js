export default {
  id: "testing",
  title: "Functional Testing",
  description:
    "Test strategy, manual testing vocabulary, Jest, React Testing Library, Cypress, Playwright — what to test, where, and why.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Testing interviews rarely ask 'write a test' — they ask **strategy**: what do you test at which level, how do you keep tests from becoming a maintenance tax, and what does 'confidence' mean? The winning stance: tests exist to let you deploy on Friday; optimize for confidence per maintenance-hour, and test behavior, not implementation." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Manual testing vocabulary" },
    { type: "table", headers: ["Term", "Meaning"], rows: [
      ["Test case", "Preconditions + steps + expected result for one behavior"],
      ["Smoke testing", "Fast 'does it even start' pass on critical paths after a build/deploy — go/no-go"],
      ["Sanity testing", "Narrow check that a specific fix/feature works before deeper testing"],
      ["Regression testing", "Re-verifying existing behavior after changes — the #1 automation target"],
      ["Exploratory testing", "Unscripted, experience-guided hunting — finds what scripts don't"],
      ["UAT", "Business/users validate it solves the real problem"],
    ]},
    { type: "h3", text: "The testing pyramid (and trophy)" },
    { type: "list", items: [
      "**Pyramid**: many unit tests (fast, isolated) → fewer integration tests → few E2E tests (slow, flaky, expensive). Each level up costs more per test but proves more per test.",
      "**Testing Trophy** (Kent C. Dodds, the frontend-flavored take): static analysis (TypeScript/ESLint) at the base, then a *big integration layer* — component tests with RTL + mocked network — as the sweet spot, some unit for pure logic, a thin E2E crown for critical journeys.",
      "The quote to deploy: 'The more your tests resemble the way your software is used, the more confidence they give you.'",
    ]},
    { type: "h3", text: "Unit vs integration vs E2E" },
    { type: "table", headers: ["Level", "Scope", "Frontend example", "Speed/flakiness"], rows: [
      ["Unit", "One function/module, deps mocked", "formatPrice(), validateEmail(), a reducer", "ms / none"],
      ["Integration", "Several units together, real DOM, mocked network", "Component + hooks + context render, user flows via RTL + MSW", "tens of ms / low"],
      ["E2E", "Real browser, real (or staged) backend", "Signup → checkout in Playwright", "seconds / needs discipline"],
    ]},

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Jest (and Vitest) essentials" },
    { type: "code", lang: "js", code:
`describe("cart", () => {
  beforeEach(() => vi.clearAllMocks());       // jest.* / vi.* — same API shape

  it("applies percentage discounts", () => {
    expect(total([{ price: 100 }], { pct: 10 })).toBe(90);
  });

  it("retries failed sync", async () => {
    const send = vi.fn()
      .mockRejectedValueOnce(new Error("net"))
      .mockResolvedValueOnce({ ok: true });

    await syncCart(send);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("debounces saves", () => {
    vi.useFakeTimers();                        // control time!
    const save = vi.fn();
    const debounced = debounce(save, 300);
    debounced(); debounced();
    vi.advanceTimersByTime(300);
    expect(save).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});` },
    { type: "list", items: [
      "Know the mock trio: **mock functions** (vi.fn), **spies** (vi.spyOn — wrap real methods, restorable), **module mocks** (vi.mock — replace imports). Prefer the smallest tool; module-mocking everything couples tests to structure.",
      "**Fake timers** for debounce/throttle/polling; **async matchers** (resolves/rejects), findBy queries for async DOM.",
      "Snapshot tests: cheap but low-signal for UI (giant snapshots get rubber-stamped) — fine for small serializable outputs (error objects, config). Saying this nuance beats 'snapshots bad'.",
      "Vitest is the modern default in Vite ecosystems — Jest-compatible API, ESM-native, faster. Interviews treat them as interchangeable.",
    ]},
    { type: "h3", text: "React Testing Library" },
    { type: "code", lang: "js", code:
`test("user can search and pick a result", async () => {
  const user = userEvent.setup();
  render(<CitySearch onPick={onPick} />, { wrapper: Providers });

  await user.type(screen.getByRole("combobox", { name: /city/i }), "ber");

  // findBy* awaits appearance — no manual waits
  await user.click(await screen.findByRole("option", { name: /berlin/i }));

  expect(onPick).toHaveBeenCalledWith({ id: "ber-1", name: "Berlin" });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();  // absence
});` },
    { type: "list", items: [
      "Query priority = accessibility priority: **getByRole (with name) > getByLabelText > getByText > getByTestId** (escape hatch). If you can't query by role, your component probably has an a11y problem — the two audits are the same audit.",
      "get* throws if missing; query* returns null (assert absence); find* is async. userEvent over fireEvent — it simulates real event sequences (focus, keydown, input…).",
      "Mock at the **network boundary with MSW** (service worker/node interceptor): tests exercise your real fetching/caching code; switching axios→fetch breaks nothing. Mocking your own api module is the coupled alternative.",
      "What NOT to assert: state values, instance methods, called-with-internal-props — implementation details that make refactors red without behavior changes.",
    ]},
    { type: "h3", text: "Cypress vs Playwright" },
    { type: "table", headers: ["", "Cypress", "Playwright"], rows: [
      ["Architecture", "Runs IN the browser alongside the app", "Drives browsers via DevTools protocol from Node"],
      ["Browsers", "Chromium-family, Firefox, WebKit(experimental)", "Chromium, Firefox, WebKit — real cross-engine"],
      ["Parallelism", "Paid dashboard (or DIY)", "Free, built-in, sharded"],
      ["Multi-tab / iframes / origins", "Historically limited", "First-class"],
      ["DX", "Beloved interactive runner, time-travel", "Trace viewer, codegen, UI mode — has caught up"],
      ["Trend", "Established suites", "Default for new projects (this is the safe interview take)"],
    ]},
    { type: "code", lang: "js", title: "Playwright: the shape of a good E2E test", code:
`test("checkout happy path", async ({ page }) => {
  await page.goto("/products/keyboard");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Cart (1)" }).click();
  await page.getByRole("button", { name: "Checkout" }).click();

  await page.getByLabel("Card number").fill("4242 4242 4242 4242");
  await page.getByRole("button", { name: "Pay now" }).click();

  // Web-first assertions auto-retry until timeout — no sleep() ever
  await expect(page.getByRole("heading", { name: "Order confirmed" }))
    .toBeVisible();
});` },

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Fighting flakiness — the E2E interview topic" },
    { type: "list", items: [
      "**Never sleep(3000)** — wait for conditions: web-first assertions, waitForResponse, findBy queries. Arbitrary waits are the #1 flake source and the #1 suite-slowness source simultaneously.",
      "**Own your test data**: seed via API before the test, clean up after; tests that depend on leftover state or shared accounts poison each other in parallel runs.",
      "**Stabilize the network**: mock third parties (payment sandboxes, analytics), retry-quarantine genuinely flaky tests with tracking (a quarantine list with owners — not silent retries forever).",
      "**Stable selectors**: roles/labels first (they double as a11y checks), data-testid where semantics don't exist; never CSS classes or nth-child.",
      "Keep E2E thin: 5–20 critical journeys, not 400 permutations — push permutations down to integration/unit.",
    ]},
    { type: "h3", text: "What to test — the judgment layer" },
    { type: "list", items: [
      "High value: money paths (checkout, auth), data-loss paths (forms, editors), permission boundaries, tricky pure logic (pricing, date math), regressions (every prod bug gets a test that would have caught it).",
      "Low value: styling details, third-party library internals, trivial pass-through components, exact copy text everywhere.",
      "Coverage: a **signal, not a goal** — 100% coverage with assertion-free tests is worthless; 70% with behavior assertions on critical paths beats it. Branch coverage on core logic modules is the number worth watching.",
      "Non-functional companions worth naming: visual regression (Chromatic/Percy) for design systems, jest-axe for a11y, Lighthouse CI for performance.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "A pragmatic strategy for a mid-size React product — the answer to 'how would you set up testing from scratch':" },
    { type: "steps", items: [
      { title: "Static layer", desc: "TypeScript strict + ESLint (+ jsx-a11y). Catches a third of would-be bugs for zero test-writing cost." },
      { title: "Unit layer", desc: "Vitest for pure logic: utils, reducers, validation, pricing. Fast enough to run on save." },
      { title: "Integration layer (the bulk)", desc: "RTL + MSW per feature: render the feature with providers, drive it like a user, assert visible outcomes. Runs in CI per PR, < 2 min." },
      { title: "E2E layer", desc: "Playwright: ~10 critical journeys (signup, login, checkout, core CRUD) against a staging seed. Sharded in CI, trace on failure." },
      { title: "Guardrails", desc: "Every prod incident → a regression test. Coverage tracked on core modules only. Flaky tests quarantined with owners and a fix SLA." },
    ]},

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "What's the difference between smoke, sanity, and regression testing?", a: "Smoke: broad-but-shallow post-build check that critical paths work at all — gate for further testing/deploy. Sanity: narrow-but-deep check that a specific change behaves before investing in full passes. Regression: re-running existing checks to prove changes didn't break what worked — the prime automation candidate because it's repetitive and grows forever. One-line memory hook: smoke = 'does it run?', sanity = 'did the fix land?', regression = 'did we break anything else?'" },
      { q: "How do you test a debounced search input?", a: "Two layers. Unit: fake timers — call the debounced function repeatedly, advanceTimersByTime(wait), assert one invocation (plus cancel-on-unmount). Integration (RTL): type into the input with userEvent, assert the request fires once via MSW's request log after advancing timers (or waiting), assert stale responses don't render (mock delayed responses out of order). The out-of-order case is the senior addition — it tests the race-condition handling, not just the delay." },
      { q: "Mocks vs spies vs stubs — and what's the danger of heavy mocking?", a: "Stub/mock function: canned replacement (vi.fn with mockReturnValue). Spy: wraps the real implementation to record calls, restorable. Module mock: swaps an entire import. Danger: every mock is an assumption baked into the test — over-mocked tests pass while production breaks (integration gaps) and fail when you refactor internals (false negatives). Principle: mock the boundaries you don't own (network, time, randomness), keep your own units talking to each other for real." },
      { q: "Why MSW over mocking fetch/axios directly?", a: "Mocking your HTTP module skips your real request/response code — serialization, headers, error branches, caching layers go untested, and switching HTTP libs rewrites every test. MSW intercepts at the network level: your actual fetch/React-Query stack runs; tests declare 'GET /users returns this'. Same handlers reuse across tests, Storybook, and local dev. It shifts tests from 'my code called axios correctly' to 'my app behaves correctly given this API'." },
      { q: "How would you test an error boundary / error states?", a: "Integration: render with a child that throws (or MSW returning 500s), assert the fallback UI appears, the reset/retry affordance works (click retry → MSW now returns 200 → content renders), and the error reporter was called (spy on the logging module — one acceptable module mock). Silence expected console.error noise deliberately. E2E-level: force a route's API to fail via request interception and verify the page degrades instead of white-screening." },
      { q: "Your test suite takes 25 minutes and developers skip it. Fix it.", a: "Measure where time goes first. Then: parallelize/shard (Playwright shards, Vitest threads); split PR-gate (changed-scope units + integration, ~2–3 min) from merge/nightly (full E2E); kill sleeps in favor of condition waits (usually the biggest E2E win); cache builds and browser installs in CI; demote redundant E2E permutations to integration level; quarantine flakes so reruns stop doubling time. Culture half: a fast, trusted suite is the feature — speed IS adoption." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "A bug reached production despite green tests. Post-mortem process?", a: "Reproduce and fix first. Then classify the escape: untested path (add the regression test — always), tested-but-mocked-away (a mock hid the real behavior — replace with MSW/integration coverage), environment-only (data shape, feature flag, browser — add contract tests or matrix), or flaky-ignored (a quarantined test was the canary). Update the strategy, not just the one test: each escape type points at a structural gap. No blame; the suite's job description just got a line added." },
      { q: "The team writes tests that assert implementation details and every refactor breaks 40 tests. How do you turn it around?", a: "Show, don't lecture: pair on rewriting one feature's tests RTL-style — query by role, drive with userEvent, assert visible outcomes, MSW at the boundary — then refactor the component and watch tests stay green. Codify: lint rules (testing-library/eslint-plugin bans container.querySelector etc.), a testing guide with the query priority, review checklist. Delete low-value snapshot walls. The metric to track: tests changed per refactor PR trending toward zero." },
      { q: "You have zero tests and a legacy codebase. Where do you start?", a: "Not with unit tests of tangled internals. Order: (1) characterization E2E over the 3–5 money paths — a safety net that doesn't require refactoring; (2) static layer (TS/lint) for new code; (3) the boy-scout rule — every touched module gets tests as part of its change, every bug fix gets a regression test; (4) as seams appear, extract pure logic and unit-test it. Explicitly avoid a 'testing sprint' — coverage grows as a side effect of normal work or it doesn't stick." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Asserting implementation details (state, internal calls) — refactor-hostile, behavior-blind.",
      "sleep()-based waits; shared mutable test data; order-dependent tests.",
      "Mocking your own modules everywhere → integration blind spots.",
      "Chasing 100% coverage with assertion-light tests.",
      "Snapshot walls nobody reads; testids where roles exist.",
      "One giant E2E suite as the only safety net — slow, flaky, unloved.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Trophy shape: strong static layer, integration-heavy middle (RTL+MSW), thin E2E crown.",
      "Query by role/label — tests and a11y improve together.",
      "Mock unowned boundaries (network/time/random); own code runs real.",
      "Every prod bug → regression test. Every flaky test → quarantined with an owner.",
      "PR gate under 3 minutes; full journeys on merge/nightly with traces on failure.",
      "Write the test name as the behavior: 'shows validation error for used email'.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Testing at senior level is resource allocation: static analysis and integration tests (RTL + MSW) carry most confidence per hour; units cover pure logic; a thin, disciplined Playwright layer proves the money paths in real browsers. Test behavior through accessible queries, mock only unowned boundaries, treat flakes and escapes as process signals, and keep the PR gate fast enough that the suite is used rather than skipped." },
  ],
};
