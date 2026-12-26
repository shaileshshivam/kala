# Mobile performance

Phones have about 4–8× less CPU than a developer laptop, plus variable networks and thermal throttling. A page that
feels instant on desktop can be sluggish on a mid-range Android phone. Design decisions are performance decisions:
a full-screen WebGL hero is a design choice with a cost.

## Targets (Core Web Vitals, 75th percentile of real mobile users)

| Metric | Good | What usually breaks it on mobile |
|---|---|---|
| LCP (Largest Contentful Paint) | ≤ 2.5 s | Hero image not prioritised or lazy-loaded; render-blocking fonts or CSS; client-rendered hero |
| INP (Interaction to Next Paint) | ≤ 200 ms | Long JS tasks: animation loops, hydration, heavy handlers, canvas/WebGL on the main thread |
| CLS (Cumulative Layout Shift) | ≤ 0.1 | Images without `width`/`height`; web fonts swapping with different metrics; late banners |

Lab proxies: Lighthouse mobile (a throttled mid-range phone, slow 4G, 4× CPU slowdown). Use **TBT** (Total Blocking
Time) under 200 ms as the lab stand-in for INP. Field data (CrUX, RUM tools such as Vercel Speed Insights) is the truth.

## Images

- Serve AVIF or WebP with `srcset` and `sizes`, so a 390 px phone at 3× gets about a 1170 px image, not a 2400 px
  desktop one, and **not a 1× image either** (it looks blurry on retina phones). Check `naturalWidth` against
  rendered width × `devicePixelRatio`; aim for 1–2× of that.
- The LCP image: `fetchpriority="high"`, never `loading="lazy"`, and preload it if CSS discovers it late.
  Everything below the fold: `loading="lazy" decoding="async"`.
- Always set `width` and `height` (or `aspect-ratio`) to reserve space and avoid CLS.
- Art direction: use `<picture>` with a tighter crop for portrait phones when the desktop image is a wide landscape scene.

## Fonts

- Self-host WOFF2, subset to the glyphs used (especially large scripts such as Devanagari or CJK), and preload only
  the 1–2 faces used above the fold.
- `font-display: swap` for text (or `optional` for decorative faces), plus fallback metric overrides
  (`size-adjust`, `ascent-override`) so the swap doesn't shift layout.
- Every extra family or weight is a request on a slow network. Display faces used only at desktop sizes can be
  skipped on phones.

## JavaScript and effects

- Ship less: islands or partial hydration, `defer`, load-on-interaction for heavy widgets (chat, search palettes,
  captchas, maps, video embeds; show a static facade until tapped).
- **Gate expensive effects by capability, not by width alone:**
  ```js
  const lowPower = matchMedia('(pointer: coarse)').matches
    || navigator.connection?.saveData
    || (navigator.deviceMemory ?? 8) <= 4
    || matchMedia('(prefers-reduced-motion: reduce)').matches;
  ```
  On low power, offer a static or lighter version: render canvases at a lower `devicePixelRatio` (cap at 1–1.5),
  run fewer simulation steps, pause when off-screen (`IntersectionObserver`) and when the tab is hidden
  (`visibilitychange`), and start after first paint or idle (`requestIdleCallback`).
- Scroll and touch handlers: `{ passive: true }`. Animate only `transform` and `opacity`. Avoid layout thrash in
  `scroll` handlers; use `IntersectionObserver` or scroll-driven animations.
- Large decorative SVGs and filters (`feTurbulence`, `feDisplacementMap`, big `backdrop-filter` blurs) are costly on
  mobile GPUs. Test scrolling smoothness on a real mid-range phone.

## Long pages

- `content-visibility: auto` with `contain-intrinsic-size` on below-the-fold sections skips rendering work until
  near the viewport. Check that anchor links and find-in-page still work.
- Reveal-on-scroll animations shouldn't keep content invisible if JS fails or the observer never fires. The
  default state must be visible, with the animation as an enhancement.

## Budget suggestion for a content or portfolio site (mobile)

- LCP ≤ 2.0 s in lab, TBT ≤ 150 ms, CLS ≤ 0.05.
- ≤ 150 KB JS (compressed) on first load for content pages; hero effects load after LCP.
- Each page's above-the-fold images ≤ 200 KB total at 3× DPR.
- Lighthouse mobile Performance ≥ 90 on every page type, with Accessibility at 100.
