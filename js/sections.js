/**
 * Section registry — sidebar order, grouping, and lazy-load paths.
 * Content itself lives in js/content/<id>.js and is dynamically
 * imported on demand to keep the initial payload tiny.
 */
export const SECTIONS = [
  { id: "roadmap", title: "Interview Roadmap", icon: "🗺️", group: "Getting Started", desc: "The full interview process: HR, technical, machine coding, system design, manager, client and salary rounds." },
  { id: "html", title: "HTML", icon: "🧱", group: "Core Technologies", desc: "Semantic HTML, forms, media, accessibility, web components, storage APIs and the 50 most-asked questions." },
  { id: "css", title: "CSS", icon: "🎨", group: "Core Technologies", desc: "Specificity, layout systems, modern CSS, architecture, optimization and the top 100 CSS questions." },
  { id: "sass", title: "SASS", icon: "💅", group: "Core Technologies", desc: "Variables, mixins, functions, modules, the 7-1 pattern and real project structure." },
  { id: "javascript", title: "JavaScript", icon: "⚡", group: "Core Technologies", desc: "The biggest section — engine internals, closures, async, patterns, and 200+ questions." },
  { id: "react", title: "ReactJS", icon: "⚛️", group: "Frameworks", desc: "Hooks, Fiber, state management, performance, testing and project architecture." },
  { id: "nextjs", title: "NextJS", icon: "▲", group: "Frameworks", desc: "App Router, rendering strategies, server components, caching and deployment." },
  { id: "accessibility", title: "Accessibility", icon: "♿", group: "Quality & Performance", desc: "ARIA, screen readers, keyboard navigation, focus management and WCAG." },
  { id: "performance", title: "Performance", icon: "🚀", group: "Quality & Performance", desc: "Core Web Vitals, code splitting, caching, bundle analysis and monitoring." },
  { id: "testing", title: "Functional Testing", icon: "🧪", group: "Quality & Performance", desc: "Manual testing, unit, integration, E2E — Jest, RTL, Cypress and Playwright." },
  { id: "backend", title: "Backend Fundamentals", icon: "🖥️", group: "Backend & Auth", desc: "HTTP, REST, GraphQL, CORS, headers, status codes — what every frontend dev must know." },
  { id: "authentication", title: "Authentication", icon: "🔐", group: "Backend & Auth", desc: "AuthN vs AuthZ, JWT, OAuth, sessions, token refresh and real login flows." },
  { id: "system-design", title: "System Design", icon: "📐", group: "Architecture", desc: "Frontend system design: search, feeds, chat, dashboards, uploads and scalable architecture." },
  { id: "machine-coding", title: "Machine Coding", icon: "⌨️", group: "Architecture", desc: "Implementation approaches for the 11 most common machine coding rounds." },
  { id: "scenarios", title: "Scenario Questions", icon: "🧩", group: "Interview Prep", desc: "100+ 'what happens when / how would you' scenarios with senior-level answers." },
  { id: "top-questions", title: "Most Asked Questions", icon: "❓", group: "Interview Prep", desc: "The highest-frequency questions across every topic, in one place." },
  { id: "coding-questions", title: "Coding Questions", icon: "🧮", group: "Interview Prep", desc: "Easy → hard problems with solutions, explanations and complexity analysis." },
  { id: "cheatsheets", title: "Cheat Sheets", icon: "📋", group: "Quick Reference", desc: "One-glance revision tables for HTML, CSS, JS, React, Next.js, performance and a11y." },
  { id: "revision", title: "Revision Notes", icon: "⏱️", group: "Quick Reference", desc: "1-day, 3-hour and 30-minute revision plans for the night before." },
  { id: "resources", title: "Resources", icon: "📚", group: "Quick Reference", desc: "Books, channels, repos, blogs, docs and practice platforms worth your time." },
];

export const GROUPS = [
  "Getting Started",
  "Core Technologies",
  "Frameworks",
  "Quality & Performance",
  "Backend & Auth",
  "Architecture",
  "Interview Prep",
  "Quick Reference",
];
