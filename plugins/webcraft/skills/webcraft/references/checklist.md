# Checklist

Load this in Audit and Ship-check modes.

Thresholds are for phones, in CSS px. The details and the reasoning are in the references.

**Layout and reading** → `references/layout-and-reading.md`
- [ ] No horizontal scroll at **320** px; content usable at 360/390/430 and in landscape (844×390).
- [ ] Gutters 16–24 px; **at most one level of framing** around text; no nested cards squeezing the column.
- [ ] Body lines are about **35–50 characters** (under 30 is choppy). Long text is left-aligned.
- [ ] Headlines wrap to 2–3 lines; decoration beside a title doesn't narrow it.
- [ ] Group gaps are at least 2× item gaps; headings sit closer to their content than to the previous section.
- [ ] First screen: who or what plus one primary action. DOM order matches the order a visitor needs.
- [ ] Long pages (over about 6 screens) justify their length; back-to-top after about 2 screens.

**Type and colour** → `references/typography-and-color.md`
- [ ] Body ≥ 16 px (serif body often 17–18); no text under **12 px**; caps labels ≥ 12 px and tracked.
- [ ] Fluid sizes use `clamp()` with a rem term; no pure-`vw` type.
- [ ] Contrast ≥ 4.5:1 for all text (aim for 7:1 for body); accents pass *as text*; UI boundaries ≥ 3:1; checked in **both** themes.
- [ ] Thin display faces use weight ≥ 500 at phone sizes.

**Touch and navigation** → `references/navigation-and-actions.md`
- [ ] Targets ≥ **44×44** (24 is the AA floor, for exceptions), ≥ 8 px apart; hit areas extended without changing the visuals.
- [ ] Every page is reachable from the mobile menu; the current page is marked; the drawer uses its space and handles focus, Esc, scroll lock and the safe area.
- [ ] No keyboard-only hints (⌘K) on touch; "Search", "Tap" wording.
- [ ] Stacked CTAs are equal width, primary first; one primary action per view; no pop-ups.
- [ ] Pressed feedback ≤ 100 ms; loading and done states on async actions.

**Platform** → `references/platform-quirks.md`
- [ ] Hover effects gated by `(hover: hover) and (pointer: fine)`; nothing essential is hover-only.
- [ ] Form fields ≥ **16 px** (no iOS zoom); zoom never disabled; `text-size-adjust: 100%`.
- [ ] `svh` for hero heights, `dvh` for overlays; no bare `100vh` traps.
- [ ] Safe-area insets on fixed or sticky elements and gutters when `viewport-fit=cover` is set.
- [ ] Landscape phones get a deliberate layout, not the desktop one.
- [ ] Overlays: `overscroll-behavior: contain`, background inert, focus not hidden under sticky bars (`scroll-padding-top`).

**Forms** → `references/forms-and-input.md`
- [ ] Correct `type`/`inputmode`/`autocomplete`/`enterkeyhint`; visible labels; errors inline and specific; submit reachable above the keyboard.

**Performance** → `references/performance.md`
- [ ] Lighthouse mobile perf ≥ 90 per page type; LCP ≤ 2.5 s, TBT ≤ 200 ms (INP ≤ 200 ms in the field), CLS ≤ 0.1.
- [ ] Images sized for 2–3× DPR via `srcset`/`sizes` (not blurry, not desktop-sized); the LCP image is high priority and never lazy.
- [ ] Heavy effects gated by capability (coarse pointer, Save-Data, low memory, reduced motion), at a lower DPR, paused off-screen.

**Accessibility** → `references/accessibility.md`
- [ ] WCAG 2.2 AA phone-critical criteria: 1.3.4, 1.4.4, 1.4.10, 1.4.11, 1.4.12, 2.4.11, 2.5.1, 2.5.7, 2.5.8.
- [ ] Reduced motion swaps movement for fades; reading order survives the layout.

**System and modern platform** → `references/design-systems.md`, `references/modern-css-and-platform.md`
- [ ] Sizes, colours, radii and durations come from tokens; a handful of distinct type sizes, not dozens of magic numbers.
- [ ] Every interactive component has default, hover (fine pointer only), focus-visible, active, disabled and loading/error states.
- [ ] Newer features (anything not Baseline widely available) are progressive enhancement behind `@supports` or feature detection.
- [ ] Checked in WebKit and Chromium; Safari-specific fixes are scoped and commented (`references/browser-differences.md`).

**Agents and machines** → `references/agent-ready-sites.md`
- [ ] Semantic HTML with named controls (the accessibility tree is what agents and screen readers both read); key content is in the HTML, not behind JS-only interactions.
- [ ] Structured data, sitemap, OG previews and (if the owner wants AI visibility) `llms.txt` / Markdown versions.

**Craft** → `references/visual-craft-and-motion.md`
- [ ] The brand's carriers are intact; ornament scaled or reduced to about one signature element per screen.
- [ ] Desktop-only signatures (custom cursor, hover effects, mouse parallax) are fully off on touch, with a mobile counterpart where it adds something.
- [ ] Motion: transform and opacity only, 100–400 ms, one signature moment per page.
