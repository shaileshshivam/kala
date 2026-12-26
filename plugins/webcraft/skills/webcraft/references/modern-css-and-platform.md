# Modern CSS and platform features

The platform now does natively what used to take JavaScript, preprocessors or fragile hacks. Native features are
faster, accessible by default and survive refactors. Support data is Baseline status as of late 2026; re-check
anything marked "limited" on webstatus.dev or caniuse before you rely on it.

**Support vocabulary.** *Widely available*: in every major engine for 30+ months, use freely. *Newly available*:
in every major engine recently; fine for most sites, but older iPhones that don't update stay behind, so keep a
fallback when the feature carries content. *Limited*: not in every engine; progressive enhancement only.

**The rule for anything not widely available:** the page must work without it. Gate with `@supports`, a JS feature
check, or a declaration the browser drops harmlessly, and write the fallback first.

```css
.card { display: block; }                       /* works everywhere */
@supports (anchor-name: --x) { /* enhancement */ }
@supports not selector(:popover-open) { /* fallback-only tweaks */ }
```

## Layout

- **Container size queries** (`container-type: inline-size` + `@container (width > 30rem)`). Components respond
  to their slot, not the viewport, so one card works in a sidebar and a full-width grid. *Widely available.*
  Units `cqi`/`cqb` size type to the container. **Mobile note:** replaces most phone breakpoints inside components;
  keep media queries for page layout and user preferences.
- **Container style queries** (`@container style(--density: compact)`). Components react to a token value set
  on an ancestor. *Newly available since May 2026.* Fallback: a `data-*` attribute selector for anything core.
- **Container scroll-state queries** (`container-type: scroll-state`; stuck, snapped, scrollable, scrolled).
  Style a sticky header when stuck, show scroll shadows. *Chromium only.* Fallback: IntersectionObserver or a
  scroll listener, or accept the static state.
- **Subgrid** (`grid-template-rows: subgrid`). Card titles, bodies and buttons align across siblings without fixed
  heights. *Widely available.*
- **Intrinsic sizing** (`min-content`, `max-content`, `fit-content`, `minmax()`, `auto-fit`). Grids that reflow
  without breakpoints: `grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr))`. The inner `min()`
  stops overflow at 320 px. *Widely available.*
- **Fluid sizing** (`clamp(min, rem + vw, max)`). One declaration replaces a ladder of breakpoints for type and
  spacing. *Widely available.* Always keep a rem term and max ≤ 2.5× min so zoom still reaches 200% (WCAG 1.4.4).
- **Viewport units** `svh`/`lvh`/`dvh`. *Widely available.* `svh` for hero min-heights (stable), `dvh` for
  overlays; precede with a `vh` line. Details in `platform-quirks.md` §1.
- **Native masonry / grid lanes.** *Limited (Safari 27.2 only at time of writing).* Use `grid-auto-flow: dense`
  today and feature-detect the rest. `flex-wrap: balance` (*Chromium only*) evens wrapped tag rows; falls back to `wrap`.

## Selectors and architecture

- **`:has()`** styles a parent from its children: `label:has(:checked)`, `.card:has(img)`, `form:has(:user-invalid)`.
  Deletes a class of JS state toggling. *Widely available.* Don't nest `:has()` or put pseudo-elements inside it.
- **`:user-invalid` / `:user-valid`.** Error styles only after interaction, not on page load. *Widely available.*
- **Native nesting.** Group related rules without a preprocessor. Supported in all engines since late 2023
  (check webstatus.dev if you target older iOS). Nest for readability, not to mirror the DOM.
- **Cascade layers** (`@layer reset, base, tokens, components, utilities;`). Declare order once; specificity wars
  end because a later layer beats an earlier one regardless of selector weight. *Widely available.* Third-party CSS
  goes in a low layer. Use `:where()` inside layers to zero out incidental specificity.
- **`@scope (.card) to (.content)`.** Proximity-based styling and donut scopes, which nesting can't express (nested
  light/dark themes resolve to the nearest one). Recent in Firefox; check support. Fallback: plain class selectors.
- **`@property`** registers a custom property with a type, so it animates (gradient angles, numeric tokens) and
  has a safe initial value. *Newly available since Jul 2024.* Unregistered fallback: the value just jumps.
- **Custom properties as tokens.** Tiers and naming are in `design-systems.md`. Prefer built-ins over variables
  where they exist: `currentColor`, `inherit`, `em`, `cqi`.
- **`@function`** (custom CSS functions). *Chromium only.* Not for production design systems yet.

## UI primitives

- **`<dialog>` + `showModal()`.** Focus trap, inert background, Esc, top layer, `::backdrop`. *Widely available.*
  `closedby="any"` (light dismiss) is *not in Safari*; add a backdrop-click handler as fallback.
  **Mobile note:** stop background scroll with `overscroll-behavior: contain` on `dialog` and on `dialog::backdrop`
  (with `overflow: hidden`). Non-scrollable containment is not in Safari yet; never lock scroll by setting
  `overflow: hidden` or `position: fixed` on `body` (scroll jumps, sticky breaks).
- **`popover`** attribute + `popovertarget`. Non-modal menus, toasts, flyouts in the top layer with light dismiss,
  no z-index. *Newly available since Jan 2025 (iOS 18.3).* Fallback: the OddBird polyfill, loaded only when
  `!('popover' in HTMLElement.prototype)`.
- **Invoker commands** (`<button commandfor="dlg" command="show-modal">`; also `close`, `toggle-popover`, custom
  `--name`). Zero-JS open/close with correct ARIA. *Newly available since Dec 2025 (Safari 26.2).* Detect with
  `'commandForElement' in HTMLButtonElement.prototype`; polyfill or a click listener otherwise. Inside a form, give
  command buttons `type="button"`. Don't combine with `popovertarget` on one button.
- **`interestfor`** (hover/focus/long-press previews, hovercards). *Chromium only, experimental.* Never the only
  path to information.
- **Anchor positioning** (`anchor-name`, `position-area`, `position-try-fallbacks: flip-block`). Tooltips and
  menus that stay on screen. Not in Firefox at time of writing; check webstatus.dev for the exact engines you
  target. Fallback: absolute positioning or set `top`/`left` from `getBoundingClientRect()` on `beforetoggle`.
- **Customizable `<select>`** (`appearance: base-select`, `::picker(select)`). Branded selects that stay native.
  *Limited (Chromium, Safari 27; not Firefox).* **Mobile note:** opting in replaces the iOS wheel picker with a
  web-rendered menu; keep the native picker unless the design really needs it.
- **`field-sizing: content`.** Textareas and inputs that grow with their text, no JS. *Newly available since Jun 2026.*
  Fallback: fixed rows plus `resize: vertical`.
- **`<details>`/`<summary>`** with `name` for exclusive accordions (*newly available since Sep 2024*) and
  `::details-content` for styling (*newly available since Sep 2025*). Content stays find-in-page searchable.
- **`hidden="until-found"`** keeps collapsed tab or accordion content searchable and linkable. *Not in Safari.*
  Prefer `<details>`, which already works everywhere.
- **`accent-color`** brands native checkboxes, radios and progress. Listed as limited in Baseline data (Safari 26.2
  for full support); it degrades to default colours.

## Motion

All of these are enhancements; wrap movement in `@media (prefers-reduced-motion: no-preference)`.

- **Same-document view transitions** (`document.startViewTransition(update)`). Animated state changes and SPA route
  swaps. *Newly available since Oct 2025.* Fallback: run `update()` directly. Element-scoped transitions are
  *Chromium only*.
- **Cross-document view transitions** (`@view-transition { navigation: auto; }` on both pages). App-like page
  changes for plain multi-page sites. *Chromium and Safari 18.2+; not Firefox.* Fallback is a normal navigation, so
  it's free to add. Name shared elements with `view-transition-name`; keep durations short on phones.
- **`@starting-style`** animates an element's first render (dialogs, popovers, toasts) without JS.
  *Newly available since Aug 2024.*
- **`transition-behavior: allow-discrete`** lets `display` and `overlay` transition, so exit animations play
  before an element disappears. Property is newly available; transitioning `display` is *not in Firefox* (it just
  hides instantly).
- **`interpolate-size: allow-keywords` / `calc-size()`** animate to `height: auto`. *Chromium only.* Fallback:
  instant open, or a `grid-template-rows: 0fr → 1fr` transition.
- **Scroll-driven animations** (`animation-timeline: scroll()` / `view()`). Progress bars, reveals, parallax off
  the main thread. *Newly available since Oct 2026 (Firefox 159).* Detect with
  `CSS.supports('animation-timeline: scroll()')`; fallback IntersectionObserver or no effect.
  **Mobile note:** never scroll-jack; keep reveals subtle and content visible without the animation.
- **`linear()` easing** for springs and bounces in pure CSS. *Widely available.* Put a keyword easing on a preceding
  declaration and write `linear()` inline, not via a custom property, or both are dropped where unsupported.

## Colour and type

- **`oklch()` / `oklab()`.** Perceptually even lightness, so ramps and dark themes behave predictably. Supported in
  all engines since 2023. Build palettes in oklch; mix in `oklab`.
- **`color-mix(in oklab, var(--accent), white 20%)`** for tints, hover and disabled states from one token. Supported
  in all engines since 2023. Don't mix neutrals `in oklch` (a Chromium bug tints near-greys pink).
- **Relative colour** (`oklch(from var(--brand) l c h / 50%)`). Derive alpha and variants. *Newly available since
  Sep 2024.* Don't rely on lightness-only shifts for big jumps: no gamut mapping yet, results vary.
- **`light-dark(#fff, #111)`** with `color-scheme: light dark`. Both themes in one declaration. *Widely available.*
  For images (`light-dark(url(a), url(b))`) it's newly available since Sep 2026.
- **`contrast-color(var(--bg))`** picks black or white text for an unknown background. *Newly available since
  Apr 2026.* Keep a static `color` outside `@supports` as fallback. Only black or white, so check the result is on-brand.
- **`text-wrap: balance`** for headings (*widely available*); **`text-wrap: pretty`** for paragraphs to avoid
  one-word last lines (*Chromium and Safari 26; not Firefox*). Both are safe to ship; never apply to `*` (cost).
- **`text-box: trim-both cap alphabetic`** trims font leading so text centres optically in buttons and badges.
  *Not in Firefox.* Fallback: hand-tuned padding.
- **Font fallbacks that don't shift.** `font-size-adjust: from-font` (*newly available since Jul 2024*) matches the
  fallback's x-height; for exact metrics, an `@font-face` fallback with `size-adjust`, `ascent-override`,
  `descent-override` (all engines; check old Safari). Cuts CLS from font swaps.
- **`scrollbar-color`** (*newly available since Dec 2025*) with thumb/track ≥ 3:1. Leave `scrollbar-width` at `auto`.

## Performance

- **`content-visibility: auto`** + `contain-intrinsic-size: auto 600px` skips rendering off-screen sections.
  *Newly available since Sep 2025 (Safari 26).* Long pages on phones benefit most. Ignored safely where unsupported.
- **`fetchpriority="high"`** on the LCP image, `low` on below-the-fold carousels. *Newly available since Oct 2024.*
  Never `loading="lazy"` on the LCP image.
- **Speculation rules** (`<script type="speculationrules">` prefetch/prerender with `eagerness: moderate`).
  Near-instant next pages on static sites. *Chromium only;* other browsers ignore the script. Exclude state-changing
  URLs (`/logout`, `/cart` and their `/*` forms); start with prefetch, move to prerender deliberately.

## Adopt order for an existing site

Safest, highest-value first. Each step is independently shippable and invisible where unsupported.

1. `color-scheme` + `theme-color`, `text-wrap: balance` on headings, `text-wrap: pretty` on prose.
2. `svh`/`dvh` replacing bare `100vh`; `clamp()` fluid type with rem terms.
3. `fetchpriority="high"` on the LCP image; font fallback metrics; `content-visibility` on long below-fold sections.
4. `:has()` and `:user-invalid` to delete small JS state toggles in forms and cards.
5. `@layer` around existing CSS (third-party lowest) before adding new components.
6. `<dialog>`/`popover` replacing custom modal and menu code (big accessibility win; test focus return).
7. Container size queries for components that live in more than one slot.
8. Cross-document view transitions and speculation rules (both free where unsupported; respect reduced motion).
9. `@starting-style` + `allow-discrete` entry/exit animations; scroll-driven reveals with fallbacks.
10. Only then the limited features (anchor positioning, customizable select, scroll-state, `interestfor`,
    `calc-size`), each behind `@supports`, each with the fallback tested in Firefox and Safari.
