# Platform quirks: iOS Safari, Android Chrome, and touch

These are the things a desktop browser with device emulation **will not show you**. Most mobile bugs that
"look fine in DevTools" live here. Verify on a real iPhone and a real Android phone before calling mobile done.

## Contents
1. Viewport and units
2. Safe areas (notch, home indicator)
3. Hover, focus and active on touch
4. Zoom, text inflation and the keyboard
5. Scrolling, overlays and fixed elements
6. Landscape phones
7. Dark mode and theme colour
8. Detecting "phone" correctly

---

## 1. Viewport and units

- Use `<meta name="viewport" content="width=device-width, initial-scale=1">`. Add `viewport-fit=cover` **only**
  if you then pad for safe areas (§2). Without the padding, it puts content under the notch.
- **Never** add `maximum-scale=1` or `user-scalable=no` to stop zoom. Android honours them, which blocks pinch-zoom
  and fails WCAG 1.4.4. Recent iOS ignores them anyway. Fix the cause (usually form fields under 16 px, §4).
- `100vh` on mobile is the *large* viewport (browser toolbars hidden). A `100vh` hero is taller than the visible
  screen when the toolbar shows, which hides the CTA at the bottom.
  - `svh` is the small viewport (toolbars shown). It's stable: use it for hero `min-height` so nothing jumps.
  - `dvh` is dynamic and changes as the toolbar moves. Use it for full-screen overlays, sheets and dialogs.
  - `lvh` is the large viewport. Rarely what you want.
  - Pattern: `min-height: 100vh; min-height: 100svh;` (the fallback first).
- Viewport-relative type (`font-size: 5vw`) ignores the user's text-size setting. Always clamp with a `rem`
  term, e.g. `clamp(2rem, 1.4rem + 3vw, 3.5rem)`, so user zoom still works (WCAG 1.4.4).

## 2. Safe areas

Notched iPhones in landscape, and the home indicator in portrait, take real screen space.

```css
/* requires viewport-fit=cover */
.site-header { padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right)); }
.bottom-bar  { padding-bottom: calc(12px + env(safe-area-inset-bottom)); }
.page        { padding-inline: max(var(--gutter), env(safe-area-inset-left)) max(var(--gutter), env(safe-area-inset-right)); }
```

Check every `position: fixed` or `sticky` element: headers, back-to-top buttons, cookie bars, chat bubbles, drawers, toasts.

## 3. Hover, focus and active on touch

- **Sticky hover.** On iOS and Android a tap triggers `:hover`, and it *stays* until the user taps elsewhere. Cards
  stay lifted and buttons stay inverted. Put hover-only effects behind a capability query:
  ```css
  @media (hover: hover) and (pointer: fine) { .card:hover { transform: translateY(-2px); } }
  ```
  Desktop matches this query, so desktop behaviour is unchanged. This is the safest mobile fix there is.
- Never hide essential content or actions behind hover (tooltips, reveal-on-hover menus, "hover to see more").
  Touch has no hover. Give a tap or always-visible equivalent.
- Give **pressed feedback** for touch with `:active` (a scale or colour change within 100 ms). Test on real iOS,
  because `:active` can be flaky there unless the element or document has a touch listener.
- `-webkit-tap-highlight-color`: replace it with a brand-appropriate highlight rather than making it transparent
  with no other feedback.
- `:focus-visible` still matters on phones: keyboard users, switch control and Bluetooth keyboards. A sticky
  header must not cover the focused element (WCAG 2.4.11). Use `scroll-padding-top: <header height + 8px>` on `html`.

## 4. Zoom, text inflation and the keyboard

- **iOS zooms into any focused field whose computed `font-size` is under 16px** (input, textarea, select), and
  doesn't zoom back out. Fix with `font-size: max(16px, 1rem)` on fields at phone widths. Don't disable zoom.
- `-webkit-text-size-adjust: 100%` (plus `text-size-adjust: 100%`) stops iOS inflating text in landscape.
  Never use `none`: it breaks the user's text zoom.
- **The on-screen keyboard:**
  - iOS overlays it on the page. Chrome on Android resizes the visual viewport by default.
    `<meta name="viewport" content="..., interactive-widget=resizes-content">` makes Chromium resize the layout
    viewport too. Use the `VisualViewport` API if a fixed element must sit above the keyboard.
  - Fixed bottom bars plus the keyboard are a classic iOS bug: the bar floats mid-screen. Hide fixed bottom UI
    while a field is focused, or avoid it on form pages.
  - Make sure the focused field scrolls into view above the keyboard (`scroll-margin-bottom` on fields helps).

## 5. Scrolling, overlays and fixed elements

- Modals, drawers and sheets need `overscroll-behavior: contain` so scrolling inside doesn't scroll the page behind,
  plus a body scroll lock while open. Prefer `<dialog>` with `showModal()`: it handles inert background and Esc.
- Each fixed element costs screen height. A budget: total persistent chrome ≤ ~10% of a 390×844 viewport in
  portrait, and less in landscape. Consider a header that hides on scroll-down and shows on scroll-up, or
  `position: sticky` only where it earns its place.
- Horizontal scrollers (carousels, tables, tag rows): use `scroll-snap-type`, show a partial next item (the "peek")
  so people know it scrolls, keep the native scrollbar or an indicator, and never put essential content only in
  the off-screen part.
- `touch-action: manipulation` on custom controls removes double-tap-zoom ambiguity. The old 300 ms tap delay is
  already gone on any page with a proper viewport meta.
- Long pages: a back-to-top control should appear after about 2 screens of scroll, sit in the thumb zone (bottom
  corner), respect the safe area, be at least 44×44, and not cover content or other controls.

## 6. Landscape phones

A phone in landscape is about 844×390. Width-only breakpoints treat it as a **tablet or desktop**: a desktop nav,
a desktop hero, tiny labels. The hero no longer fits under 390 px of height, and fixed headers eat 13% or more.

Target it explicitly without touching real desktops:
```css
@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px) { … }
```
Don't lock orientation (WCAG 1.3.4).

## 7. Dark mode and theme colour

- Declare `color-scheme: light dark` (or the one you support) so form controls and scrollbars match.
- `<meta name="theme-color" content="…" media="(prefers-color-scheme: dark)">` tints the browser UI on Android
  and in iOS standalone mode. Give one per scheme.
- OLED phones: pure `#000` next to bright text can smear when scrolling. Near-black backgrounds are gentler.
  Re-check contrast in dark mode separately; it's a different palette.

## 8. Detecting "phone" correctly

Don't sniff user agents. Use capability and size queries, combined:

| You mean | Query |
|---|---|
| Narrow layout | `(max-width: 767px)` (or your breakpoint), better still a container query on the component |
| Touch-first device | `(pointer: coarse)` / `(hover: none)` |
| Hover-capable mouse | `(hover: hover) and (pointer: fine)` |
| Landscape phone | `(pointer: coarse) and (orientation: landscape) and (max-height: 500px)` |
| Low-power or data-saver | `navigator.connection?.saveData`, `navigator.deviceMemory <= 4`, `prefers-reduced-motion` |

`(any-pointer: coarse)` matches touch laptops too; prefer `pointer` (the primary input) for layout decisions.
