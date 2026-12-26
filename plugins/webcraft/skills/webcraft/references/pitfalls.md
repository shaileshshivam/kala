# Pitfalls: a field log

Real problems hit while building and shipping a production site with an AI agent, each reduced to
**problem → cause → rule**. None of them were caught by type checks or unit tests. Read the section that matches
the work before starting it; most cost a revert or a production bug the first time.

## 1. Owner approval and design process

- **A redesign passed every gate and was still rejected.** Type check, build, axe and e2e were green; the owner
  reverted the page because it had lost its framing, art and texture. → Green tests say nothing about taste, and
  nobody had looked at before/after images. → **Tests gate correctness; people gate aesthetics.** Never merge a
  visual change on automated checks alone. Show before/after at phone and desktop widths and wait for a yes.
- **"Declutter" was read as "remove the decoration".** → The request meant fewer words. → **Cut copy, repeated
  labels and redundant meta lines first; keep the craft.** Propose removing visual elements separately, as a question.
- **A loosely named element got the wrong redesign.** "The contact cards feel small" meant the closing CTA bands
  on other pages, not the contact form. Full revert. → **When a request names a UI element vaguely, confirm which
  component (by name or on a screenshot) before touching anything.** Approved areas stay locked unless named.
- **The first audit was rejected as "surface level".** It was a screenshot skim. → **An audit is measurements
  plus screenshots**: target sizes, font and field sizes, characters per line, image DPR, safe areas, hover
  guards, landscape, dark, Lighthouse. Script the probes so they re-run (`scripts/site-audit.mjs`).
- **Big-bang changes are hard to review.** → **Write the plan down, record owner decisions verbatim at the top,
  fix tokens and shared components first, then pages.** Tag a known-good state before any risky merge so a revert
  is one command.
- Risky visual ideas go to an unshipped sandbox route with 3–6 options side by side (`aesthetic-direction.md` §6).
  Locked areas are handled by scoped media queries plus a zero-pixel diff (`retrofit-workflow.md`).

## 2. Interaction, the top layer and the custom cursor

- **A custom cursor vanished inside modals.** `showModal()` puts the dialog in the top layer, above every
  z-index, so the cursor (z-index 10000) rendered beneath it while the native cursor was hidden. → **The top layer
  (`<dialog>`, `popover`, fullscreen) beats z-index.** Anything that must sit above it must itself be top-layer
  (e.g. a manual popover re-shown after the dialog opens) or the native affordance must come back. Test custom
  cursors inside every dialog, popover and fullscreen view.
- **An animated headline flew hundreds of pixels toward the pointer on first load.** A hover script wrote the
  pointer offset to custom properties on an ancestor; a keyframe read `var(--x, 0)`. The fallback never applied
  because the property was inherited. Headless runs have no pointer, so CI never saw it. → **Custom properties
  inherit.** Namespace them per feature and declare every value an animation reads on the animated element itself.
  Test pointer-driven effects with a real pointer position.
- **Hover stuck after tap**: about 200 `:hover` rules, a dozen guarded. → Wrap hover-only effects in
  `@media (hover: hover) and (pointer: fine)`; desktop is unchanged by it.
- **Theme flashed on load.** A hydrated component held the theme in state. → **Set the theme before first paint
  with a tiny blocking inline script** on the root element; switch icons by CSS; enable colour transitions only
  during an explicit toggle.
- **Reveal-on-scroll hid content** without JS, in print, and after fast anchor jumps. → **The hidden state of an
  entrance animation must depend on JS having run** (e.g. only under `html.js`), never apply in print, and reveal
  anything already above the viewport on init.
- **`overflow-x: hidden` on the body broke scroll-driven animations and sticky elements.** It creates a scroll
  container. → **Use `overflow-x: clip`** for horizontal overflow guards.
- **A text shimmer clipped a non-Latin headline.** `background-clip: text` plus `line-height: 1` cut the
  script's top stroke; letter-spacing broke connected glyphs; synthetic italic looked wrong. → **Test display
  effects on every script you render**; never letter-space connected scripts; load a real font per script (subset
  it) rather than relying on OS fallbacks.
- **Custom controls** (select, menu, drawer) failed axe and keyboard checks until rebuilt to the full ARIA
  pattern. → Prefer native controls. A drawer is a `div role="dialog"`, not a `nav` with a dialog role. Keep
  focus on a busy submit button with `aria-disabled`, and announce outcomes through `role="status"`.

## 3. Layout consistency

- **Sizes drifted between pages**: hero cards of different heights, one closing band narrower than other
  sections, a fixed-width form inside a wider column. One small card among large ones reads as a bug. → **Define
  page skeletons and size tokens once** and audit every page for the odd one out (width, height, padding,
  alignment), at several widths.
- **Copied components drifted.** Section headers, CTA bands, dialogs and close buttons were hand-rolled per page.
  → **The third copy of a pattern becomes a component.** One dialog family (scrim, close button, scroll lock,
  enter/exit) removed a whole class of bugs.
- **Decorative systems leaked into functional UI**: ornamental numerals as nav labels, a round button in a
  square, hard-shadow language. → Decide where decoration may appear; keep labels, nav and forms plain. Every
  shape must belong to the system.
- **Texture everywhere read as flat.** → Texture is a hierarchy layer (on the background, with plain surfaces
  above it), not a global filter.
- **Contrast failures hid in accents and dark mode**: accent text at 2.6:1, a "ghost" token used for real text,
  white on red at 3.8:1 in dark, hard shadows that vanished on dark surfaces. → Every colour token needs a
  text-safe variant and a dark value; check contrast per theme; never use decorative tokens for text.

## 4. Link previews (OG cards)

- **The first card led with a tagline and no identity**, and the chat app printed the description under it, so
  it read twice. → **A card shows who or what** (name, face or logo, page title), not a repeat of the description.
- **Square crops cut the text.** Some apps crop 1200×630 to a square or a narrow strip. → Keep content in a
  centre-safe area.
- **Preview caches hide fixes.** LinkedIn and chat apps cache cards for days. → Generate PNG cards at build time,
  one per published page; check `og:image` returns 200 `image/png`; re-scrape with each platform's inspector.

## 5. PWA and manifest

- **DevTools warned "richer install UI won't be available"** and flagged an icon error. → No `screenshots` with
  `form_factor: "wide"` and `"narrow"`; an SVG icon declared with `sizes: "any"` that Chrome couldn't use for
  installability. → **Manifest icons are PNG (192, 512, plus a maskable one); add wide and narrow screenshots;
  keep the SVG only as the `<link rel="icon">`.** Re-check the Application panel after every manifest change.

## 6. CSP, headers and the service worker

- **Inline scripts needed `'unsafe-inline'`.** → Hash them instead, generated from the build output, and fail
  the gate when hashes drift. With client-side navigation the first page's policy must cover every page's inline
  scripts. Details in `security-and-privacy.md` §1.
- **The CSP broke features only once the real header applied**: a router loading a `data:` module, a bot-check
  widget needing its origin in `script-src` and `frame-src`, a CDN-hosted admin bundle. → **Serve the production
  headers locally and run e2e under them in all three engines; the console must show zero violations.**
- **Stale HTML after deploys.** → Never cache HTML cache-first; version the service worker per build; mark only
  content-hashed files immutable (`security-and-privacy.md` §7).

## 7. Forms and email

- **Same-site POST rejected as cross-site.** A confirmation page sent `Referrer-Policy: no-referrer`, so the
  browser posted `Origin: null` and the framework's origin check refused it. → Pages that submit forms use
  `same-origin` or `strict-origin-when-cross-origin`.
- **Mail scanners "clicked" action links.** → Links in emails open a confirmation page; only a POST changes state.
- **Auto-reply emails turn a form into a spam relay** for any address a stranger types. → Confirm on the page.
- **Bot-check widgets rejected preview hostnames.** → In preview, swap in the provider's test keys and namespace
  preview data away from production; never loosen production checks to make previews work.
- Full layering for public endpoints: `security-and-privacy.md` §3.

## 8. Analytics and privacy

- **A web-vitals feature stopped silently** after remote script loading was disabled; the attribution helper
  needed a remote file. → After locking down an SDK, read its debug output for disabled features.
- **A namespace import pulled every SDK extension** (+67 KB). → Named imports; check chunk sizes after adding any SDK.
- **The same page showed as several rows** (trailing slash, query strings). → Normalise paths and allowlist
  query params client-side before sending.
- Cost and privacy rules: `security-and-privacy.md` §5.

## 9. Routing and deploy

- **A content-negotiation feature 404'd in production while tests passed.** On the host, static files are matched
  before config rewrites, and the rewrite target only knew server-rendered routes. The local test replayed the
  route with the rewritten URL, so it couldn't see the bug. → **Tests must resolve requests the way the real
  platform does, and every routing feature gets a post-deploy `curl` check.** Prefer static files (`/page.md`) to
  clever rewrites.
- **A preview build failed** on the package manager blocking dependency install scripts. → Pin the runtime and
  package-manager versions (`packageManager`, corepack) and reproduce the host's install locally.
- **Proxying a host that already terminates TLS** adds a second cache and redirect layer to debug. → DNS-only
  in front of a managed host; don't migrate hosts right before launch.
- **Prerender by default.** Even user-generated content can be read at build time, with a rebuild hook on change.

## 10. Agent working practice

- **Claimed things without checking** ("this page has no CTA title": it did). → Read the code before asserting.
- **A bulk `sed` inserted a duplicate export outside the frontmatter**, which rendered as page text. → After any
  mechanical multi-file edit, build and grep the output.
- **Rewriting a JSON config through a serializer reformatted the whole file.** → Make surgical text edits to config.
- **Importing frequently edited app config into the build config** restarted the dev server on every edit.
  → Keep build-config imports minimal (read flags from a small JSON file); isolate dev and build caches.
- **A stale dev server on the port** produced baffling module errors. → Check what holds the port before debugging.
- **Worktree subagents branched from `main`, not the working branch.** → Tell them the base to reset onto.
- **Probe scripts outside the repo couldn't resolve dependencies.** → Keep probes in the project's scripts dir.
- **A secret was pasted into the chat.** → Treat it as leaked: rotate it before launch.
- **Corrections were repeated across sessions** until each was written down. → Turn every owner correction into
  a short written rule (what, why, how to apply) in the project's instructions or the agent's memory.
- **"No code changes" means discuss only.** Re-evaluate earlier suggestions on merit instead of defending them.
