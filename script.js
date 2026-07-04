/**
 * Frontend Interview Guide — application entry.
 *
 * Architecture:
 *  - Hash router (#/section-id/optional-heading) → lazy-loads content
 *    modules from js/content/<id>.js via dynamic import.
 *  - Declarative content blocks (see js/content/*) rendered to DOM
 *    through the block renderer below.
 *  - Search builds its index lazily on first open (all sections are
 *    imported in parallel, then cached).
 */
import { SECTIONS, GROUPS } from "./js/sections.js";

const app = document.getElementById("app");
const sidebar = document.getElementById("sidebar");
const tocEl = document.getElementById("toc");

const sectionCache = new Map(); // id → content module default export
let currentSectionId = null;
let tocObserver = null;
let revealObserver = null;

/* ============================================================
 * Utilities
 * ============================================================ */

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);

/** Inline formatting: `code`, **bold**, *italic* — input is escaped first.
 *  Code runs first so asterisks inside code spans stay literal. */
function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(\S(?:[^*\n]*\S)?)\*/g, "<em>$1</em>");
}

function el(tag, attrs = {}, html) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    node.setAttribute(k, v === true ? "" : v);
  }
  if (html != null) node.innerHTML = html;
  return node;
}

/* ============================================================
 * Lightweight syntax highlighter
 * Tokenizes raw source, escapes each chunk, wraps in spans.
 * ============================================================ */

const JS_KEYWORDS =
  "const let var function return if else for while do switch case break continue new class extends super this typeof instanceof in of try catch finally throw async await yield import export from default delete void static get set null undefined true false".split(
    " "
  );

function highlightJs(code) {
  const pattern =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|([{}()[\];,.:=+\-*/<>!&|?%^~]+)/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = pattern.exec(code))) {
    out += escapeHtml(code.slice(last, m.index));
    last = pattern.lastIndex;
    const [full, com, str, num, fn, ident, punct] = m;
    if (com) out += `<span class="tok-com">${escapeHtml(com)}</span>`;
    else if (str) out += `<span class="tok-str">${escapeHtml(str)}</span>`;
    else if (num) out += `<span class="tok-num">${escapeHtml(num)}</span>`;
    else if (fn)
      out += JS_KEYWORDS.includes(fn)
        ? `<span class="tok-kw">${fn}</span>`
        : `<span class="tok-fn">${fn}</span>`;
    else if (ident)
      out += JS_KEYWORDS.includes(ident)
        ? `<span class="tok-kw">${ident}</span>`
        : escapeHtml(ident);
    else if (punct) out += `<span class="tok-punct">${escapeHtml(punct)}</span>`;
    else out += escapeHtml(full);
  }
  return out + escapeHtml(code.slice(last));
}

function highlightCss(code) {
  const pattern =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@[\w-]+)|(\$[\w-]+|--[\w-]+)|(-?\d[\d.]*(?:px|rem|em|vh|vw|s|ms|%|fr|ch|deg)?)|([\w-]+)(?=\s*:)|([{}();:,])/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = pattern.exec(code))) {
    out += escapeHtml(code.slice(last, m.index));
    last = pattern.lastIndex;
    const [full, com, str, at, vari, num, prop, punct] = m;
    if (com) out += `<span class="tok-com">${escapeHtml(com)}</span>`;
    else if (str) out += `<span class="tok-str">${escapeHtml(str)}</span>`;
    else if (at) out += `<span class="tok-kw">${escapeHtml(at)}</span>`;
    else if (vari) out += `<span class="tok-attr">${escapeHtml(vari)}</span>`;
    else if (num) out += `<span class="tok-num">${escapeHtml(num)}</span>`;
    else if (prop) out += `<span class="tok-fn">${escapeHtml(prop)}</span>`;
    else if (punct) out += `<span class="tok-punct">${escapeHtml(punct)}</span>`;
    else out += escapeHtml(full);
  }
  return out + escapeHtml(code.slice(last));
}

function highlightHtml(code) {
  const pattern = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?>)/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = pattern.exec(code))) {
    out += escapeHtml(code.slice(last, m.index));
    last = pattern.lastIndex;
    const [, com, open, tag, attrs, close] = m;
    if (com) {
      out += `<span class="tok-com">${escapeHtml(com)}</span>`;
    } else {
      const attrHtml = escapeHtml(attrs).replace(
        /([\w-]+)(=)("[^"]*"|'[^']*')?/g,
        (_, name, eq, val) =>
          `<span class="tok-attr">${name}</span><span class="tok-punct">${eq}</span>` +
          (val ? `<span class="tok-str">${val}</span>` : "")
      );
      out +=
        `<span class="tok-punct">${escapeHtml(open)}</span>` +
        `<span class="tok-tag">${tag}</span>${attrHtml}` +
        `<span class="tok-punct">${escapeHtml(close)}</span>`;
    }
  }
  return out + escapeHtml(code.slice(last));
}

function highlight(code, lang) {
  const l = (lang || "").toLowerCase();
  if (["js", "jsx", "ts", "tsx", "javascript", "json"].includes(l)) return highlightJs(code);
  if (["css", "scss", "sass"].includes(l)) return highlightCss(code);
  if (["html", "xml", "svg", "vue"].includes(l)) return highlightHtml(code);
  return escapeHtml(code);
}

/* ============================================================
 * Block renderer — turns declarative content blocks into DOM
 * ============================================================ */

function renderBlocks(blocks, container, ctx) {
  for (const b of blocks) {
    if (typeof b === "string") {
      container.appendChild(el("p", {}, inline(b)));
      continue;
    }
    switch (b.type) {
      case "h2":
      case "h3": {
        const slug = b.id || slugify(b.text);
        const h = el(b.type, { id: slug, class: "heading-anchor" });
        h.innerHTML = `${inline(b.text)} <a class="anchor-link" href="#/${ctx.sectionId}/${slug}" aria-label="Link to ${escapeHtml(b.text)}">#</a>`;
        container.appendChild(h);
        ctx.headings.push({ depth: b.type === "h2" ? 2 : 3, text: b.text, slug });
        break;
      }
      case "p":
        container.appendChild(el("p", {}, inline(b.text)));
        break;
      case "list": {
        const list = el(b.ordered ? "ol" : "ul");
        for (const item of b.items) list.appendChild(el("li", {}, inline(item)));
        container.appendChild(list);
        break;
      }
      case "table": {
        const wrap = el("div", { class: "table-wrap" });
        const rowsHtml = b.rows
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
          .join("");
        wrap.innerHTML = `<table><thead><tr>${b.headers
          .map((h) => `<th scope="col">${inline(h)}</th>`)
          .join("")}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
        container.appendChild(wrap);
        break;
      }
      case "code": {
        const block = el("div", { class: "code-block" });
        block.innerHTML =
          `<div class="code-header"><span class="code-lang">${escapeHtml(b.lang || "code")}${b.title ? " · " + escapeHtml(b.title) : ""}</span>` +
          `<button class="copy-btn" type="button" aria-label="Copy code to clipboard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg><span>Copy</span></button></div>` +
          `<pre tabindex="0"><code>${highlight(b.code, b.lang)}</code></pre>`;
        container.appendChild(block);
        break;
      }
      case "callout": {
        const icons = { info: "ℹ️", tip: "💡", warn: "⚠️", danger: "🚨" };
        const c = el("div", { class: `callout callout-${b.kind || "info"}` });
        const body = el("div", { class: "callout-body" });
        if (b.title) body.appendChild(el("strong", {}, inline(b.title)));
        renderBlocks(
          Array.isArray(b.body) ? b.body : [b.body],
          body,
          ctx
        );
        c.appendChild(el("span", { class: "callout-icon", "aria-hidden": "true" }, icons[b.kind] || "ℹ️"));
        c.appendChild(body);
        container.appendChild(c);
        break;
      }
      case "qa": {
        const group = el("div", { class: "accordion-group" });
        b.items.forEach((item, i) => {
          const d = el("details", { class: "accordion" });
          const tag = item.tag
            ? `<span class="tag tag-${item.tag}">${escapeHtml(item.tag)}</span>`
            : "";
          d.innerHTML = `<summary><span class="q-badge">Q${i + 1}</span><span>${inline(item.q)}${tag}</span><svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></summary>`;
          const body = el("div", { class: "accordion-body" });
          const answer = Array.isArray(item.a) ? item.a : [item.a];
          renderBlocks(answer, body, ctx);
          d.appendChild(body);
          group.appendChild(d);
        });
        container.appendChild(group);
        ctx.questionCount += b.items.length;
        break;
      }
      case "cards": {
        const grid = el("div", { class: `card-grid${b.cols === 2 ? " cols-2" : ""}` });
        for (const c of b.items) {
          const card = el(c.href ? "a" : "div", { class: "card", href: c.href });
          card.innerHTML =
            (c.icon ? `<span class="card-icon" aria-hidden="true">${c.icon}</span>` : "") +
            `<span class="card-title">${inline(c.title)}</span>` +
            (c.desc ? `<span class="card-desc">${inline(c.desc)}</span>` : "") +
            (c.href
              ? `<svg class="card-arrow" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="8 7 17 7 17 16"/></svg>`
              : "");
          grid.appendChild(card);
        }
        container.appendChild(grid);
        break;
      }
      case "steps": {
        const wrap = el("ol", { class: "step-list" });
        for (const s of b.items) {
          const li = el("li", { class: "step" });
          li.innerHTML = `<div class="step-body"><h4>${inline(s.title)}</h4><p>${inline(s.desc)}</p></div>`;
          wrap.appendChild(li);
        }
        container.appendChild(wrap);
        break;
      }
      case "html":
        container.insertAdjacentHTML("beforeend", b.html);
        break;
    }
  }
}

/* ============================================================
 * Content loading + page rendering
 * ============================================================ */

async function loadSection(id) {
  if (sectionCache.has(id)) return sectionCache.get(id);
  const mod = await import(`./js/content/${id}.js`);
  sectionCache.set(id, mod.default);
  return mod.default;
}

function collectText(blocks, out = []) {
  for (const b of blocks) {
    if (typeof b === "string") out.push(b);
    else if (b.type === "p" || b.type === "h2" || b.type === "h3") out.push(b.text);
    else if (b.type === "list") out.push(...b.items);
    else if (b.type === "table") b.rows.forEach((r) => out.push(...r));
    else if (b.type === "qa")
      b.items.forEach((i) => {
        out.push(i.q);
        collectText(Array.isArray(i.a) ? i.a : [i.a], out);
      });
    else if (b.type === "callout")
      collectText(Array.isArray(b.body) ? b.body : [b.body], out);
    else if (b.type === "cards") b.items.forEach((c) => out.push(c.title, c.desc || ""));
    else if (b.type === "steps") b.items.forEach((s) => out.push(s.title, s.desc));
    else if (b.type === "code") out.push(b.code);
  }
  return out;
}

function readingTime(blocks) {
  const words = collectText(blocks).join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

function renderHome() {
  document.title = "Frontend Developer Interview Guide — 6 Years Experience";
  const totalQuestions = "480+";
  app.innerHTML = "";

  const hero = el("section", { class: "hero" });
  hero.innerHTML = `
    <span class="hero-eyebrow"><span class="dot" aria-hidden="true"></span> Complete Interview Preparation Roadmap</span>
    <h1>Frontend Developer <span class="gradient-text">Interview Guide</span></h1>
    <p class="hero-subtitle">Everything a frontend developer with <strong>6 years of experience</strong> needs to revise — explained the way a senior dev would explain it to another dev. No textbook fluff.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="#/roadmap">Start with the Roadmap</a>
      <a class="btn btn-secondary" href="#/revision">30-Minute Revision</a>
    </div>
    <div class="hero-stats">
      <div class="stat"><div class="stat-value">20</div><div class="stat-label">Deep-dive sections</div></div>
      <div class="stat"><div class="stat-value">${totalQuestions}</div><div class="stat-label">Interview questions</div></div>
      <div class="stat"><div class="stat-value">100+</div><div class="stat-label">Scenario questions</div></div>
      <div class="stat"><div class="stat-value">60+</div><div class="stat-label">Code examples</div></div>
    </div>`;
  app.appendChild(hero);

  const chips = el("div", { class: "topic-chips", "aria-label": "Topics covered" });
  const chipTopics = [
    ["HTML", "html"], ["CSS", "css"], ["SASS", "sass"], ["JavaScript", "javascript"],
    ["ReactJS", "react"], ["NextJS", "nextjs"], ["Accessibility", "accessibility"],
    ["Performance", "performance"], ["Testing", "testing"], ["Authentication", "authentication"],
    ["Backend Fundamentals", "backend"], ["System Design", "system-design"],
    ["Machine Coding", "machine-coding"], ["Scenario Questions", "scenarios"],
    ["Interview Questions", "top-questions"], ["Coding Problems", "coding-questions"],
  ];
  chips.innerHTML = chipTopics
    .map(([label, id]) => `<a class="chip" href="#/${id}">${label}</a>`)
    .join("");
  app.appendChild(chips);

  const heading = el("h2", { class: "heading-anchor" }, "Browse all sections");
  heading.style.borderTop = "none";
  app.appendChild(heading);

  for (const group of GROUPS) {
    const items = SECTIONS.filter((s) => s.group === group);
    if (!items.length) continue;
    app.appendChild(el("h3", {}, group));
    const grid = el("div", { class: "card-grid" });
    for (const s of items) {
      const card = el("a", { class: "card reveal", href: `#/${s.id}` });
      card.innerHTML = `
        <span class="card-icon" aria-hidden="true">${s.icon}</span>
        <span class="card-title">${s.title}</span>
        <span class="card-desc">${s.desc}</span>
        <svg class="card-arrow" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="8 7 17 7 17 16"/></svg>`;
      grid.appendChild(card);
    }
    app.appendChild(grid);
  }

  tocEl.innerHTML = "";
  observeReveals();
}

async function renderSection(id, headingSlug) {
  let section;
  try {
    section = await loadSection(id);
  } catch (err) {
    console.error("Failed to load section:", id, err);
    app.innerHTML = `<h1>Section not found</h1><p>Couldn't load <code>${escapeHtml(id)}</code>. <a href="#/">Back to home</a></p>`;
    return;
  }

  document.title = `${section.title} — Frontend Interview Guide`;
  const ctx = { sectionId: id, headings: [], questionCount: 0 };

  app.innerHTML = "";
  const header = el("header");
  const meta0 = SECTIONS.find((s) => s.id === id);
  if (meta0) {
    header.appendChild(
      el("span", { class: "section-eyebrow" },
        `<span aria-hidden="true">${meta0.icon}</span>${escapeHtml(meta0.group)}`)
    );
  }
  header.appendChild(el("h1", {}, inline(section.title)));
  if (section.description)
    header.appendChild(el("p", { class: "section-lede" }, inline(section.description)));

  const mins = readingTime(section.blocks);
  const meta = el("div", { class: "section-meta" });
  meta.innerHTML = `
    <span class="meta-item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg> ${mins} min read</span>
    <span class="meta-item" data-qcount></span>`;
  header.appendChild(meta);
  app.appendChild(header);

  renderBlocks(section.blocks, app, ctx);

  const qEl = meta.querySelector("[data-qcount]");
  if (ctx.questionCount > 0) {
    qEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.1 1-1.1 1.9"/><line x1="12" y1="17" x2="12" y2="17.01"/></svg> ${ctx.questionCount} questions`;
  } else {
    qEl.remove();
  }

  renderPager(id);
  buildToc(ctx);
  observeReveals();

  if (headingSlug) {
    // Wait a frame so layout settles before jumping
    requestAnimationFrame(() => {
      const target = document.getElementById(headingSlug);
      if (target) target.scrollIntoView();
    });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function renderPager(id) {
  const idx = SECTIONS.findIndex((s) => s.id === id);
  if (idx === -1) return;
  const prev = SECTIONS[idx - 1];
  const next = SECTIONS[idx + 1];
  const pager = el("nav", { class: "section-pager", "aria-label": "Section pagination" });
  if (prev)
    pager.innerHTML += `<a class="pager-link pager-prev" href="#/${prev.id}"><div class="pager-dir">← Previous</div><div class="pager-title">${prev.title}</div></a>`;
  if (next)
    pager.innerHTML += `<a class="pager-link pager-next" href="#/${next.id}"><div class="pager-dir">Next →</div><div class="pager-title">${next.title}</div></a>`;
  app.appendChild(pager);
}

/* ============================================================
 * Table of contents + scroll spy
 * ============================================================ */

function buildToc(ctx) {
  if (tocObserver) tocObserver.disconnect();
  tocEl.innerHTML = "";
  if (!ctx.headings.length) return;

  tocEl.appendChild(el("div", { class: "toc-title" }, "On this page"));
  const list = el("ul", { class: "toc-list" });
  for (const h of ctx.headings) {
    const li = el("li", { class: `toc-depth-${h.depth}` });
    const a = el("a", { href: `#/${ctx.sectionId}/${h.slug}`, "data-slug": h.slug }, inline(h.text));
    li.appendChild(a);
    list.appendChild(li);
  }
  tocEl.appendChild(list);

  // Scroll spy: highlight the heading currently near the top
  const headingEls = ctx.headings
    .map((h) => document.getElementById(h.slug))
    .filter(Boolean);

  tocObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setActiveTocLink(entry.target.id);
        }
      }
    },
    { rootMargin: "-70px 0px -75% 0px", threshold: 0 }
  );
  headingEls.forEach((h) => tocObserver.observe(h));
}

function setActiveTocLink(slug) {
  tocEl.querySelectorAll("a").forEach((a) => {
    a.classList.toggle("is-active", a.dataset.slug === slug);
  });
}

/* ============================================================
 * Reveal-on-scroll animation
 * ============================================================ */

function observeReveals() {
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          revealObserver.unobserve(e.target);
        }
      }
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((n) => revealObserver.observe(n));
}

/* ============================================================
 * Sidebar
 * ============================================================ */

function buildSidebar() {
  sidebar.innerHTML = "";
  for (const group of GROUPS) {
    const items = SECTIONS.filter((s) => s.group === group);
    if (!items.length) continue;
    const g = el("div", { class: "nav-group" });
    g.appendChild(el("div", { class: "nav-group-title" }, group));
    const ul = el("ul");
    for (const s of items) {
      const li = el("li");
      const a = el("a", { class: "nav-link", href: `#/${s.id}`, "data-section": s.id });
      a.innerHTML = `<span class="nav-icon" aria-hidden="true">${s.icon}</span>${s.title}`;
      li.appendChild(a);
      ul.appendChild(li);
    }
    g.appendChild(ul);
    sidebar.appendChild(g);
  }
}

function setActiveNav(id) {
  sidebar.querySelectorAll(".nav-link").forEach((a) => {
    if (a.dataset.section === id) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

function setupMobileSidebar() {
  const toggle = document.getElementById("menu-toggle");
  const backdrop = document.getElementById("sidebar-backdrop");

  const close = () => {
    sidebar.classList.remove("is-open");
    backdrop.classList.remove("is-visible");
    toggle.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    sidebar.classList.add("is-open");
    backdrop.classList.add("is-visible");
    toggle.setAttribute("aria-expanded", "true");
  };

  toggle.addEventListener("click", () =>
    sidebar.classList.contains("is-open") ? close() : open()
  );
  backdrop.addEventListener("click", close);
  sidebar.addEventListener("click", (e) => {
    if (e.target.closest("a")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("is-open")) close();
  });
}

/* ============================================================
 * Theme toggle
 * ============================================================ */

function setupTheme() {
  const btn = document.getElementById("theme-toggle");
  btn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("fig-theme", next);
  });
}

/* ============================================================
 * Reading progress + back-to-top
 * ============================================================ */

function setupScrollUi() {
  const bar = document.getElementById("progress-bar");
  const topBtn = document.getElementById("back-to-top");
  let ticking = false;

  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = max > 0 ? Math.min(1, scrollY / max) : 0;
    bar.style.transform = `scaleX(${pct})`;
    bar.setAttribute("aria-valuenow", Math.round(pct * 100));
    topBtn.classList.toggle("is-visible", scrollY > 600);
    ticking = false;
  };

  addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  topBtn.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
}

/* ============================================================
 * Copy code buttons (event delegation)
 * ============================================================ */

function setupCopyButtons() {
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const code = btn.closest(".code-block")?.querySelector("code");
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.textContent);
      btn.classList.add("is-copied");
      btn.querySelector("span").textContent = "Copied!";
      setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.querySelector("span").textContent = "Copy";
      }, 1800);
    } catch {
      btn.querySelector("span").textContent = "Failed";
    }
  });
}

/* ============================================================
 * Search (command palette)
 * ============================================================ */

let searchIndex = null;
let selectedResult = -1;

async function buildSearchIndex() {
  if (searchIndex) return searchIndex;
  const modules = await Promise.all(SECTIONS.map((s) => loadSection(s.id).catch(() => null)));
  searchIndex = [];
  modules.forEach((section, i) => {
    if (!section) return;
    const meta = SECTIONS[i];
    let currentSlug = "";
    let currentHeading = meta.title;
    const push = (text) => {
      if (text && text.trim())
        searchIndex.push({
          sectionId: meta.id,
          sectionTitle: meta.title,
          heading: currentHeading,
          slug: currentSlug,
          text: text.trim(),
        });
    };
    const walk = (blocks) => {
      for (const b of blocks) {
        if (typeof b === "string") push(b);
        else if (b.type === "h2" || b.type === "h3") {
          currentSlug = b.id || slugify(b.text);
          currentHeading = b.text;
          push(b.text);
        } else if (b.type === "p") push(b.text);
        else if (b.type === "list") b.items.forEach(push);
        else if (b.type === "table") b.rows.forEach((r) => push(r.join(" · ")));
        else if (b.type === "qa")
          b.items.forEach((item) => {
            push(item.q);
            walk(Array.isArray(item.a) ? item.a : [item.a]);
          });
        else if (b.type === "callout") walk(Array.isArray(b.body) ? b.body : [b.body]);
        else if (b.type === "cards") b.items.forEach((c) => push(`${c.title} — ${c.desc || ""}`));
        else if (b.type === "steps") b.items.forEach((s) => push(`${s.title} — ${s.desc}`));
      }
    };
    walk(section.blocks);
  });
  return searchIndex;
}

function searchQuery(q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = [];
  for (const entry of searchIndex) {
    const hay = entry.text.toLowerCase();
    const headingHay = entry.heading.toLowerCase();
    let score = 0;
    for (const t of terms) {
      const inText = hay.includes(t);
      const inHeading = headingHay.includes(t);
      if (!inText && !inHeading) {
        score = 0;
        break;
      }
      score += inHeading ? 5 : 1;
      if (hay.startsWith(t)) score += 2;
    }
    if (score > 0) scored.push({ ...entry, score });
  }
  scored.sort((a, b) => b.score - a.score);
  // Deduplicate: keep best entry per section+slug
  const seen = new Set();
  const out = [];
  for (const r of scored) {
    const key = `${r.sectionId}#${r.slug}#${r.heading}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
    if (out.length >= 20) break;
  }
  return out;
}

function markMatches(text, terms) {
  let safe = escapeHtml(text);
  for (const t of terms) {
    if (!t) continue;
    const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    safe = safe.replace(re, "<mark>$1</mark>");
  }
  return safe;
}

function setupSearch() {
  const dialog = document.getElementById("search-dialog");
  const input = document.getElementById("search-input");
  const resultsEl = document.getElementById("search-results");
  const trigger = document.getElementById("search-trigger");

  const openSearch = async () => {
    dialog.showModal();
    input.value = "";
    resultsEl.innerHTML = `<div class="search-empty">Loading search index…</div>`;
    await buildSearchIndex();
    resultsEl.innerHTML = `<div class="search-empty">Type to search across all 20 sections.</div>`;
    input.focus();
  };

  trigger.addEventListener("click", openSearch);

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dialog.open ? dialog.close() : openSearch();
    }
    if (e.key === "/" && !dialog.open && !/input|textarea/i.test(e.target.tagName)) {
      e.preventDefault();
      openSearch();
    }
  });

  dialog.addEventListener("click", (e) => {
    // Close when clicking the backdrop (outside the panel)
    if (e.target === dialog) dialog.close();
  });

  let debounceTimer;
  input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => renderResults(input.value), 120);
  });

  function renderResults(q) {
    selectedResult = -1;
    if (!q.trim()) {
      resultsEl.innerHTML = `<div class="search-empty">Type to search across all 20 sections.</div>`;
      return;
    }
    const results = searchQuery(q);
    if (!results.length) {
      resultsEl.innerHTML = `<div class="search-empty">No results for “${escapeHtml(q)}”.</div>`;
      return;
    }
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    resultsEl.innerHTML = "";
    let lastSection = null;
    for (const r of results) {
      if (r.sectionTitle !== lastSection) {
        lastSection = r.sectionTitle;
        resultsEl.appendChild(el("div", { class: "result-group-label" }, escapeHtml(r.sectionTitle)));
      }
      const btn = el("button", {
        class: "search-result",
        type: "button",
        role: "option",
        "data-href": `#/${r.sectionId}${r.slug ? "/" + r.slug : ""}`,
      });
      btn.innerHTML = `<div class="result-title">${markMatches(r.heading, terms)}</div><div class="result-snippet">${markMatches(r.text.slice(0, 160), terms)}</div>`;
      resultsEl.appendChild(btn);
    }
  }

  resultsEl.addEventListener("click", (e) => {
    const item = e.target.closest(".search-result");
    if (!item) return;
    dialog.close();
    location.hash = item.dataset.href.slice(1);
  });

  input.addEventListener("keydown", (e) => {
    // type="search" inputs swallow Escape to clear text — close explicitly
    if (e.key === "Escape") {
      e.preventDefault();
      dialog.close();
      return;
    }
    const items = [...resultsEl.querySelectorAll(".search-result")];
    if (!items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      selectedResult =
        e.key === "ArrowDown"
          ? (selectedResult + 1) % items.length
          : (selectedResult - 1 + items.length) % items.length;
      items.forEach((it, i) => it.classList.toggle("is-selected", i === selectedResult));
      items[selectedResult].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && selectedResult >= 0) {
      e.preventDefault();
      items[selectedResult].click();
    }
  });
}

/* ============================================================
 * Router
 * ============================================================ */

function route() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [id, headingSlug] = hash.split("/");

  if (!id) {
    currentSectionId = null;
    setActiveNav(null);
    renderHome();
    return;
  }

  const valid = SECTIONS.some((s) => s.id === id);
  if (!valid) {
    renderHome();
    return;
  }

  setActiveNav(id);
  if (currentSectionId === id && headingSlug) {
    const target = document.getElementById(headingSlug);
    if (target) {
      target.scrollIntoView();
      return;
    }
  }
  currentSectionId = id;
  renderSection(id, headingSlug);
}

/* ============================================================
 * Boot
 * ============================================================ */

buildSidebar();
setupMobileSidebar();
setupTheme();
setupScrollUi();
setupCopyButtons();
setupSearch();
addEventListener("hashchange", route);
route();

// Warm the search index when the browser is idle so Ctrl+K feels instant
if ("requestIdleCallback" in window) {
  requestIdleCallback(() => buildSearchIndex(), { timeout: 5000 });
}
