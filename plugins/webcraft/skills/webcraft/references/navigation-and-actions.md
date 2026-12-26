# Navigation, CTAs and touch targets

## Navigation

**Pick the pattern by how many destinations matter:**

| Situation | Pattern |
|---|---|
| ≤ 4 key pages | Keep them **visible** in a compact top bar or a scrollable link strip; hidden navigation gets used less (NN/g) |
| 5–7 pages, content site | Hamburger or "Menu" drawer, **plus** the 1–2 most important links (e.g. Contact) visible |
| App-like, frequent switching | Bottom nav bar, 3–5 items with icon and label, in the thumb zone |
| Deep IA | Drawer with grouped sections, plus search |

**A good drawer:**
- Opens from a labelled trigger ("Menu", or an icon with an accessible name) at least 44×44, in the same position on every page.
- Lists **every** destination the desktop nav and footer offer. Secondary pages go in a smaller group; don't drop them.
- Marks the current page (weight or colour plus `aria-current="page"`).
- Uses the space well: primary links large, a secondary group, the most useful utilities (search, theme, contact). No big empty panels.
- Focus moves into it on open, Esc and the close button work, the background is inert and doesn't scroll (`<dialog>` or
  `inert`), and it respects the safe area.
- Opens and closes in ≤ 250ms, with a fade instead under reduced motion.

**Always:**
- The logo or wordmark links home.
- Search on a phone is a visible "Search" button. Keyboard hints like "⌘K" or "Ctrl K" mean nothing on touch; show them
  only on `(hover: hover) and (pointer: fine)`.
- The footer is secondary navigation. On phones, compress it: collapse long link columns into 2 columns or a
  disclosure, and keep contact and social links prominent.
- Don't break the back button or shareable URLs. In-page state (tabs, filters) that people would share belongs in the URL.

## Calls to action

- **One primary action per view,** visually dominant. Secondary actions are clearly lower rank (outline or text style).
- **Place the main CTA in the first screen,** then repeat it at natural decision points (after proof, at the end).
  A sticky bottom CTA is justified only for a single key action (buy, book, apply) and must respect the safe area and the keyboard.
- **Write copy that is a specific verb plus an outcome:** "Write to me" beats "Submit"; "See case studies" beats "Learn more".
- **Stacked CTAs on phones:** equal width (full width, or a shared max-width of about 320px), primary first, 12–16px apart.
- **No pop-ups or interstitials on phones.** They take the whole screen; Google also penalises intrusive interstitials.
  Use inline banners.

## Touch targets

- **Target size:** 44×44 CSS px (Apple HIG 44pt; Material 48dp). The WCAG 2.2 AA floor is 24×24, for exceptions only.
- **Spacing:** ≥ 8px between neighbouring targets. Rows of small links (tags, socials, footer links) are where this fails.
- **Enlarge the hit area, not the visual:**
  ```css
  .icon-btn { position: relative; }
  .icon-btn::before { content: ""; position: absolute; inset: -10px; } /* invisible 44px hit area */
  ```
  Or add padding with a compensating negative margin to keep the layout.
- **Thumb zone:** the bottom and middle of the screen are easiest to reach one-handed; top corners are hardest. Put
  frequent actions low, and keep infrequent ones (menu, theme, settings) at the top.
- **Everything tappable must look tappable at rest.** No hover to discover it.
- **Pressed feedback within 100ms** (`:active`: colour, scale 0.97–0.98). On mobile networks also show **loading** (and
  block double submits), then **success or error** in words.
- **Act on release, not touch-down** (WCAG 2.5.2). Swipe or drag interactions need button alternatives (2.5.1, 2.5.7).

## Gestures

Respect the system gestures: edge swipe for back on iOS, swipe up for home, pull to refresh. Don't hijack horizontal
swipes near the screen edges or vertical scroll (no scroll-jacking). Custom gestures are an enhancement with a visible
button equivalent.
