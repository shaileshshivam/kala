# Browser differences that bite real sites

Three engines matter: **WebKit** (Safari, and every browser on iOS/iPadOS), **Blink** (Chrome, Edge, Samsung
Internet, most Android browsers) and **Gecko** (Firefox). Chrome on an iPhone is WebKit with a Chrome skin: test
"iOS", not "Chrome on iOS". Since iOS 17.4 the EU allows other engines on iPhone, but in practice treat iOS as
WebKit everywhere. Basic viewport, safe-area, hover and zoom fixes are in `platform-quirks.md`; feature support
is in `modern-css-and-platform.md`. This file is the symptom → cause → fix matrix.

## Contents
1. Viewport, toolbars and the keyboard
2. Fixed, sticky and scrolling
3. Rendering: filters, fonts, scrollbars
4. Form controls
5. Media, power and graphics
6. Install, theming and newer features
7. Safari-only bugs worth knowing
8. Testing without owning every device

---

## 1. Viewport, toolbars and the keyboard

| Symptom | Cause | Fix |
|---|---|---|
| Hero CTA hidden below the fold on iPhone; fine in DevTools | `100vh` = large viewport (toolbar hidden) | `min-height: 100vh; min-height: 100svh;` |
| Full-screen overlay jumps or leaves a gap as the toolbar slides | `svh`/`vh` don't track the toolbar | `height: 100dvh` for overlays and sheets |
| Page zooms in when a field is focused (iOS only) | Field font-size < 16 px | `font-size: max(16px, 1rem)` on fields; never disable zoom |
| Fixed bottom bar floats mid-screen while typing (iOS) | iOS overlays the keyboard; the layout viewport doesn't shrink | Hide fixed bottom UI on `focusin`, or position it with `visualViewport` |
| Layout jumps when the keyboard opens (Android) | Chrome resizes the visual viewport; some layouts react | `interactive-widget=resizes-content` in the viewport meta if you want the layout to resize, then design for it |
| Text grows in landscape (iOS) or on pages without a viewport meta (Android "font boosting") | Text autosizing | Proper viewport meta + `text-size-adjust: 100%` (never `none`) |
| Content under the notch or home indicator | `viewport-fit=cover` without insets | `env(safe-area-inset-*)` padding (see `platform-quirks.md` §2) |

## 2. Fixed, sticky and scrolling

| Symptom | Cause | Fix |
|---|---|---|
| `position: sticky` does nothing | An ancestor has `overflow: hidden/auto` (any engine), or the parent is no taller than the element | Remove the ancestor overflow or use `overflow: clip`; check parent height |
| Page behind a modal still scrolls on iOS | Safari doesn't yet apply `overscroll-behavior` to non-scrollable containers | `<dialog>` + `overscroll-behavior: contain` (works when content overflows); accept the residual on iOS rather than `body { position: fixed }`, which jumps scroll |
| Pull-to-refresh or rubber-band fires inside a drawer or map | Scroll chaining to the document | `overscroll-behavior: contain` on the scroller (supported in all engines for overflowing scrollers) |
| `position: fixed` element jitters or detaches during iOS momentum scroll / zoom | Fixed elements attach to the layout viewport; pinch-zoom moves the visual one | Keep fixed UI small; avoid fixed elements that must align with page content |
| Fixed header covers focused or anchor-linked content | Scroll targets land under the bar | `scroll-padding-top` on `html` |
| A `transform`/`filter` parent breaks a fixed child | Transforms create a containing block for fixed descendants (all engines) | Move the fixed element out, or use the top layer (`<dialog>`, `popover`) |

## 3. Rendering: filters, fonts, scrollbars

| Symptom | Cause | Fix |
|---|---|---|
| Frosted glass missing in older Safari | Older Safari needed `-webkit-backdrop-filter` | Declare both prefixed and unprefixed; provide a solid fallback background via `@supports not (backdrop-filter: blur(1px))` |
| Scrolling stutters on phones with glass headers | `backdrop-filter` re-blurs every frame | Small blur radius, small area; solid background on `(pointer: coarse)` if it drops frames |
| Fake bold or slanted text in Safari | Font synthesis when the weight/style file is missing | Ship the weights you use, or `font-synthesis: none` |
| Thin faces look heavier on macOS, lighter on Windows | Different rasterisers and gamma | Check both; `-webkit-font-smoothing: antialiased` only on light-on-dark, never as a global fix |
| Text shifts when the web font arrives (worse on slow phones) | Fallback metrics differ | Fallback `@font-face` with `size-adjust` + overrides, or `font-size-adjust: from-font` |
| Custom scrollbar styles ignored | iOS/Android use overlay scrollbars; Firefox ignores `::-webkit-scrollbar`; any non-`auto` `scrollbar-color`/`scrollbar-width` disables the `::-webkit-` pseudo-elements | Use `scrollbar-color`; put `::-webkit-scrollbar` fallbacks inside `@supports not (scrollbar-color: auto)` |
| Scrollbar flickers in Safari | WebKit bug when `scrollbar-color` changes | Don't transition or animate `scrollbar-color` |

## 4. Form controls

- **`<select>`**: iOS shows a wheel picker, Android a dialog, desktop a dropdown. Style the closed control with
  `appearance: none` + your own arrow; leave the picker native. `appearance: base-select` replaces the native
  mobile picker (Chromium and Safari 27 only).
- **Date and time inputs** differ in every engine (iOS wheels, Android calendar dialog, desktop popups). An empty
  `type="date"` can collapse in height on iOS: give it `min-height` and `display: block`/`width: 100%`. Never ship a
  custom date picker without testing it with VoiceOver and TalkBack.
- **Autofill colours**: Chromium paints autofilled fields with its own background. Style with `:autofill` (and
  `:-webkit-autofill`) rather than fighting it with huge inset shadows.
- **Validation**: Firefox and Safari expose empty `required` fields as invalid from page load. Style with
  `:user-invalid` and set `aria-invalid="false"` until the user has interacted.
- **`accent-color` in Safari** may keep a white/black check mark and shift your colour behind it; check both themes.
- **Number inputs** show spinners on desktop and scroll-wheel changes; for codes, phone numbers and card numbers
  use `type="text" inputmode="numeric"`.

## 5. Media, power and graphics

| Symptom | Cause | Fix |
|---|---|---|
| Background video won't autoplay on iPhone | iOS requires `muted` + `playsinline`; Low Power Mode blocks autoplay entirely | `autoplay muted loop playsinline` + a `poster`; design the poster as the real design |
| Video goes fullscreen on play (iOS) | Missing `playsinline` | Add it |
| Animations run at half speed on iPhone | Low Power Mode (and hot devices) throttle `requestAnimationFrame` | Make animations time-based (use the rAF timestamp), not frame-counted |
| WebGL canvas blank or page reloads on iOS | Memory pressure, context loss, canvas too big at 3× DPR | Cap DPR at 1.5–2, handle `webglcontextlost`, pause when hidden, gate on `(pointer: coarse)` / `deviceMemory` |
| Phone gets hot, battery drains | Continuous canvas, shader or video loops | Pause off-screen (IntersectionObserver) and on `visibilitychange`; respect reduced motion |
| Audio won't play | Autoplay policies everywhere | Start audio only from a user gesture; unlock the AudioContext on first tap |

`navigator.deviceMemory` and `navigator.connection` are Chromium only; in Safari they are `undefined`, so write
`navigator.deviceMemory ?? 8` style defaults and don't treat "unknown" as "low-end".

## 6. Install, theming and newer features

- **PWA install.** Chromium shows an install prompt (`beforeinstallprompt`) when the manifest is valid. iOS has no
  prompt: users install via Share → Add to Home Screen (from other iOS browsers too since iOS 16.4). Web push on iOS
  works only for installed home-screen apps (16.4+). Firefox desktop doesn't install PWAs. Don't build UI that
  assumes a prompt event exists.
- **`theme-color`** tints Chrome Android's toolbar and Safari's tab bar (support varies by Safari version and
  setting). Give one per colour scheme with `media`.
- **`color-scheme` in iframes**: Chrome and Firefox pass the embedder's scheme to the iframe; Safari uses the system
  setting. Embeds need an explicit theme parameter.
- **View transitions**: same-document in all engines; cross-document in Chromium and Safari 18.2+, *not* Firefox.
  Element-scoped transitions are Chromium only.
- **Speculation rules, `interestfor`, scroll-state queries, `calc-size()`**: Chromium only. **`hidden=until-found`
  and `dialog closedby`**: not in Safari. **Anchor positioning, customizable select, `text-wrap: pretty`, `text-box`**:
  not in Firefox. Always check webstatus.dev for the current state.

## 7. Safari-only bugs worth knowing

- **Lists lose semantics** when styled `list-style: none` or `display: flex/grid` outside `<nav>`: VoiceOver stops
  announcing "list, 5 items". Add `role="list"` to those `<ul>`/`<ol>`.
- **SVG filters by URL**: some Safari versions ignore filters referenced from external files or data URLs. Inline the
  `<filter>` in the document.
- **`:active` doesn't fire** on iOS without a touch listener; add an empty `touchstart` listener on `document` (passive).
- **`-webkit-tap-highlight-color`** grey flash on tap; replace it with your own pressed state, don't just remove it.
- **Elements with `onclick` but no cursor/role** may not receive taps on old iOS; use real `<button>`/`<a>`.
- **Old iOS doesn't update**: a 2019 iPhone may be stuck on an older Safari. Check analytics for the iOS version mix
  before relying on newly available features without fallbacks.

## 8. Testing without owning every device

1. **Playwright across engines.** Run the same screenshot and behaviour tests in `chromium`, `webkit` and
   `firefox` projects with phone device descriptors. Playwright's WebKit is close to Safari's engine and catches
   most layout and CSS-support differences, but it is *not* iOS Safari: no toolbars, keyboard, safe areas, Low
   Power Mode or real touch.
2. **Xcode iOS Simulator** (free on a Mac). Real mobile Safari with toolbars, safe areas and the keyboard; inspect it
   from desktop Safari's Develop menu. Not representative for performance.
3. **Safari Technology Preview** for upcoming WebKit changes on macOS.
4. **Real iPhone via Web Inspector**: on the phone, Settings → Safari → Advanced → Web Inspector on; connect by cable;
   desktop Safari → Develop → [device]. Full DOM, console and network on the real device.
5. **Real Android via Chrome remote DevTools**: enable Developer options → USB debugging; open `chrome://inspect` on
   desktop. Use DevTools CPU throttling as a proxy for mid-range phones only after testing one for real.
6. **Cloud device labs** (BrowserStack, LambdaTest, Sauce Labs and similar) for devices and OS versions you don't
   have. Good for spot checks and old iOS versions; slow for iteration.
7. **Minimum real-device set**: one recent iPhone, one mid-range Android (not a flagship), one older or small iPhone
   if analytics show them. Check: keyboard over forms, safe areas in landscape, sticky hover, autoplay, a WebGL or
   animation-heavy page for heat and frame rate, and dark mode.
