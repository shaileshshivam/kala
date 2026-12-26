# Keeping the craft on a small screen

Expressive, ornamental or strongly branded sites face a specific mobile risk. They either keep every desktop
flourish and become cramped, or they strip everything and become generic. The goal is neither: the phone version
should be unmistakably the same brand, and calmer.

## Carriers vs ornament

Sort every visual element into one of two groups before changing anything:

- **Carriers** hold the identity: the type pairing, the palette, one signature motif or mark, texture or paper, the
  motion personality, the voice of the copy. **Keep these at full strength on phones.**
- **Ornament** adds richness: large decorative frames, several motifs per section, corner flourishes, background
  illustrations, secondary textures, decorative creatures. **Scale these down, reduce their number or crop them.
  Don't delete them all.**

Rules of thumb:
- **One signature element per screen** is usually enough on a phone. Three motifs in one viewport read as clutter at 390px.
- **Big expressive display type is the cheapest high-impact brand lever on mobile.** Protect it: fluid size,
  balanced wrapping, no mid-word overflow, and 2–3 lines rather than 4–5.
- **Frames become rules.** A double-ruled frame around a section becomes a single rule or hairline on phones. One level of
  framing at most (see `layout-and-reading.md` §2).
- **Decoration beside text moves out of the text's way:** above it, behind it at low opacity, or smaller. Never let it
  narrow the reading column.
- **Textures, grain and glass sit behind text-safe surfaces** and must pass contrast at their busiest point.
- **"Declutter" means fewer words and fewer competing elements, not less craft.** Remove repetition and redundancy
  before removing character.

## Hierarchy on a phone

- **3–4 type levels with clear ratios** beat 6 subtle ones.
- **Weight and size carry hierarchy** when position no longer can. Colour is a third signal, never the only one.
- **Small tracked caps labels (eyebrows, kickers)** stack up fast on phones. Keep them to one line, at ≥ 12px, and
  question each one: does it help scanning or just decorate?

## Motion

**What motion is for:** feedback (pressed, loading, done), orientation (where something came from or went), continuity
(state changes), and personality (one signature moment). Anything else is optional on a phone.

- **Durations:** micro-feedback 100–150ms; small transitions 150–250ms; larger panels 250–400ms. Phones should feel
  *faster* than desktop, not slower.
- **Easing:** ease-out (decelerate) for entering, ease-in (accelerate) for leaving, ease-in-out for moving
  within view.
- **Animate only `transform` and `opacity`.** Avoid animating layout properties, large blurs or filters.
- **Budget:** at most one signature animation per page plus feedback. Pause loops and off-screen effects.
  Gate heavy effects (WebGL, shader heroes, particle systems) on capability (see `performance.md`).
- **Hover-driven motion has no touch equivalent.** Gate it with `(hover: hover) and (pointer: fine)` and give touch its
  own `:active` response. Consider whether a signature hover effect deserves a tap or scroll-triggered mobile version.
- **Reduced motion:** replace movement (slide, parallax, zoom, scroll-jacking) with short opacity fades or instant
  changes, and keep essential feedback. Don't just zero the durations if state changes then become invisible.
  Also consider `prefers-reduced-transparency` and `prefers-contrast: more`.

## Custom cursors and other desktop-only signatures

A custom cursor, magnetic buttons, cursor trails or parallax-on-mouse are **desktop signatures**. On touch, they should
be fully absent (not just invisible but still running). Decide what, if anything, carries that personality on mobile:
for example a tap ripple in the brand colour, or a scroll-linked flourish.

## Ethics

Phones give interruptions the whole screen. No newsletter pop-ups, fake urgency, pre-checked consent, or "No"
options made harder than "Yes". Make dismissal obvious and large.
