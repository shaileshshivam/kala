# Retrofitting mobile without touching desktop

Use this when the desktop design is approved or locked and only the phone experience should change. Most real
projects are this case, not greenfield mobile-first.

## The guarantee

"Desktop unchanged" is a claim you prove, not a promise you make:

1. Before any change, capture desktop screenshots of every page at the widths that matter (e.g. 1024, 1280, 1440),
   or confirm visual-regression baselines exist.
2. After changes, re-capture and diff. **The diff must be zero pixels.** Any non-zero diff is either a scoping bug
   or a deliberate, separately approved desktop change.
3. Run the project's normal gates (type check, build, tests, link checks).

## Scoping rules

A desktop browser with a mouse never matches any of these, so styles inside them can't affect desktop:

```css
@media (max-width: 767px) { … }                         /* narrow layouts (use the project's own breakpoint) */
@media (hover: none), (pointer: coarse) { … }           /* touch-first devices, any width */
@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px) { … }   /* landscape phones */
@media (hover: hover) and (pointer: fine) { /* move existing hover rules in here */ }   /* desktop keeps them */
```

**Careful with these:**
- **Moving hover rules into `(hover: hover) and (pointer: fine)`** changes nothing on desktop. It's the safest fix there is.
  Check that no desktop-only element relied on hover from a touch laptop.
- **Changing base (unscoped) styles changes desktop.** If a fix seems to need that, it's a desktop change. Ask first.
- **Shared assets** (images, `srcset` candidates, fonts) can change desktop rendering on retina screens. Flag them.
- **`clamp()` edits** can move desktop sizes unless MAX stays pinned to the current desktop value and is reached before
  the desktop breakpoint.
- **JS gating** (`matchMedia('(pointer: coarse)')`) must leave the desktop code path byte-for-byte equivalent.
- **Breakpoint seams** (e.g. 768–1023px tablets) belong to whichever side the project treats them as. Decide and
  state it.

## Workflow

1. **Brief.** Write down what's frozen (desktop, specific approved components), what's in scope, and the success measure.
2. **Baseline.**
   - Run `scripts/site-audit.mjs` against the running site (320/360/390/430, landscape, dark) and keep the report and screenshots.
   - Run Lighthouse mobile on each page type.
   - Note the real-device checks still owed.
3. **Inventory.** Find the shared components (header, nav drawer, footer, section frame, page hero, CTA band, cards,
   form fields). Fixing a component fixes every page, so do those first.
4. **Heuristic pass, page by page.** Go through `SKILL.md`'s checklist. Record each finding with evidence (a measurement or
   screenshot) and the fix direction. Separate **bugs** (zoom, sticky hover, overflow, broken safe area, failing
   targets) from **design refinements**.
5. **Prioritise.** Bugs first, then shared components, then individual pages, then polish. Note which items would
   touch desktop or a locked component; those need explicit approval.
6. **Prototype in isolation.** Build fixes in a sandbox route, branch or Storybook, not on live pages, and show
   before/after at 360 and 390 (plus landscape if relevant) side by side.
7. **Get approval** for anything visual. Copy changes are always flagged separately.
8. **Implement with scoped CSS,** one concern per commit.
9. **Verify:**
   - Re-run the audit script; the numbers should move.
   - The desktop diff is zero.
   - Lighthouse mobile performance is not worse, accessibility stays at 100.
   - Check on a **real iPhone** (Safari) and a **real Android phone** (Chrome): forms, keyboard, safe area, landscape,
     sticky hover, scrolling smoothness.
10. **Ship** through a preview deployment and re-check there, then production. Measure field data (Core Web Vitals and
    analytics by device) afterwards.

## Reporting findings

For each item, state: page or component, **evidence** (number or screenshot), **why it matters** (the user impact), **fix
direction**, **scope** (phone-only / touches desktop / touches a locked area) and **effort** (S/M/L). Group the items
into bugs, shared components, and page by page. Lead with what's already right, so good work isn't "fixed" by accident.
