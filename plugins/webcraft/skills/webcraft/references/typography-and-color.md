# Typography and colour on phones

## Type sizes (CSS px, phone)

| Role | Size | Notes |
|---|---|---|
| Body | **16–18** | Wide serifs with a modest x-height (Baskerville-class) read better at 17–18 |
| Secondary / meta | ≥ 14 | Grey meta text is the most common mobile casualty; watch contrast |
| Labels, caps, kickers | **≥ 12** with +0.06–0.12em tracking | 11px tracked caps look fine on desktop and tiny on a phone |
| Form fields | **≥ 16** | Below that, iOS zooms on focus |
| H1 / display | about 32–44 | A 64px desktop H1 usually lands at 36–40 on a phone |

- **Compress the scale on phones:** a ratio of about 1.2 instead of desktop's 1.25–1.333. Fewer, clearer levels (3–4) beat many subtle ones.
- **Line height:** body 1.5–1.65; display 1.05–1.2. Devanagari, Thai and other scripts with tall marks need more.
- **Fluid sizes:** `clamp(MIN rem, BASE rem + N vw, MAX rem)`, always with a rem term (a pure `vw` size ignores zoom,
  failing WCAG 1.4.4). Keep MAX ≤ about 2.5× MIN.
  - To protect an approved desktop, set MAX to the current desktop value, and make the clamp reach it below the desktop breakpoint.
- **Thin display faces** (Cormorant, Didone, Playfair, Light/Thin weights): at phone heading sizes, use weight ≥ 500 or
  a display cut. Hairlines shimmer and vanish in glare.
- **Long words in big headings:** check the longest real word at 320px; use `overflow-wrap: anywhere` / `hyphens: auto`.
- `font-variant-numeric: tabular-nums` for stats and tables; `text-size-adjust: 100%` to stop landscape inflation.
- **Fonts cost bytes:** subset, preload only above-the-fold faces, and use fallback metric overrides (see `performance.md`).

## Colour

- **Contrast:** text 4.5:1 (large text 3:1); UI boundaries, icons and focus rings 3:1. Outdoors and in glare, treat 4.5:1 as
  the floor even for small labels, and aim for **≥ 7:1 for body**.
- **Thin strokes read lighter than their measured ratio.** Hairline serifs, light weights and small caps need more contrast
  than the number says.
- **Accent colours used as text** (a vermilion label, a saffron link) must pass 4.5:1 *as text* in every theme. Accents that
  pass as fills often fail as small text.
- **Never signal by colour alone:** underline links in body text, add icons or words to states and errors (WCAG 1.4.1).
- **Text over images, video, WebGL or texture:** guarantee contrast with a scrim or solid plate. On phones the crop moves,
  so the "safe" area moves too.
- **The 60-30-10 split** (neutral, secondary, accent) works as a starting point; the neutral should be the 60%.
- Hue harmony (complementary, triadic) says nothing about legibility; only **lightness** difference does.
- **Optional:** cross-check difficult pairs with APCA (Lc ≥ 75 body, ≥ 60 large). Not normative, but it catches dark-mode and
  thin-font failures WCAG 2 ratios miss.

## Dark mode

- Re-check every pair per theme; dark mode is a different palette, not an inversion.
- Prefer off-white (about #E6–#EE) on near-black (about #0E–#16) over pure white on pure black (halation and OLED smear).
- Desaturate and lighten accents; saturated reds vibrate on black.
- Shadows disappear on dark; use borders or a tinted elevation instead (this matters for hard-offset "woodblock" shadows).
- `color-scheme` plus a `theme-color` meta per scheme, so browser UI and form controls match.
