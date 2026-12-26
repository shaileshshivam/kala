# Agent-ready sites

Sites are now read by AI agents, answer engines and crawlers as well as people. Agents mostly see what assistive
technology sees: the DOM, the accessibility tree, link text, form labels, structured data. A site that is accessible,
semantic and server-rendered is already most of the way there. The second half of this file is how an AI agent
should behave when it does design work on a site.

## 1. The accessibility tree is the agent interface

- **Semantic HTML first**: `header`, `nav`, `main`, `article`, `aside`, `footer`, one `h1`, headings in order,
  `<button>` for actions, `<a href>` for navigation. A `div` with a click handler is invisible to agents and to
  screen readers alike.
- **Every control has a stable accessible name** from visible text or a `<label for>`. Icon-only buttons get
  `aria-label` that matches what the icon means ("Search", "Open menu"). Names don't change with state; state goes
  in `aria-expanded`, `aria-pressed`, `aria-current`.
- **Names are stable across builds.** Agents and tests target "button named Send", not `.btn-x7f3`. Don't rename
  labels casually; don't encode meaning only in classes.
- **Links say where they go**: "Read the case study", not "Click here". Agents summarise pages by link text.
- **Landmarks and lists** are navigation for machines. In Safari, restore list semantics with `role="list"` on
  styled lists (see `browser-differences.md` §7).
- Test with the accessibility tree, not the pixels: Playwright `locator.ariaSnapshot()` or
  `getByRole(...)` locators. If a locator by role and name can't find it, an agent can't either.

## 2. Forms agents (and autofill) can complete

- Visible `<label>` per field; instructions in the label or `aria-describedby` helper text, never only in
  `placeholder`.
- Correct `type`, `inputmode` and **`autocomplete` tokens**: `name`, `email`, `tel`, `organization`,
  `street-address`, `postal-code`, `country`, `username`, `current-password`, `new-password`, `one-time-code`,
  `cc-number`. Autofill, password managers and agents all key off these.
- Native validation attributes (`required`, `minlength`, `pattern`, `type="email"`) declare the contract
  machine-readably. Errors appear as text next to the field and are tied to it with `aria-describedby`.
- One form, one clear submit `<button type="submit">` with a specific name ("Send message"). The success state is
  text on the page, not only a toast that disappears.
- Don't block paste, and don't hide fields behind hover or custom widgets that ignore keyboard input.
- Bot protection (CAPTCHA, Turnstile and similar) is an owner decision: it will stop some legitimate agents. Say so
  rather than silently removing or adding it.

## 3. Content that exists without JavaScript

- **Server-render or prerender content.** Many crawlers and agents fetch HTML without running scripts. Text that
  only appears after hydration, a click, or a scroll listener may not exist for them.
- Collapsed content lives in `<details>` (in the DOM, find-in-page searchable) rather than being fetched on click.
- Real URLs for real states: each article, project, tab or filtered view that matters has its own linkable URL.
  Use `<a href>` for navigation even inside an SPA.
- Infinite scroll gets a paginated fallback (`?page=2`) with links.
- Images carry meaning in `alt`; charts have a text or table alternative.

## 4. Metadata and machine-readable surfaces

- **Clean URLs and canonicals**: one canonical URL per page (`<link rel="canonical">`), consistent trailing-slash
  policy, `www` or apex chosen once with redirects for the other.
- **Sitemap** (`/sitemap.xml` or an index) listing only public, canonical pages; referenced from `robots.txt`.
- **Structured data (JSON-LD)**: `WebSite`, `Person` or `Organization`, `BreadcrumbList`, `Article`/`BlogPosting`
  with `datePublished`/`dateModified`, `author`; `sameAs` links to profiles. Validate with schema.org's validator
  or the Rich Results Test. Mark up only what's visible on the page.
- **Link previews**: `og:title`, `og:description`, `og:image` (1200×630, text legible at thumbnail size, under about
  1 MB), `og:url`, `twitter:card=summary_large_image`. Preview it in the major chat apps; they crop differently.
- **`llms.txt`**: a proposed (not standardised) Markdown index at the site root listing the important pages with
  one-line descriptions. Cheap to generate from the content collection at build time; keep it in sync automatically.
- **Markdown twins and content negotiation**: serve a clean Markdown version of each content page at a predictable
  URL (e.g. `/page.md`), advertise it with `<link rel="alternate" type="text/markdown" href="…">`, and optionally
  answer `Accept: text/markdown` on the canonical URL with that same content (send `Vary: Accept`). Agents get the
  content without navigation chrome, at a fraction of the tokens. Generate from the same source as the HTML, and
  only for published content.
- **RSS/Atom feed** for content sites: still the most reliable machine-readable update stream.

## 5. Crawler policy is the owner's decision

`robots.txt` can allow or disallow AI crawlers by user agent (for example `GPTBot`, `ClaudeBot`, `CCBot`,
`PerplexityBot`, `Google-Extended`, `Applebot-Extended`; names change, so check each vendor's documentation).
There's a real trade-off: blocking keeps content out of training sets and some answer engines; allowing makes the
site discoverable and quotable in AI answers. robots.txt is advisory, not access control. Present the options and
let the owner choose; never change crawler policy as a side effect of other work.

## 6. WebMCP (experimental)

WebMCP is a proposal for pages to expose their own functionality as tools that an in-browser AI agent can call,
through declarative annotations on HTML forms and a JavaScript API for registering tools. At time of writing it
is a **Chrome origin trial**: experimental, Chromium only, and the API may change or be withdrawn. Treat it as an
experiment behind feature detection, never as the only way to complete a task. Semantic HTML and good forms
(§1–2) remain the interface that works for every agent today.

## 7. Agent working practice for design work

When an AI agent is doing the design or front-end work itself:

- **Read the project's rules first**: its instructions file, design-system docs, locked or approved areas, deploy
  rules. Never push, deploy or publish without the owner's explicit go.
- **Measure with scripts.** Run the audit script, Lighthouse and computed-style counts before proposing changes, and
  again after. Numbers are the evidence; adjectives are not.
- **Screenshot and actually look.** Open the images at the sizes that matter (360/390/430, landscape, dark) and
  inspect them, rather than assuming CSS did what it says. Look at before and after side by side.
- **Never change locked areas.** Scope changes (phone-only media queries, a new component variant) so frozen areas
  are untouched, and if a change would touch one, ask.
- **Prove no regressions with pixel diffs** of every page at every locked width (see `retrofit-workflow.md`).
  "Zero changed pixels on desktop" is a result you can show; "should be unchanged" is not.
- **Run the project's gates** (type check, build, link and SEO checks, tests) and treat warnings as open items.
- **Verify on real devices or say you didn't.** List the checks emulation can't cover (keyboard, safe areas,
  iOS hover, thermal throttling) as owed.
- **Cite sources for platform claims**: browser support from webstatus.dev, caniuse or MDN with the date checked;
  WCAG criteria by number. Don't state support from memory.
- **Small, reviewable commits**, one concern each, with before/after evidence in the description.
- **Report honestly**: what was done, what was measured, what wasn't verified, what failed, and what remains a
  judgment call for the owner. Never describe an unverified change as done.
