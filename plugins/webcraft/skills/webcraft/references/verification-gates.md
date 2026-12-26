# Verification gates: what "done" means

"Done" is a set of checks that pass, run the same way every time, plus the human checks no script can do.
Green automated gates prove correctness; they never prove the design is right (`pitfalls.md` §1). Adapt the
commands to the project's stack and package manager; keep the shape.

## 1. One verify command

Give the project a single command that is the definition of done, and run it before claiming anything:

```bash
npm run verify   # = type check && production build && post-build integrity check
```

The post-build integrity check walks the built HTML (no browser needed) and fails on:
- broken internal links and missing anchors (`#id` targets);
- a page without `<title>`, `<meta name="description">` or `<link rel="canonical">`;
- not exactly one `<h1>` per page;
- `og:image` pointing at a file that doesn't exist in the output;
- CSP hash drift (inline scripts whose hashes aren't in the header config, `security-and-privacy.md` §1);
- drafts or hidden pages leaking into the sitemap, feeds or `llms.txt`.

Warnings (a public page linking into a hidden section, a missing alt) are open items, not noise. Keep the checker
a small script in the project's own scripts folder with no network access.

## 2. Screenshots that fail

Taking screenshots is not checking them. A screenshot script should **fail** on:
- uncaught JS errors or console errors;
- horizontal overflow (`document.documentElement.scrollWidth > innerWidth`);
- failed requests for same-origin assets.

Matrix: phone (390) and desktop (1440) × light and dark, full page; add 360/430 and landscape (844×390) for mobile
work. Use a random free port so parallel runs don't collide. Then **open the images and look**: hierarchy,
alignment, the odd-one-out section, dark-mode shadows and contrast.

The skill's own measurement script covers the phone side:

```bash
node <skill-dir>/scripts/site-audit.mjs http://localhost:4321 / /about/ --out .site-audit
node <skill-dir>/scripts/site-audit.mjs http://localhost:4321 / /about/ --engine webkit --widths 320,390 --out .site-audit-webkit
```

It records overflow, target sizes, small text and fields, characters per line, image DPR fit, fixed-element
height and JS errors, with screenshots, and never submits anything. Run it against a production build served
locally, not the dev server.

## 3. Cross-engine e2e under production headers

Most skills verify in Chromium only; Safari is where phone visitors are. Run the same suite in three engines:

```ts
// playwright.config.ts (excerpt)
projects: [
  { name: 'chromium', use: { ...devices['Pixel 7'] } },
  { name: 'webkit',   use: { ...devices['iPhone 15'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
],
webServer: { command: 'npm run preview', url: 'http://localhost:4322' }, // serves real headers
```

Cover, per page: zero console errors and zero CSP violations; axe with no violations; every dialog traps focus,
closes on Esc and returns focus; client-side navigation works and doesn't leak listeners or animation frames
across repeated navigations; forms with upstreams mocked (success, validation error, upstream timeout). The
preview server must apply the production headers from the deploy config, or CSP bugs ship.

## 4. Visual baselines for locked areas

- Pixel-diff (e.g. `pixelmatch` or Playwright's `toHaveScreenshot`) against committed baselines for every page
  and width that is approved or locked.
- **Baselines per OS**: font rasterisation differs between macOS and Linux; store them in `tests/visual/<os>/`.
- **Determinism**: reduced motion on, fonts loaded (`document.fonts.ready`), WebGL/canvas/grain hidden or frozen,
  clock and random seeded, carousels paused.
- **Baselines are approved artefacts.** Update them only after the owner approved the visual change, in the same
  commit, never to make a red diff go away. For a scoped mobile pass the desktop diff must be zero pixels
  (`retrofit-workflow.md`).

## 5. Performance budgets

- Lighthouse, **mobile preset**, median of 3–5 runs per page type, as a CI check:
  performance ≥ 90, accessibility = 100, best practices ≥ 95, SEO = 100.
- Lab targets: LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.1. Field targets (75th percentile): LCP ≤ 2.5 s,
  INP ≤ 200 ms, CLS ≤ 0.1. Lab can't measure INP; don't claim field wins until field data shows them.
- Budget bytes too: JS per page, total transfer, image weight (see `performance.md`). Check chunk sizes after
  adding any dependency.
- Measure, fix the failing metric only, re-measure. Before/after numbers go in the commit or PR description.

## 6. Accessibility: automated plus manual

Automated tools catch roughly a third of real issues. After axe is clean:
- **Keyboard only**: Tab through every page. Logical order, visible focus everywhere, skip link to `<main>`
  visible on focus, nothing focusable hidden, focus never covered by sticky bars, Esc closes overlays.
- **Screen reader**: VoiceOver on iOS (rotor by headings and links) and macOS; TalkBack or NVDA if available.
  Headings outline the page; controls announce name, role and state; async outcomes are announced.
- **Zoom and text**: 200% browser zoom and 200% text size without loss; 320 px reflow.
- **Modes**: dark, `prefers-reduced-motion`, `forced-colors: active` (Windows High Contrast or DevTools emulation).
- `<html lang>` set, and `lang` on passages in another language.

Details per criterion are in `accessibility.md`.

## 7. Post-deploy checks

Write the smoke test before launch and run it on the preview first. Routing and headers are where local tests
lie, because the host resolves requests its own way:

```bash
B=https://www.example.com
curl -sI https://example.com | grep -iE '^(HTTP|location)'            # apex 308 → canonical host
curl -sI $B/ | grep -iE 'strict-transport|content-security|x-content-type|referrer-policy'
curl -s $B/sitemap-index.xml | grep -o '<loc>[^<]*' | sed 's/<loc>//' \
  | xargs -n1 curl -s -o /dev/null -w '%{http_code} %{url_effective}\n'   # sitemap (or child sitemaps) all 200
curl -sI $B/og/default.png | grep -iE '^(HTTP|content-type)'            # 200 image/png
curl -sI -H 'Accept: text/markdown' $B/about/ | grep -i content-type    # only if negotiation is offered
curl -sI $B/old-path | grep -iE '^(HTTP|location)'                      # each redirect you promised
```

Then in a real browser: zero console errors and CSP violations on key pages, one real form submission end to end,
and a link preview pasted into a chat app.

## 8. Release hygiene (go / no-go)

- No secrets tracked: `git ls-files | grep -E '(^|/)\.env'` is empty; env vars are set in the host, not the repo.
- Production dependency audit is clean, or each finding is assessed and written down.
- `robots.txt`, sitemap, canonical URLs and the 404 page exist and are correct for production.
- No image over ~500 KB unless deliberate; no source maps or debug routes exposed unless intended.
- Report as a GO / NO-GO table: check, result, evidence, owner.

## 9. Real devices

Emulation has no safe areas, no on-screen keyboard, no iOS hover quirks, no thermal throttling. Minimum set:
one recent iPhone (Safari), one mid-range Android (Chrome), plus an older or smaller iPhone if analytics show them.
Check forms with the keyboard open, safe areas in landscape, sticky hover, autoplay, the heaviest animated page
for heat and frame rate, and dark mode. How to inspect them remotely: `browser-differences.md` §8. If you didn't
check on a device, **say which checks are still owed**; never imply they passed.

## 10. The report

State what ran and what it returned (numbers, not adjectives), what was looked at by eye, what was not verified
and why, and what needs the owner's decision. "Should work" is not a result.
