export default {
  id: "accessibility",
  title: "Accessibility",
  description:
    "ARIA, screen readers, keyboard navigation, focus management, contrast, and forms — practical WCAG AA for working frontend engineers.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Accessibility separates senior candidates sharply because most engineers never learned it. The good news: 90% of it is **using HTML correctly** and handling **keyboard + focus**. The framing to carry into interviews: a11y is not a feature for a minority — it's engineering quality that also covers temporary injuries, bright sunlight, slow devices, and legal risk (ADA, EAA 2025, Section 508)." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "WCAG in one minute" },
    { type: "p", text: "WCAG organizes success criteria under **POUR**: Perceivable (alternatives for what users can't see/hear), Operable (everything works by keyboard, no traps, enough time), Understandable (predictable, labeled, error-tolerant), Robust (valid semantics that assistive tech can parse). Levels A → AA → AAA; **AA is the legal/contractual standard** almost everywhere. Key AA numbers: contrast 4.5:1 body text, 3:1 large text and UI components; touch targets 24px minimum (2.2)." },
    { type: "h3", text: "Semantic HTML is 80% of the job" },
    { type: "code", lang: "html", code:
`<!-- ✗ div soup: invisible to keyboard & screen readers -->
<div class="btn" onclick="save()">Save</div>

<!-- ✓ free: focusable, Enter/Space, role=button, announced -->
<button type="button" onclick="save()">Save</button>` },
    { type: "p", text: "A real `<button>` gives you focusability, keyboard activation, the button role, and disabled semantics — for free. Recreating that on a div requires tabindex, role, two keydown handlers, and aria-disabled, and people always miss some. Same story for `<a>` (navigation), `<label>`, `<select>`, `<dialog>`, landmarks. **First rule of ARIA: don't use ARIA if a native element does the job.**" },
    { type: "h3", text: "The accessibility tree, names, and roles" },
    { type: "p", text: "Browsers derive an **accessibility tree** from the DOM: each node has a **role** (button, navigation, heading), a **name** (its label — computed from content, aria-label, aria-labelledby, or an associated label element), optional **description**, and **states** (checked, expanded, disabled). Screen readers consume this tree. Debug it directly in DevTools → Accessibility pane — 'what's this element's computed name?' is the practical superpower." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "ARIA — the parts you actually use" },
    { type: "code", lang: "html", code:
`<!-- Labeling -->
<button aria-label="Close dialog">✕</button>
<section aria-labelledby="billing-h"> <h2 id="billing-h">Billing</h2> …

<!-- State — must be updated by YOUR JS -->
<button aria-expanded="false" aria-controls="menu">Menu</button>
<button aria-pressed="true">Bold</button>
<div aria-hidden="true">👋</div>   <!-- decorative: hidden from AT -->

<!-- Live regions: announce dynamic changes -->
<p aria-live="polite">3 results found</p>       <!-- waits for a pause -->
<p role="alert">Session expired</p>             <!-- assertive, immediate -->

<!-- Relationships -->
<input aria-describedby="pw-hint" aria-invalid="true">
<p id="pw-hint">At least 8 characters.</p>` },
    { type: "list", items: [
      "ARIA changes **only the accessibility tree** — it adds zero behavior. role=button doesn't make Enter work; aria-expanded doesn't open anything. You wire the JS.",
      "The five you'll use weekly: `aria-label`/`aria-labelledby` (names), `aria-expanded` (disclosure state), `aria-hidden` (decoration), `aria-live`/`role=alert`/`role=status` (dynamic announcements), `aria-describedby` (hints & errors).",
      "aria-hidden on a focusable element is a violation (ghost focus). aria-label on a div does nothing (needs a role).",
      "Bad ARIA is worse than none — it makes confident, wrong announcements.",
    ]},
    { type: "h3", text: "Keyboard navigation" },
    { type: "table", headers: ["Key", "Expected behavior"], rows: [
      ["Tab / Shift+Tab", "Move through interactive elements in DOM order"],
      ["Enter", "Activate links and buttons; submit forms"],
      ["Space", "Activate buttons, toggle checkboxes, scroll"],
      ["Arrows", "Within composite widgets: radio groups, tabs, menus, selects, grids"],
      ["Escape", "Close modal/menu/popover"],
      ["Home/End", "First/last item in widgets and text fields"],
    ]},
    { type: "list", items: [
      "**tabindex**: `0` = in tab order (custom interactive elements), `-1` = programmatically focusable only (headings you focus after navigation, modal containers), **positive = never** (hijacks page order — always a code smell).",
      "**Roving tabindex** for composite widgets: one Tab stop for the whole widget (tabs, toolbar, menu); arrows move an internal 'active' item (active tabindex=0, rest -1). Tab exits the widget. This is what 'keyboard support for a tablist' means and a very common interview follow-up.",
      "Everything usable by mouse must be usable by keyboard (WCAG 2.1.1), with **no keyboard traps** (2.1.2).",
      "Test method: unplug your mouse for ten minutes on your own app. Instant senior empathy.",
    ]},
    { type: "h3", text: "Focus management" },
    { type: "code", lang: "js", code:
`// The three moments you MUST manage focus in an SPA:

// 1. Opening a modal → focus moves in, gets TRAPPED, Esc closes,
//    focus RETURNS to the trigger. <dialog>.showModal() does the
//    trap/Esc/top-layer for free — say this in interviews.
openBtn.addEventListener("click", () => {
  dialog.showModal();
});
dialog.addEventListener("close", () => openBtn.focus());

// 2. Client-side route change → nothing moves by default!
//    Focus the new page's h1 (tabindex="-1") and announce it.
heading.focus();

// 3. Deleting the focused element → move focus somewhere sane
//    (next item / list container), or keyboard users are lost in space.` },
    { type: "list", items: [
      "**Visible focus indicators** are required (WCAG 2.4.7). Never `outline: none` without a replacement — use `:focus-visible` so rings show for keyboard users but not mouse clicks.",
      "A **skip link** ('Skip to main content') as the first focusable element saves keyboard users 40 tab presses through the nav (2.4.1). This site has one — press Tab on load.",
      "Focus order should match visual order — beware CSS order/flex-direction reversals that decouple them.",
    ]},
    { type: "h3", text: "Contrast and color" },
    { type: "list", items: [
      "AA: **4.5:1** normal text, **3:1** large text (18pt/14pt-bold+) and UI component boundaries/states. Check with DevTools' contrast inspector or WebAIM's checker; check BOTH themes if you ship dark mode.",
      "**Never color alone** (1.4.1): pair red/green states with icons, text, or patterns — ~8% of men have color vision deficiency. Chart lines get labels/patterns, form errors get messages + icons, links in body text get underlines.",
      "Text must survive **200% zoom** without loss (rem-based sizing helps) and 320px-wide reflow (1.4.10).",
      "Respect `prefers-reduced-motion` — vestibular disorders make big animations physically nauseating; provide a reduced variant, not just disabled beauty.",
    ]},
    { type: "h3", text: "Forms and error handling" },
    { type: "code", lang: "html", code:
`<label for="card">Card number</label>
<input id="card" name="card" inputmode="numeric"
       autocomplete="cc-number"
       aria-describedby="card-hint card-err"
       aria-invalid="true" aria-required="true">
<p id="card-hint">16 digits, no spaces.</p>
<p id="card-err" role="alert">Card number is required.</p>` },
    { type: "list", items: [
      "Visible labels for every field (placeholders vanish); group radios/checkboxes with fieldset+legend.",
      "Errors: identified in **text** (not just red borders), associated via aria-describedby, announced via role=alert, and focus moved to the first invalid field (or an error summary linking to fields) on failed submit.",
      "Required state: visually AND programmatically (required / aria-required). autocomplete tokens on common fields are an AA criterion (1.3.5).",
      "Don't disable the submit button as the only error strategy — disabled buttons don't explain anything and aren't focusable.",
    ]},

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Screen reader literacy" },
    { type: "list", items: [
      "Know the names: **NVDA** (Windows, free — test with this), **JAWS** (Windows, enterprise), **VoiceOver** (built into macOS/iOS — Cmd+F5), **TalkBack** (Android).",
      "Users navigate by **rotor/element lists**: jump by headings, landmarks, links, form fields — which is why heading hierarchy and landmark structure matter more than visual layout.",
      "What gets announced = role + name + state ('Menu, button, collapsed'). If your custom widget announces 'group' or nothing, the a11y tree is wrong.",
      "SR testing beats any audit tool: tools catch ~30–40% of issues (missing alt, contrast); they cannot catch wrong reading order, useless announcements, or focus chaos.",
    ]},
    { type: "h3", text: "Accessible React/SPA patterns" },
    { type: "list", items: [
      "Route changes: move focus to the new content's heading + optionally announce via a live region (frameworks don't do this for you).",
      "Async updates: role=status for 'Saved ✓', role=alert for failures; loading states announced, not just spinners.",
      "Portals for modals still need focus trap/restore — or better, native `<dialog>`.",
      "Use battle-tested primitives (Radix, React Aria, Headless UI) for comboboxes/menus/dialogs rather than hand-rolling ARIA widgets — and be able to say *why*: the APG patterns have dozens of interaction details.",
      "eslint-plugin-jsx-a11y in CI; jest-axe/axe-core in tests; Lighthouse + manual keyboard pass per feature.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "An accessible autocomplete — the interview classic, because it exercises ARIA, keyboard, and focus in one widget:" },
    { type: "code", lang: "html", code:
`<label for="city">City</label>
<input id="city" role="combobox"
       aria-expanded="false"
       aria-controls="city-list"
       aria-activedescendant=""      <!-- id of highlighted option -->
       aria-autocomplete="list" autocomplete="off">
<ul id="city-list" role="listbox" hidden>
  <li id="opt-1" role="option">Berlin</li>
  <li id="opt-2" role="option" aria-selected="true">Bengaluru</li>
</ul>
<p role="status" class="sr-only">5 suggestions available.</p>

<!-- JS contract: ArrowDown/Up move aria-activedescendant (focus STAYS
     in the input), Enter selects, Esc closes, aria-expanded tracks
     open state, result count announced politely. -->` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "What is WCAG AA and which criteria bite frontend devs daily?", a: "The Web Content Accessibility Guidelines' mid conformance level — the de-facto legal standard. Daily hitters: 4.5:1 text contrast, visible focus, full keyboard operability without traps, labels/names on all controls, error identification in text, alt text, no color-only meaning, 200% zoom survival, and status messages announced (4.1.3). Structure answers with POUR and you'll sound organized." },
      { q: "When should you use ARIA — and when not?", a: "Rule 1: prefer native HTML — button/a/label/select/dialog/details carry semantics and behavior for free. ARIA fills the gaps: naming icon buttons (aria-label), state on custom disclosure widgets (aria-expanded), live announcements (aria-live), relationships (aria-describedby), and full widget patterns (combobox/tablist) when no native equivalent exists — implemented per the ARIA Authoring Practices Guide including all keyboard behavior. ARIA that lies (role=button with no keyboard handler) is worse than no ARIA." },
      { q: "Explain aria-live: polite vs assertive, and common pitfalls.", a: "Live regions make screen readers announce content changes without focus moving. polite waits for the user to pause (search counts, autosave confirmations); assertive (and role=alert) interrupts immediately — reserve for urgent errors. Pitfalls: the region must exist in the DOM *before* content changes (injecting a new region often doesn't announce); don't spam it on every keystroke; role=status ≈ polite, role=alert ≈ assertive with implicit atomic." },
      { q: "How do you make a div-based custom button accessible — and what's the punchline?", a: "You'd need: tabindex=0, role=button, keydown handlers for BOTH Enter and Space (Space must also not scroll), aria-disabled handling, and visible focus styles. The punchline interviewers want: that list is exactly why you use `<button>` — four attributes and two handlers replaced by one element. Demonstrating the div version proves knowledge; recommending the native element proves judgment." },
      { q: "aria-hidden vs display:none vs sr-only — when each?", a: "display:none / the hidden attribute: hidden from everyone (layout AND accessibility tree). aria-hidden=true: visible on screen, hidden from AT — decorative icons, emoji duplicating adjacent text; never on focusable elements. .sr-only (visually-hidden CSS): invisible on screen, present for AT — extra context for screen readers like skip-link text, table captions, icon-button fallbacks. Three tools, three directions of asymmetry." },
      { q: "What's a focus trap and when is trapping correct vs a bug?", a: "Correct: inside open modal dialogs — Tab cycles within the dialog so keyboard users can't interact with the inert page behind; Esc closes; focus restores to the trigger. Native dialog.showModal() implements this. A bug everywhere else — WCAG 2.1.2 'No Keyboard Trap': embedded widgets/players that swallow Tab with no way out fail hard. Implementation detail if hand-rolling: keep first/last sentinel handling and hide background with inert." },
      { q: "How would you test a feature for accessibility before shipping?", a: "Layered: (1) automated — axe/Lighthouse catches the mechanical 30–40% (contrast, names, landmarks); (2) keyboard-only pass — reach, operate, escape everything, focus visible throughout; (3) screen reader smoke test — NVDA or VoiceOver through the core flow, listening for role/name/state correctness; (4) zoom to 200% and 320px reflow; (5) check reduced-motion and dark-mode contrast. Bake 1 into CI, 2–3 into the definition of done." },
      { q: "Why is positive tabindex an anti-pattern?", a: "tabindex=1+ jumps the element ahead of everything, creating a parallel tab order that's unpredictable as the page evolves — users tab in an order that contradicts the visual layout, and every new positive value requires global renumbering. The correct tools: DOM order for sequence, tabindex=0 to join, -1 for programmatic focus. If you're reaching for tabindex=3, the DOM order is wrong — fix that." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Legal flags your checkout as non-compliant. You have two weeks. Prioritize.", a: "Triage by blocker severity on the critical path: (1) keyboard-complete the whole checkout — can a user pay without a mouse?; (2) labels + programmatic names on every form control and button; (3) error handling — text errors, announced, focus moved; (4) contrast fixes on text and controls; (5) focus visibility and modal traps (address dialogs); (6) status announcements for async steps. Run axe for the mechanical list, manual keyboard+NVDA pass for the rest, document what remains for the follow-up sprint. Blockers first, polish later." },
      { q: "A carousel autoplays and users complain they can't read slides. The a11y issues?", a: "The stack: no pause control (WCAG 2.2.2 requires pause/stop/hide for auto-updating content); motion ignoring prefers-reduced-motion; keyboard — can you reach and operate prev/next/dots, are off-screen slides hidden from tab order (inert/aria-hidden)?; announcements — slide changes shouldn't spam live regions; contrast on overlay text. Honest senior answer: autoplaying carousels test terribly for everyone — propose a static hero or user-initiated rotation." },
      { q: "Your SPA's route changes leave screen reader users hearing nothing. Fix?", a: "On navigation: move focus to the new view's h1 (tabindex=-1, focus(), styled to suppress the ring or accept it) — this both announces the heading and positions the reading cursor; optionally announce 'Navigated to X' via a persistent polite live region; restore scroll appropriately; keep the document title updated (it's announced on some SR/browser combos). Router libraries have hooks for this; none do it automatically." },
      { q: "Design reviews reject your visible focus rings as 'ugly'. How do you resolve it?", a: "Reframe: rings are only mandatory for keyboard focus — :focus-visible shows them for keyboard users while mouse clicks stay clean, which resolves 90% of the aesthetic objection. Then make them a designed token (offset ring in brand color, consistent radius) instead of the default blue. Hold the line on existence: removal is a WCAG 2.4.7 failure and a lawsuit vector; offer to co-design them so they feel intentional." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Clickable divs; icon buttons with no accessible name.",
      "outline: none with no :focus-visible replacement.",
      "Placeholder-as-label; errors shown only as red borders.",
      "aria-hidden on focusable elements; ARIA states set once and never updated.",
      "Modals without trap/restore; route changes without focus management.",
      "Color-only status; failing contrast in dark mode only.",
      "Trusting automated audits as 'done' — they see less than half.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Semantic HTML first; ARIA for gaps; APG patterns (or Radix/React Aria) for complex widgets.",
      "Keyboard pass + axe in the definition of done; jsx-a11y + jest-axe in CI.",
      "Manage focus at the three moments: modals, route changes, element removal.",
      "Design tokens with AA contrast verified in both themes; :focus-visible rings as brand.",
      "Announce async outcomes (status/alert); respect reduced motion.",
      "Learn one screen reader well enough for smoke tests (NVDA or VoiceOver).",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "A11y at senior level = semantic HTML as the foundation, ARIA as the honest gap-filler (names, states, live regions), complete keyboard operability with managed focus at modals/routes/deletions, AA contrast without color-only meaning, forms with real labels and announced errors, and layered testing (axe + keyboard + screen reader). It's engineering rigor, not charity — and interviewers who ask about it are testing exactly that mindset." },
  ],
};
