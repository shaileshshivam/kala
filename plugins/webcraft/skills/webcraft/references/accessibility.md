# Accessibility on phones (WCAG 2.2 AA, applied)

Accessibility is the floor, not polish. These are the success criteria that phones stress most, with what each means
in practice. Numbers are CSS pixels.

| SC | Requirement | Phone-specific meaning |
|---|---|---|
| 1.3.4 Orientation (AA) | Don't lock portrait or landscape | Landscape must work; see platform-quirks §6 |
| 1.4.3 Contrast (AA) | 4.5:1 text; 3:1 for large text (≥ 24px, or ≥ 18.7px bold) | Phones are used outdoors in glare: treat 4.5:1 as the floor even for "decorative" labels that carry meaning |
| 1.4.4 Resize text (AA) | Text scales to 200% without loss | Don't block zoom; size type in `rem`; respect iOS Dynamic Type / Android font size where the browser passes it through |
| 1.4.10 Reflow (AA) | Usable at **320px** wide without 2-D scrolling | Test at 320, not just 375/390. Tables, maps and code blocks may scroll horizontally inside themselves |
| 1.4.11 Non-text contrast (AA) | 3:1 for UI component boundaries and states, icons | Hairline borders on inputs and buttons often fail |
| 1.4.12 Text spacing (AA) | No loss at line-height 1.5, paragraph spacing 2em, letter spacing 0.12em, word spacing 0.16em | Fixed-height cards and chips clip text; let them grow |
| 1.4.13 Content on hover or focus (AA) | Dismissible, hoverable, persistent | Tooltips must also work on tap and be closable |
| 2.4.11 Focus not obscured (AA) | The focused element isn't fully hidden | Sticky headers and bottom bars: use `scroll-padding` |
| 2.5.1 Pointer gestures (A) | Multi-finger or path gestures have a single-tap alternative | Swipe carousels need buttons; pinch maps need +/- |
| 2.5.2 Pointer cancellation (A) | Act on release (up-event), allow abort | Don't fire actions on `touchstart` |
| 2.5.7 Dragging movements (AA) | Drag has a single-pointer alternative | Sliders, sortable lists, "slide to unlock" |
| 2.5.8 Target size minimum (AA) | ≥ **24×24**, or spaced so 24px circles don't overlap | The legal floor. Exceptions: inline links in sentences, native browser controls, equivalent target elsewhere |
| 2.5.5 Target size enhanced (AAA) | ≥ **44×44** | The design target. Apple HIG: 44×44 pt. Material 3: 48×48 dp with 8 dp spacing |
| 3.2.6 Consistent help (A) | Help or contact is in the same place across pages | Keep the contact link in a consistent spot in the mobile nav or footer |
| 3.3.7 Redundant entry (A) | Don't ask twice for the same info | Multi-step forms on phones |
| 3.3.8 Accessible authentication (AA) | No cognitive tests to log in; allow paste and password managers | Don't block paste in fields |

## Practical rules

- **Design to 44px; the 24px AA floor is for exceptions.** A small visual can have a large hit area: pad the element
  or use a `::before` overlay extending the target, while keeping 8px or more between neighbouring targets.
- **Text floor on phones: 12px for any text, 16px for body copy and form fields.** Lighthouse flags pages where
  under 60% of text is ≥ 12px. Tracked uppercase labels look larger than they are; 11px caps still read as tiny on a phone.
- **Labels, not placeholders.** Every control has a visible label and an accessible name that *contains* the visible
  text (2.5.3 Label in Name). A button showing "Search" can't be named "Open command palette ⌘K".
- **Motion.** Honour `prefers-reduced-motion`: drop parallax, auto-playing loops and large transforms; keep opacity
  fades of 200ms or less. Never auto-play video with sound.
- **Screen readers on phones** (VoiceOver, TalkBack) move by swiping through elements in DOM order. Visual reordering
  with `order`, `grid-area` or `flex-direction: column-reverse` must not scramble the reading order.
- **Test with:** VoiceOver on iOS (rotor → headings and links), TalkBack on Android, 200% text size, and Bluetooth
  keyboard focus order.

## Basics that are still missed

- A skip link to `<main>`, visible on focus. `<html lang>`, and `lang` on any passage in another language.
- Exactly one `h1`, no skipped heading levels. Read the headings alone: they should outline the page.
- Decorative images `alt=""`; informative SVGs `role="img"` with an accessible name.
- On submit with errors, move focus to the first invalid field (or an error summary that links to each).
- Uppercase via `text-transform`, not typed caps, so screen readers don't spell words out.
- Text with `opacity` or `rgba()` colour: measure contrast on the *blended* colour, not the token.
- Report findings as critical (blocks a task) / major (hard to use) / minor (friction).

