export default {
  id: "authentication",
  title: "Authentication & Authorization",
  description:
    "JWT vs sessions, token storage, refresh flows, OAuth, and the real login/forgot-password/OTP flows interviewers ask you to narrate.",
  blocks: [
    { type: "h2", text: "Introduction" },
    { type: "p", text: "Auth questions expose whether you've built real login systems or just called an SDK. The interview pattern is always the same: define authN vs authZ, defend a token storage decision against XSS/CSRF, then narrate a full flow (login, refresh, forgot password) with failure cases. Prepare those three and you're covered." },

    { type: "h2", text: "Fundamentals" },
    { type: "h3", text: "Authentication vs Authorization" },
    { type: "table", headers: ["", "Authentication (authN)", "Authorization (authZ)"], rows: [
      ["Question", "Who are you?", "What may you do?"],
      ["Happens", "First — login, token verification", "After — on every protected action"],
      ["Mechanisms", "Passwords, OTP, OAuth, passkeys, MFA", "Roles (RBAC), permissions, policies, resource ownership"],
      ["Failure code", "401 Unauthorized (misnamed!)", "403 Forbidden"],
      ["Frontend response", "Refresh token or redirect to login", "Show access-denied UI; never retry-refresh"],
    ]},
    { type: "callout", kind: "danger", title: "The non-negotiable", body: "Frontend authorization (hiding buttons, guarding routes) is **UX only**. Every check must be enforced server-side — anyone can open DevTools and call your API directly. Saying this unprompted is a senior marker." },
    { type: "h3", text: "Cookies vs sessions vs JWT" },
    { type: "list", items: [
      "**Server sessions**: login creates a server-side session record; the browser gets an opaque session-id in an HttpOnly cookie. Pros: instant revocation (delete the record), tiny cookie, nothing sensitive client-side. Cons: a session store (Redis) shared across instances; cross-domain APIs are awkward.",
      "**JWT**: a signed (not encrypted!) token — header.payload.signature. The server verifies the signature and trusts the claims (sub, exp, roles) without a DB hit. Pros: stateless, works across services/domains. Cons: can't revoke before expiry (mitigation: short-lived access token + refresh token), size, and devs putting secrets in a base64-readable payload.",
      "**Hybrid (most common in practice)**: JWT access token, refresh token persisted server-side (revocable), delivered in HttpOnly cookies for web.",
    ]},
    { type: "h3", text: "Where do you store tokens? (the classic)" },
    { type: "table", headers: ["Storage", "XSS risk", "CSRF risk", "Verdict"], rows: [
      ["localStorage", "Readable by ANY script — one XSS = stolen token", "Immune (not auto-sent)", "Avoid for tokens"],
      ["HttpOnly Secure cookie", "Script can't read it", "Auto-sent → needs SameSite/CSRF token", "Recommended for web"],
      ["In-memory (JS variable)", "Harder to exfiltrate at rest; lost on refresh", "Immune", "Good for access token + cookie refresh"],
    ]},
    { type: "p", text: "The defensible senior answer: **access token in memory, refresh token in an HttpOnly Secure SameSite cookie**. XSS can still *use* a token while the page is compromised (nothing fully survives XSS — say that honestly), but it can't *steal* the long-lived credential; CSRF is addressed by SameSite plus Origin checks. If asked 'why not localStorage?', the answer is one sentence: any injected script reads it and exfiltrates a durable credential." },

    { type: "h2", text: "Intermediate Concepts" },
    { type: "h3", text: "Access tokens, refresh tokens, and the refresh flow" },
    { type: "code", lang: "js", title: "The refresh flow every senior should be able to draw", code:
`// Access token: short-lived (5–15 min), sent per request.
// Refresh token: long-lived (days–weeks), HttpOnly cookie,
//                stored server-side → revocable, ROTATED on use.

let accessToken = null;
let refreshing = null;               // single-flight guard

async function authFetch(url, options = {}) {
  const res = await fetch(url, withAuth(options, accessToken));
  if (res.status !== 401) return res;

  // 401 → refresh ONCE, queue concurrent callers behind one refresh
  refreshing ??= fetch("/auth/refresh", {
    method: "POST",
    credentials: "include",          // sends the HttpOnly refresh cookie
  }).then(async (r) => {
    refreshing = null;
    if (!r.ok) throw new Error("refresh-failed");
    const data = await r.json();
    accessToken = data.accessToken;  // new access token (memory)
    // server also Set-Cookie's a ROTATED refresh token
  });

  try { await refreshing; }
  catch { return redirectToLogin(); }
  return fetch(url, withAuth(options, accessToken));   // retry original
}` },
    { type: "list", items: [
      "**Why two tokens**: short access-token expiry bounds the damage of theft (statelessly verified), while the refresh token — revocable server-side — provides long sessions without long-lived bearer credentials.",
      "**Rotation + reuse detection**: each refresh issues a new refresh token and invalidates the old; if an *old* one is replayed (thief and victim both using it), the server kills the whole token family — the standard theft response.",
      "**Single-flight refresh** (the `refreshing` promise above): without it, five parallel 401s trigger five refreshes and rotation chaos. Interviewers specifically probe this.",
      "Proactive alternative: refresh slightly before `exp` (decode the JWT client-side for timing only — never for trust).",
    ]},
    { type: "h3", text: "OAuth 2.0 / OpenID Connect — social login" },
    { type: "steps", items: [
      { title: "Redirect to provider", desc: "App sends the user to Google/GitHub with client_id, redirect_uri, scopes, state (CSRF nonce), and PKCE code_challenge (hash of a locally-kept secret)." },
      { title: "User consents", desc: "Authenticates at the provider — your app NEVER sees the password. That's the whole point: delegated authorization." },
      { title: "Callback with code", desc: "Provider redirects back with a one-time authorization code. App verifies state matches." },
      { title: "Code exchange", desc: "Backend (or PKCE public client) exchanges code + code_verifier for tokens: access token (call provider APIs) and — with OIDC — an ID token (JWT of identity claims)." },
      { title: "Create YOUR session", desc: "Verify the ID token, upsert the user, then issue your own session/tokens as usual. Provider tokens ≠ your app's session." },
    ]},
    { type: "list", items: [
      "**OAuth = authorization** (delegated access to resources); **OIDC = the identity layer** on top (ID token, /userinfo) that makes 'Login with Google' actually authentication. Distinguishing these is a senior differentiator.",
      "**Authorization Code + PKCE** is the modern flow for SPAs and mobile; the old implicit flow (token in URL fragment) is deprecated — tokens leaked via history/referrer.",
      "`state` prevents CSRF on the callback; PKCE prevents authorization-code interception.",
    ]},

    { type: "h2", text: "Advanced Concepts" },
    { type: "h3", text: "Real login flow — narrate it end to end" },
    { type: "steps", items: [
      { title: "Form UX", desc: "Proper autocomplete (username/current-password), client validation for fast feedback, submit disabled during flight, generic error on failure ('Invalid credentials' — never 'wrong password' vs 'no such user': user enumeration)." },
      { title: "POST /auth/login over HTTPS", desc: "Server verifies against a salted hash (bcrypt/argon2 — plaintext passwords never stored), rate-limits by IP+account, may step-up to MFA/CAPTCHA." },
      { title: "Issue credentials", desc: "Access token (memory) + rotated refresh token (HttpOnly Secure SameSite cookie). Optionally device/session record for a 'manage sessions' screen." },
      { title: "Client state", desc: "Fetch /me for the user profile; put it in auth context; redirect to the intended destination (deep-link return-to param — validate it's a relative path: open-redirect risk)." },
      { title: "Ongoing", desc: "authFetch attaches tokens, refreshes on 401 (single-flight), logs out on refresh failure. Logout = server invalidates refresh token family + clears cookies + wipes client state." },
    ]},
    { type: "h3", text: "Forgot password flow" },
    { type: "steps", items: [
      { title: "Request", desc: "User submits email → ALWAYS respond 'if that account exists, we sent a link' (no enumeration). Rate-limit hard." },
      { title: "Token", desc: "Server generates a single-use, short-lived (15–60 min), hashed-at-rest reset token bound to the account; emails a link containing it." },
      { title: "Reset page", desc: "Validates token on load, new password with strength rules, POST sets it, token consumed." },
      { title: "Aftermath", desc: "Invalidate ALL existing sessions/refresh tokens (attacker with the old password gets kicked), notify via email, auto-login or redirect to login." },
    ]},
    { type: "h3", text: "OTP flow" },
    { type: "list", items: [
      "Generate a 6-digit code, store its **hash** with a short expiry (2–5 min) and attempt counter; send via SMS/email. Verify server-side; lock after ~5 wrong attempts; rate-limit resends with visible cooldown.",
      "Frontend details that show craft: `autocomplete=\"one-time-code\"` (iOS auto-fill), `inputmode=\"numeric\"`, paste-friendly split inputs, resend timer, WebOTP API for Android auto-read.",
      "TOTP (authenticator apps) = time-based shared-secret codes — no SMS interception risk; SMS OTP is phishable and SIM-swappable (say this when asked about MFA quality). Passkeys/WebAuthn are the phishing-resistant endgame worth name-dropping.",
    ]},

    { type: "h2", text: "Real-world Example" },
    { type: "p", text: "Protecting routes in a React SPA — the pattern interviewers ask you to sketch, with its caveat:" },
    { type: "code", lang: "js", code:
`function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);   // undefined = unknown yet

  useEffect(() => {
    // On boot: try the refresh cookie → /me. No token in storage at all.
    bootstrapSession()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  if (user === undefined) return <SplashScreen />;   // avoid flash-of-login
  return <AuthCtx.Provider value={user}>{children}</AuthCtx.Provider>;
}

function RequireAuth({ roles, children }) {
  const user = useContext(AuthCtx);
  const location = useLocation();
  if (!user)
    return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.some((r) => user.roles.includes(r)))
    return <AccessDenied />;
  return children;
}
// Caveat to say out loud: this gates RENDERING only.
// The API enforces the real authorization on every request.` },

    { type: "h2", text: "Interview Questions" },
    { type: "qa", items: [
      { q: "Walk me through what's inside a JWT and how verification works.", a: "Three base64url parts: header (alg, typ), payload (claims: sub, exp, iat, custom roles), signature. The server signs header+payload with a secret (HS256) or private key (RS256); verification recomputes/validates the signature and checks exp/nbf/iss/aud. Crucial distinctions: signed ≠ encrypted (anyone can READ the payload — no secrets in it); verification proves integrity and origin, not freshness beyond exp. RS256 lets services verify with a public key without sharing the signing secret — the microservices answer." },
      { q: "How do you log a user out — really?", a: "Client: wipe in-memory token and user state, clear query caches (React Query clear — cached personal data outlives logout otherwise!), redirect. Server: invalidate the refresh token (family) and clear cookies with Set-Cookie expiry. The JWT subtlety: a stateless access token remains technically valid until exp — mitigations are short expiry, a denylist for high-security apps, or accepting the 5-minute window. 'Logout of all devices' = revoke every refresh token for the user." },
      { q: "SameSite cookies — Lax vs Strict vs None?", a: "Controls when cookies ride cross-site requests. Strict: never sent cross-site — maximal CSRF protection but breaks landing logged-in from external links. Lax (modern default): sent on top-level GET navigations, not on cross-site POSTs/subrequests — CSRF protection for mutations with sane UX. None: always sent, requires Secure — needed for genuine cross-site setups (embedded widgets, separate API domain with credentials). SameSite is the first CSRF defense; Origin-header checks and CSRF tokens layer on top." },
      { q: "Why is the implicit OAuth flow deprecated?", a: "It returned tokens directly in the URL fragment after redirect — exposed to browser history, referrer leaks, and interception, with no client authentication at exchange time. Authorization Code + PKCE fixes it: only a one-time code travels via redirect, and the exchange requires the code_verifier that never left the client — an intercepted code alone is useless. All modern SPA/mobile guidance is Code+PKCE." },
      { q: "Where would you enforce role-based access in a React + API app?", a: "Three layers with different jobs: (1) API — the real enforcement, every endpoint checks the authenticated principal's permissions against the resource; (2) route/middleware level — redirect unauthenticated users, gate admin routes (UX + reduced attack surface); (3) component level — hide/disable actions the user can't take (pure UX). Model permissions as capabilities from the server (user.can.editOrders) rather than duplicating role→permission logic client-side, so the two never drift." },
      { q: "Access token expired mid-session — the user clicks Save. What should happen?", a: "Nothing visible. The API returns 401, the client's single-flight refresh exchanges the refresh cookie for new tokens, the original request retries with the new access token, and the save succeeds — user sees a normal success. Only if refresh fails (revoked/expired) do you redirect to login — preserving the unsaved work (draft to storage) and the return-to location. Bonus: proactive refresh before exp avoids even the retry latency." },
    ]},

    { type: "h2", text: "Scenario Questions" },
    { type: "qa", items: [
      { q: "Security audit finds your JWT in localStorage. Argue the migration plan.", a: "Risk: any XSS exfiltrates a durable credential. Plan: move refresh to an HttpOnly Secure SameSite=Lax cookie endpoint (/auth/refresh), keep access tokens in memory only, add CSRF protection for the cookie'd endpoints (SameSite + Origin check), rotate refresh tokens with reuse detection, and shorten access-token TTL. Roll out with a dual-read window: accept old storage once, immediately re-issue via cookies, then remove localStorage code. Also add CSP to reduce XSS likelihood itself." },
      { q: "Users get logged out randomly. How do you debug an auth bug like this?", a: "Gather the shape: all users or some? After a duration (token expiry mismatch), an action (a 401-handling bug on 403s?), or a deploy (signing-key rotation invalidating tokens)? Common culprits: refresh race — parallel 401s each rotating the refresh token so one caller's rotation invalidates another's (fix: single-flight + tolerant reuse window); cookie misconfig (Domain/Path/SameSite dropping the cookie on some routes); clock skew rejecting valid exp; server session-store eviction. Reproduce with the Network tab watching the exact failing refresh." },
      { q: "Product wants 'stay logged in for 30 days' — implement it safely.", a: "Long-lived rotating refresh token in an HttpOnly persistent cookie (Max-Age 30d), short access tokens unchanged. Safety rails: rotation with reuse detection (theft kills the family), device/session registry with a user-facing 'active sessions' revoke UI, re-authentication step-up for sensitive actions (changing email/password, payments) regardless of session age, and shorter idle timeouts for high-risk roles. 'Remember me' unchecked = session cookie (dies with browser) instead." },
      { q: "You're integrating 'Login with Google' alongside email/password. What edge cases matter?", a: "Account linking: same email arriving via Google vs password — decide merge policy (verify email ownership before linking, or the classic account-takeover: attacker pre-registers with victim's email via password, victim later OAuths in). Unverified provider emails; users revoking provider access; provider email changes; multiple providers per account; and the UX of 'you originally signed up with Google' hints on the password form. Always issue YOUR session after OIDC verification — never use Google's token as your session." },
    ]},

    { type: "h2", text: "Common Mistakes" },
    { type: "list", items: [
      "Tokens in localStorage; secrets in JWT payloads; trusting client-decoded claims.",
      "No refresh single-flight → rotation races and random logouts.",
      "Treating 403 like 401 (refresh loops) or vice versa.",
      "Frontend-only route guards mistaken for security.",
      "Specific login errors enabling user enumeration; unlimited OTP/login attempts.",
      "Forgetting to clear query caches and drafts on logout (data bleed on shared machines).",
      "Rolling your own crypto/session scheme when Auth.js/Passport/IdP exists.",
    ]},

    { type: "h2", text: "Best Practices" },
    { type: "list", items: [
      "Access token in memory (5–15 min) + rotated HttpOnly refresh cookie; reuse detection.",
      "SameSite=Lax + Origin checks + HTTPS everywhere; CSP as XSS backstop.",
      "One auth module owning: attach, refresh, retry, logout, session bootstrap.",
      "Server-side enforcement on every endpoint; capabilities sent to the client for UX.",
      "Generic auth errors, aggressive rate limits, all-session invalidation on password reset.",
      "Prefer OIDC + PKCE for federation; passkeys on the roadmap.",
    ]},

    { type: "h2", text: "Summary" },
    { type: "p", text: "Auth in one breath: authN is who you are (401), authZ is what you may do (403, server-enforced always); web sessions ride HttpOnly cookies; JWTs are signed-not-encrypted and unrevocable, hence short access tokens + rotating refresh tokens with single-flight refresh; OAuth delegates authorization and OIDC adds identity via Code+PKCE; and the three flows — login, forgot password, OTP — each have enumeration, rate-limiting, and session-invalidation details that separate people who've shipped auth from people who've read about it." },
  ],
};
