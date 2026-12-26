# Layout and reading on a phone

A 390px phone leaves about 340–358px for content. Every decision is about spending that width well and making a long
single column scannable.

## Contents
1. Source order is the hierarchy
2. Width budget: gutters and nesting
3. Spacing as structure
4. Reading measure
5. How desktop layouts should collapse
6. Long pages
7. Breakpoints and container queries

---

## 1. Source order is the hierarchy

On desktop, position carries meaning: left vs right, column width, side-by-side weight. At phone width all of that
collapses into DOM order.

- **Read the page in DOM order and ask whether that's the order a visitor needs.** It's the mobile hierarchy.
- **The first screen answers two questions:** who or what is this, and what can I do here. That means one line and one action.
  Later sections answer trust questions (work, proof, contact) in the order a visitor would ask them.
- **One focal element per viewport.** Secondary desktop content (sidebars, margin notes, metadata rows) moves *below* the
  primary content or behind a disclosure, never above it.
- **Don't fake a different order with CSS `order`, `grid-area` or `column-reverse`.** Screen readers and keyboard focus
  follow the DOM (WCAG 1.3.2, 2.4.3). Restructure the markup, or accept the order.

## 2. Width budget: gutters and nesting

- **Page gutters of 16–24px on phones** (`max(16px, env(safe-area-inset-left))`). Under 16px, text touches the edge;
  over 24px, it wastes width.
- **Every nested frame costs 2 × (border + padding).** A gutter, then a framed section, then a card, then an inner card can
  eat 80–100px, leaving about 260px and 29 characters per line. **Use at most one level of framing on phones:** turn
  inner frames into a rule, a background tint or spacing.
- **Full-bleed is the deliberate exception:** images, section bands and hero art may run edge to edge, but text never should.
- Decorative frames must **grow with content**: no fixed heights, and no `overflow: hidden` on containers holding text
  (WCAG 1.4.12).

## 3. Spacing as structure

With one axis left, spacing is the main way to show grouping.

- **Use a spacing scale with distinct steps** (e.g. 8 / 16 / 24 / 32 / 48 / 64). Gaps between groups should be at least twice the gaps within them.
- **A heading sits closer to the content it introduces than to the section above it.** This is the most common
  mobile grouping bug.
- **Vertical rhythm:** sections on phones usually need 48–72px between them. Desktop's 120px+ section padding reads as
  dead air on a phone.
- **Express spacing in `rem`** so it scales with the user's font size.

## 4. Reading measure

| Context | Characters per line |
|---|---|
| Desktop body | 45–75 (≈ 66 ideal) |
| Phone body | **≈ 35–50** is comfortable; under 30 reads choppy |
| Display headlines | 2–3 lines ideal; 4+ lines at phone size means it's too big or too boxed in |

- Fix a too-short measure by **reclaiming width** (gutters, nested padding, side-by-side ornaments), not by shrinking
  text below 16px.
- **Left-align anything longer than two lines.** Centred multi-line text loses its left edge. Justified text on a
  narrow column makes rivers; if the brand insists, use `hyphens: auto` with a correct `lang`.
- `text-wrap: balance` for headings, `text-wrap: pretty` for paragraphs (avoids one-word last lines).

## 5. How desktop layouts should collapse

| Desktop pattern | Phone version |
|---|---|
| Split screen / text beside image | Stack them; each image comes **after** the paragraph that explains it |
| Title with a decorative motif beside it | Motif above, behind (low opacity) or smaller; the title gets the full width |
| Multi-column card grid | One column, or 2-up only for compact visual tiles (≥ 160px each) |
| Data table | Real `<table>` in a horizontal scroller with a visible cue, or summary cards that open details on tap |
| Tabs with 3+ long labels | Segmented control with short labels, a scrollable tab strip with a peek, or an accordion |
| Hover cards / reveal-on-hover | Always-visible content, or tap to expand |
| Sidebar TOC | Sticky "On this page" disclosure or a jump menu at the top |
| Side-by-side buttons | Stacked, **equal width** (full width or a shared max), primary first |

## 6. Long pages

- **Measure length in screens** (page height ÷ viewport height). Content pages over about 6 screens on a phone deserve a look:
  is everything earning its place, can secondary detail be disclosed, can sections be denser?
- **Chunk with visible structure:** clear section headings, alternating section tints, rules.
- **Wayfinding:** a back-to-top control after about 2 screens; in-page anchors for long articles. The sticky header gives
  the anchor scroll offset (`scroll-margin-top`).
- **Reveal-on-scroll animations** must default to visible if JS doesn't run, and shouldn't delay reading on fast scroll.

## 7. Breakpoints and container queries

- **Breakpoints come from content, not devices:** widen until the layout breaks, then add one. Keep the set small and
  named (`--bp-sm`, `--bp-md`, …), shared between design and code.
- **Test at 320** (WCAG reflow), **360** (the most common Android width), **390–393** (current iPhones and Pixels) and **430**
  (Pro Max), plus landscape at about 844×390.
- **Container queries** (`container-type: inline-size; @container (max-width: 420px)`) let a component adapt to its slot
  rather than the viewport. Ideal for cards reused in different column widths.
- **When retrofitting a site whose desktop is approved**, you can't rewrite base styles mobile-first without
  risking desktop. Add phone-only overrides (`max-width` and capability queries) instead; see `retrofit-workflow.md`.
