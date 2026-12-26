# Design systems: making a site feel designed

A site feels designed when its decisions repeat: a handful of sizes, colours, radii and timings used everywhere,
with one or two deliberate exceptions. It feels generic or messy when every component invents its own values.
This file covers building that system, auditing the one a site already has, and judging the result.

## 1. Tokens in tiers

Tokens are named decisions stored as CSS custom properties. Tier them so a change happens in one place:

| Tier | Holds | Example | Who uses it |
|---|---|---|---|
| Primitive | Raw values, no meaning | `--red-600`, `--space-4`, `--radius-2` | Only the semantic tier |
| Semantic | Role in the interface | `--color-accent`, `--surface-raised`, `--text-muted`, `--focus-ring` | Components, layouts |
| Component | One component's knobs | `--button-bg`, `--card-padding` | That component only |

- Components never reference primitives. Then a theme (dark, high contrast, a sub-brand) is a remap of the
  semantic tier only.
- Small sites need two tiers (primitive + semantic). Add component tokens only for components with real variants.
- Before inventing names, read the project's existing conventions and keep them.
- Theme switches remap semantic tokens on `:root` or `[data-theme]`; with `light-dark()` both values live in one
  declaration (see `modern-css-and-platform.md`).
- No nontrivial raw values in components: `padding: 0` is fine, `padding: 13px` or `color: #e34` is a smell.

With Tailwind v4, tokens declared in `@theme` become utilities, so keep the semantic names there (`--color-ink`), not
the primitives, or the utilities will bypass your semantic layer.

## 2. Type scale and fluid type

- Pick a ratio and generate 5–7 steps (e.g. 1.2 on phones, 1.25–1.333 on desktop). More steps than that blurs
  hierarchy.
- Make steps fluid: `--step-0: clamp(1rem, 0.95rem + 0.25vw, 1.125rem)`, larger steps growing faster. The ratio
  itself widens with the viewport, so phones get a compressed scale automatically.
- Tokenise line-height and tracking with the size: display 1.05–1.2 and slightly negative tracking; body 1.5–1.65;
  caps labels +0.06–0.12em.
- Two families is usually enough (display + text, or one superfamily). A third (mono, label) must have a job.
- Phone sizes and contrast rules are in `typography-and-color.md`.

## 3. Spacing scale and rhythm

- One spacing scale, geometric-ish: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Fluid at the large end
  (`--space-section: clamp(3rem, 2rem + 5vw, 8rem)`).
- **Proximity carries structure:** related items sit closer than unrelated ones. Gap between groups ≥ 2× gap
  inside groups; a heading sits closer to its content than to what came before.
- Vertical rhythm comes from consistent section spacing, not from aligning to a baseline grid.
- Use `gap` in flex and grid instead of margins on children; margins between siblings are where rhythm leaks.

## 4. Colour roles and theming

- Define **roles**, not colours: background, surface, surface-raised, text, text-muted, border, accent, accent-text
  (on accent), focus, success, warning, danger, each with a text-on variant.
- Build ramps in **oklch** (even lightness steps, 10–12 steps per hue). Derive hover and disabled states with
  `color-mix(in oklab, …)` instead of new hex values.
- Neutrals carry most of the page (about 60%); accent is scarce, about 10%. A tinted neutral (a few degrees of the
  brand hue at low chroma) feels designed; pure grey feels default.
- Dark theme is a separate palette: lighter, less saturated accents, near-black surfaces, elevation by lighter
  surfaces rather than shadows. Check every role pair in both themes.
- Contrast is part of the token definition: record the ratio of each text/background pair beside it, and fail the
  build or the review if a pair drops below 4.5:1 (3:1 for UI boundaries).
- Support `forced-colors: active` with system colour keywords for borders and focus; don't convey state by
  `box-shadow` or background images alone.

Values that don't follow a theme switch on their own: `rgba()`/hex literals, colours hard-coded inside SVGs, shadow
colours, and background images. Give each an explicit dark value (or `light-dark()`), and grep for them when adding a theme.

## 5. Elevation, shape and radius

- **Elevation**: 3–4 levels (flat, raised, overlay, modal). Each level is a token that combines shadow, surface
  colour and border, so dark mode can swap shadows for lighter surfaces.
- **Radius**: 2–3 values plus `0` and full (`999px`). Nested radius rule: inner radius = outer radius − padding.
  Mixed radii on one screen read as accidental.
- **Borders**: one hairline weight and one emphasis weight. Pick whether the system is drawn with borders or with
  shadows, and stick to it.

## 6. Motion tokens

- Durations: `--dur-1: 120ms` (feedback), `--dur-2: 200ms` (small), `--dur-3: 320ms` (panels), `--dur-4: 480ms`
  (page-level, rare). Phones use the shorter end.
- Easings: one decelerate curve for entering (e.g. `cubic-bezier(0.22, 1, 0.36, 1)`), one accelerate for leaving,
  one standard; optionally a `linear()` spring for the signature moment.
- A reduced-motion mode remaps movement tokens to fades or zero, in one place.

## 7. Component states

Every interactive component needs all of these designed, not just default:

| State | Rule |
|---|---|
| Default | Looks interactive (shape, colour, underline) without hover |
| Hover | Pointer devices only: `@media (hover: hover) and (pointer: fine)`; never the only cue |
| Focus-visible | Visible ring ≥ 3:1 against both the component and the page; not removed, not clipped by `overflow` |
| Active / pressed | Within 100 ms; the main touch feedback |
| Disabled | Lower contrast is allowed but must still look like the same control; explain why if possible (prefer `aria-disabled` + message over silent `disabled`) |
| Loading | Keeps its size (no layout shift), shows progress, blocks double submit |
| Error / success | Text + icon, not colour alone; tied to the field with `aria-describedby` |
| Selected / current | `aria-current` / `aria-selected` plus a visual mark beyond colour |

## 8. Density and touch modes

- A density token (`--density: compact | comfortable`) changes padding and gaps, not font sizes.
- Touch mode is driven by `(pointer: coarse)`: 44×44 targets, more gap, no hover affordances. Desktop can be
  denser; never shrink touch targets to match it.
- Container style queries can switch density per region where support allows; otherwise a `data-density` attribute.

## 9. Audit an existing site's de-facto system

Before proposing a system, measure the one already there. From the project root:

```bash
# distinct font sizes, colours, radii, shadows, durations in source CSS (adjust globs)
rg -o --no-filename 'font-size:\s*[^;]+' src | sort | uniq -c | sort -rn
rg -o --no-filename '#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|oklch\([^)]+\)' src | sort | uniq -c | sort -rn
rg -o --no-filename 'border-radius:\s*[^;]+' src | sort | uniq -c | sort -rn
rg -o --no-filename '(transition|animation)[^;]*\d+m?s' src | sort | uniq -c | sort -rn
rg -n '\b\d+(\.\d+)?px\b' src --glob '*.{css,astro,vue,svelte,tsx,jsx}' | wc -l   # magic numbers
```

For computed values, run a Playwright script that walks every element on key pages and counts distinct
`getComputedStyle` values for `font-size`, `color`, `background-color`, `border-radius`, `box-shadow`,
`margin`/`padding`. Healthy numbers: about 6–9 font sizes, 1–2 families, 8–12 colours outside images, 2–4 radii,
3–4 shadows. Twice that means the system exists only in someone's head.

Then: cluster near-duplicates (15/16/17 px → one step), name the survivors as tokens, replace raw values
component by component, and screenshot-diff each step so the consolidation is visible and reviewable.

## 10. Aesthetic judgment heuristics

- **Hierarchy**: squint at the screenshot. One thing should dominate, two or three should be secondary, everything
  else quiet. If several things shout, demote rather than enlarge.
- **Contrast of scale**: big type next to small type looks confident; everything at 16–24 px looks timid. One
  oversized element per view is often the whole design.
- **Restraint**: fewer colours, weights and effects than you think. Every extra variant must earn its place.
- **Alignment**: everything sits on a few shared edges. Count the distinct left edges on a screen; fewer is calmer.
- **One signature move**: a distinctive typeface, a colour, a motif, a motion or a layout device, used
  consistently. One strong idea beats five weak ones.
- **Consistent rhythm**: repeated spacing and repeated component shapes make the page feel intentional.
- **Details that signal care**: optical alignment of icons, hanging punctuation, real quotation marks, balanced
  headings, tabular numbers in tables, no orphans in headings.

## 11. Avoiding the generic "AI template" look

See `aesthetic-direction.md`.
