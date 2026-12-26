# Security and privacy for sites

Front-end hardening for content sites, portfolios and marketing sites: the parts a front-end agent touches.
Headers, CSP, env and secrets are owner territory: **say so before changing any of them**, and never weaken a
policy to make a feature work. For platform-specific placement (config file, middleware, edge rules), read the
host's documentation.

## 1. Content-Security-Policy

**Goal:** no `'unsafe-inline'` and no `'unsafe-eval'` in `script-src`, and nothing loaded from origins you
didn't choose.

- **Start report-only.** Ship `Content-Security-Policy-Report-Only` for a few days (or a full e2e run), fix
  every violation, then enforce. A policy that breaks the site gets loosened in a panic.
- **Bundle scripts as files** under a hashed path so `'self'` covers them. Configure the bundler never to inline
  scripts.
- **Hash the few inline scripts you need** (theme before paint, service-worker registration, a hero bootstrap)
  rather than allowing `'unsafe-inline'`. Static sites can't use per-request nonces; hashes work everywhere.
- **Automate the hashes from the build output**: a script parses the built HTML, hashes every inline
  `<script>` body (`sha256-` + base64 of the exact bytes), writes them into the header config, and **the verify
  gate fails when they drift**. Editing one character of an inline script otherwise breaks production silently.
- **Client-side routers** swap pages without a new response, so the first page's policy must allow every page's
  inline scripts: use the union of all hashes site-wide.
- Typical static-site policy, then add only what a feature proves it needs:

```
default-src 'self'; script-src 'self' 'sha256-…'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none';
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
upgrade-insecure-requests
```

  `style-src 'unsafe-inline'` is a common, lower-risk compromise (style attributes are hard to avoid); drop it if
  the stack allows. Bot-check widgets, embeds and payment forms each need their origins in `script-src`/
  `frame-src`/`connect-src`: add the exact origin, never a wildcard.
- **Test under the real header.** Serve the production headers in the local preview (read the deploy config) and
  run e2e in Chromium, WebKit and Firefox; fail on any `securitypolicyviolation` event or console CSP error.
  Things that only break under CSP: routers loading `data:` or `blob:` modules, libraries using `eval`/`new Function`,
  inline `onclick` attributes, CDN-hosted admin or CMS bundles (self-host them).

## 2. Security headers

| Header | Value | Why |
|---|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | HTTPS only. Add `preload` only once every subdomain serves HTTPS |
| `X-Content-Type-Options` | `nosniff` | No MIME sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Don't leak paths and queries to other sites |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` (list what you don't use) | Blocks features for you and any embed |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolates the window from cross-origin popups |
| `frame-ancestors` (CSP) | `'none'` or `'self'` | Clickjacking; replaces `X-Frame-Options` (send both if old browsers matter) |

**Referrer-Policy gotcha:** `no-referrer` makes the browser send `Origin: null` on same-site form POSTs, and
framework CSRF/origin checks reject them as cross-site. Pages that submit forms need `same-origin` or
`strict-origin-when-cross-origin`.

Cache headers belong to the same review: hashed assets `public, max-age=31536000, immutable`; HTML
`max-age=0, must-revalidate` (or a short CDN TTL with revalidation); never `immutable` on unhashed files.

## 3. Public form endpoints

Treat every public POST as hostile. Order checks **cheapest first**, so abuse never reaches paid or slow services:

1. **Rate limit at the edge** (WAF or platform rule) → 429.
2. **Method and origin**: POST only; `Origin`/`Sec-Fetch-Site` same-origin.
3. **Validation** with length caps and allowlists: enums for choices, strict email regex that rejects
   `<>,;:"` and newlines (nothing can add a recipient or header), path params by regex.
4. **Honeypot field** → pretend success silently. **Minimum fill time** (a few seconds) → same.
5. **Bot protection, verified server-side**: check success, expected action, hostname allowlist, token length
   cap, with a timeout. A client-side widget alone proves nothing.
6. **Send** through the provider's REST API as JSON fields, never hand-built SMTP headers; collapse whitespace in
   subjects. Every upstream call gets a timeout (about 10 s) and a clear 502 path.

Rules around it:
- **Fail closed**: if a secret is missing in production, return 503; never skip the check.
- **No auto-replies** to the submitted address: that makes the form an email-bombing relay. Confirm on the page,
  with a reference ID if useful.
- **Work without JS**: a plain POST that answers `303` to `?sent=1` or `?error=code`, shown with `:target` or
  server-rendered state. Load third-party widgets on first focus in the form, in a reserved box (no layout shift).
- **Links in emails are confirm-only GETs.** Mail scanners prefetch links, so a GET must never approve, delete or
  unsubscribe. Sign links with an HMAC over id + action + expiry, compare in constant time, then show a page whose
  POST does the work.
- **Previews stay functional and separate**: provider test keys in preview, separate data namespace, secrets and
  deploy hooks; production checks untouched.
- **Keep the handler framework-free** (env, fetch, clock injected) and unit-test the risky paths: 403, 400, 429,
  503, upstream timeout, honeypot, success redirect.

## 4. Third-party scripts

- **Budget them.** Each one is a dependency on someone else's uptime, privacy policy and security. List every
  third-party origin the site loads; the default answer to a new one is no.
- **Prefer self-hosting** (fonts, small libraries, admin bundles): fewer origins in the CSP, no supply-chain
  swap, no visitor IP leak.
- **If loaded from a CDN, pin the exact version and add SRI**: `<script src="…@1.2.3/x.min.js"
  integrity="sha384-…" crossorigin="anonymous">`. Never `@latest` or an unversioned URL.
- **Load on intent**, after `load` and idle, or on first interaction; never on the critical path. Prove the cost
  with before/after Lighthouse.
- **Embeds** (video, maps, social): use a click-to-load facade; the real iframe gets `loading="lazy"` and a
  `sandbox` with only the permissions it needs.

## 5. Privacy-respecting analytics

- **Cookieless by default**: no persistent identifiers, no person profiles, no session replay. Then no consent
  banner is needed in most jurisdictions (check yours) and the site stays fast.
- **First-party proxy**: send events to a same-origin path rewritten to the vendor. CSP stays `'self'`, and
  blockers that target vendor domains don't skew the data. Disclose it in the privacy page.
- **Bundle a pinned SDK** and disable remote config and remote script injection. Then read the debug output:
  features that needed a remote file stop silently.
- **Scrub before sending**: allowlist query parameters (drop everything else, including tokens, emails, search
  text); strip queries from referrers; normalise trailing slashes; never capture text visitors typed.
- **Honour Do Not Track and Global Privacy Control** by not loading at all. Discard IPs at the vendor.
- **Filter preview and test hosts** out of dashboards. Note the blind spot: bot-filtered analytics never show
  headless tests or most agents.
- **Write a plain privacy page** listing what is collected, by whom, for how long, and the contact channel.

## 6. Secrets hygiene

- Secrets live in the host's environment settings, never in the repo, client bundles or `PUBLIC_*`/`NEXT_PUBLIC_*`
  variables. Grep the built client output for known secret prefixes before shipping.
- Commit a `.env.example` with names and comments, no values; `.env*` stays in `.gitignore`.
- **Never paste secrets into an agent session.** If one is pasted, treat it as leaked and add rotation to the
  launch checklist.
- Avoid destructive env CLI commands (remove, overwrite) that can target production by default; scope to the
  preview environment explicitly.
- Personal addresses never appear in code or docs: use a role alias (e.g. `hello@`) that forwards.

## 7. Service worker caching

- **Never cache HTML cache-first.** HTML is network-first with a cache fallback (offline page); otherwise visitors
  are stuck on an old deploy with deleted asset hashes.
- **Version the cache per build** (a build ID in the cache name) and delete old caches in `activate`.
- **Cache-first only for content-hashed assets.** Unhashed fonts and images get stale-while-revalidate.
- **Bypass** API routes, form POSTs, the analytics proxy path and anything authenticated.
- **Ship a kill switch**: a no-op worker that unregisters itself, ready to deploy if caching goes wrong.
- The worker script itself must be served with `Cache-Control: no-cache` so updates are found.
