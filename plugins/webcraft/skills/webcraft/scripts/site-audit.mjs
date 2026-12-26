#!/usr/bin/env node
/**
 * site-audit.mjs — measure the mobile experience of a running site.
 *
 *   node site-audit.mjs <baseUrl> [path ...] [--out dir] [--widths 360,390,430] [--engine chromium|webkit|firefox] [--no-shots]
 *   node site-audit.mjs http://localhost:4321 / /about/ /contact/ --out .site-audit
 *
 * Needs Playwright: resolved from the current project, else from this folder (run `npm ci` here once,
 * then `npx playwright install chromium webkit firefox`). `--engine webkit` runs Safari's engine — the closest thing
 * to iOS Safari without a device (still not a substitute for a real iPhone).
 *
 * For every path × width it emulates a phone (isMobile, hasTouch, 3× DPR, iOS UA) and records:
 *   - horizontal overflow and the elements causing it
 *   - tap targets < 44px (and < 24px, the WCAG 2.2 AA floor) and targets < 8px apart
 *   - text < 12px; form fields < 16px (iOS Safari zooms on focus)
 *   - characters per line of body paragraphs (phones: ~35–50 is comfortable, < 30 reads choppy; 45–75 is the desktop rule)
 *   - images whose natural size is < 0.8× or > 2× what the screen needs (blur / waste)
 *   - fixed/sticky elements and how much viewport they take
 *   - page length in screens, JS errors
 * Plus landscape (844×390) and dark-scheme fold screenshots of each path.
 *
 * Output: <out>/report.json, <out>/report.md and screenshots (<out>/shots/).
 * It reads the page only; it never clicks submit or changes state.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const bool = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const OUT = path.resolve(flag('--out', '.site-audit'));
const WIDTHS = flag('--widths', '360,390,430').split(',').map(Number);
const SHOTS = !bool('--no-shots');
const ENGINE_ARG = flag('--engine', 'chromium');
const [base, ...paths] = args;
if (!base || base === '--help' || base === '-h' || !/^https?:\/\//.test(base)) { console.error('usage: site-audit.mjs <baseUrl> [path ...] [--out dir] [--widths 360,390,430] [--engine chromium|webkit|firefox] [--no-shots]'); process.exit(2); }
const PATHS = paths.length ? paths : ['/'];

// Resolve Playwright from the project first, then from this skill's own scripts/node_modules
// (`npm install` in scripts/ once), so the script works in any repo.
const here = path.dirname(new URL(import.meta.url).pathname);
let pw; let channel;
// Full `playwright` (bundled Chromium + WebKit) wins over `playwright-core` (needs a local Chrome).
outer: for (const [mod, ch] of [['playwright', undefined], ['playwright-core', 'chrome']]) {
  for (const dir of [process.cwd(), here]) {
    try { pw = createRequire(path.join(dir, 'noop.js'))(mod); channel = ch; break outer; } catch {}
  }
}
if (!pw) {
  console.error(`Playwright not found. One-time setup:\n  cd ${here} && npm ci && npx playwright install chromium webkit firefox`);
  process.exit(2);
}
const ENGINE = ENGINE_ARG.toLowerCase(); // chromium | webkit (Safari's engine) | firefox
if (!['chromium', 'webkit', 'firefox'].includes(ENGINE)) { console.error('--engine must be chromium, webkit or firefox'); process.exit(2); }
if (ENGINE !== 'chromium' && channel) { console.error(`--engine ${ENGINE} needs the full \`playwright\` package (npm ci in scripts/).`); process.exit(2); }

const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const slug = (p) => p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home';

function measure(deviceW) {
  // Mobile Chromium widens the layout viewport to fit too-wide content (and zooms out), so innerWidth can exceed
  // the device width while scrollWidth looks fine. Measure against the device width instead.
  const W = deviceW; const H = innerHeight;
  const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''}`;
  const label = (e) => (e.getAttribute('aria-label') || e.textContent || e.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  const o = {};
  o.overflowPx = Math.max(0, Math.max(document.documentElement.scrollWidth, innerWidth) - W);
  o.overflowers = [...document.querySelectorAll('body *')].filter((e) => vis(e) && e.getBoundingClientRect().right > W + 1 && getComputedStyle(e).position !== 'fixed')
    .filter((e) => !e.closest('[aria-hidden="true"], [inert], dialog:not([open])')).slice(0, 8).map(name);
  // Inline links inside running text are exempt from target size (WCAG 2.5.8), so skip links inside <p>.
  const targets = [...document.querySelectorAll('a[href], button, [role="button"], input:not([type=hidden]), select, textarea, summary')]
    .filter((e) => vis(e) && !e.closest('[inert], dialog:not([open]), .sr-only, .visually-hidden, p') && e.getBoundingClientRect().width > 2);
  const boxes = targets.map((e) => ({ e, b: e.getBoundingClientRect() }));
  o.targetsUnder44 = boxes.filter(({ b }) => b.width < 44 || b.height < 44).map(({ e, b }) => `${name(e)} "${label(e)}" ${Math.round(b.width)}×${Math.round(b.height)}`);
  o.targetsUnder24 = boxes.filter(({ b }) => b.width < 24 || b.height < 24).map(({ e, b }) => `${name(e)} "${label(e)}" ${Math.round(b.width)}×${Math.round(b.height)}`);
  const crowded = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i].b; const c = boxes[j].b;
    if (boxes[i].e.contains(boxes[j].e) || boxes[j].e.contains(boxes[i].e)) continue;
    const gx = Math.max(c.left - a.right, a.left - c.right); const gy = Math.max(c.top - a.bottom, a.top - c.bottom);
    const gap = Math.max(gx, gy);
    if (gap >= 0 && gap < 8 && (Math.min(a.height, c.height) < 44 || Math.min(a.width, c.width) < 44)) crowded.push(`"${label(boxes[i].e)}" ↔ "${label(boxes[j].e)}" ${Math.round(gap)}px`);
  }
  o.crowdedTargets = crowded.slice(0, 15);
  const small = new Map();
  for (const e of document.querySelectorAll('body *')) {
    if (!vis(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (e.closest('[aria-hidden="true"], .sr-only, .visually-hidden')) continue;
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 12) small.set(`${name(e)} ${fs}px`, label(e));
  }
  o.textUnder12 = [...small].slice(0, 25).map(([k, v]) => `${k} "${v}"`);
  o.fieldsUnder16 = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, select')]
    .filter(vis).map((e) => `${name(e)}${e.name ? '[' + e.name + ']' : ''} ${getComputedStyle(e).fontSize}`).filter((s) => parseFloat(s.split(' ').pop()) < 16);
  const ps = [...document.querySelectorAll('main p, article p, main li')].filter((p) => vis(p) && p.textContent.trim().length > 90);
  const cpl = ps.map((p) => { const cs = getComputedStyle(p); return Math.round(p.getBoundingClientRect().width / (parseFloat(cs.fontSize) * 0.5)); }).sort((a, b) => a - b);
  o.charsPerLine = cpl.length ? { min: cpl[0], median: cpl[Math.floor(cpl.length / 2)], max: cpl[cpl.length - 1] } : null;
  o.textInset = ps.length ? Math.round(Math.min(...ps.map((p) => p.getBoundingClientRect().left))) : null;
  o.images = [...document.images].filter(vis).map((i) => {
    const need = Math.round(i.getBoundingClientRect().width * devicePixelRatio);
    return { src: (i.currentSrc || i.src).split('/').pop().slice(0, 40), natural: i.naturalWidth, needed: need, loading: i.loading };
  }).filter((i) => i.natural && (i.natural < i.needed * 0.8 || i.natural > i.needed * 2));
  o.fixed = [...document.querySelectorAll('body *')].filter((e) => { const p = getComputedStyle(e).position; return (p === 'fixed' || p === 'sticky') && vis(e); })
    .map((e) => { const b = e.getBoundingClientRect(); return `${name(e)} ${getComputedStyle(e).position} ${Math.round(b.height)}px (${Math.round((Math.min(b.height, H) / H) * 100)}% of viewport)`; })
    .filter((s) => !/ 0px |\(100% of/.test(s)).slice(0, 8);
  o.screens = +(document.documentElement.scrollHeight / H).toFixed(1);
  o.canvases = [...document.querySelectorAll('canvas')].filter(vis).map((c) => `${c.width}×${c.height}`);
  return o;
}

// Firefox can't emulate isMobile; it still gets touch, width and UA.
const PHONE = ENGINE === 'firefox' ? { hasTouch: true } : { isMobile: true, hasTouch: true };
const browser = ENGINE === 'chromium' ? await pw.chromium.launch(channel ? { channel } : {}) : await pw[ENGINE].launch();
const report = {};
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 3, ...PHONE, userAgent: IOS_UA, reducedMotion: 'reduce' });
  for (const p of PATHS) {
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(new URL(p, base).href, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    await page.waitForTimeout(400);
    report[`${p} @${w}`] = { ...(await page.evaluate(measure, w)), errors };
    if (SHOTS && w === 390) await page.screenshot({ path: path.join(OUT, 'shots', `${slug(p)}-390-full.png`), fullPage: true });
    if (SHOTS) await page.screenshot({ path: path.join(OUT, 'shots', `${slug(p)}-${w}-fold.png`) });
    await page.close();
  }
  await ctx.close();
}
if (SHOTS) for (const [tag, opts] of [['landscape', { viewport: { width: 844, height: 390 } }], ['dark', { viewport: { width: 390, height: 844 }, colorScheme: 'dark' }]]) {
  const ctx = await browser.newContext({ ...opts, deviceScaleFactor: 2, ...PHONE, userAgent: IOS_UA, reducedMotion: 'reduce' });
  for (const p of PATHS) { const page = await ctx.newPage(); await page.goto(new URL(p, base).href, { waitUntil: 'networkidle' }); await page.screenshot({ path: path.join(OUT, 'shots', `${slug(p)}-${tag}.png`) }); await page.close(); }
  await ctx.close();
}
await browser.close();

fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
const md = ['# Mobile audit', '', `Base: ${base} · ${ENGINE} · widths ${WIDTHS.join('/')} · ${new Date().toISOString().slice(0, 10)}`, '',
  '| page @width | overflow | <44 targets | <24 | crowded | text <12 | fields <16 | chars/line (min/med) | images off | screens |', '|---|---|---|---|---|---|---|---|---|---|'];
for (const [k, r] of Object.entries(report)) md.push(`| ${k} | ${r.overflowPx} | ${r.targetsUnder44.length} | ${r.targetsUnder24.length} | ${r.crowdedTargets.length} | ${r.textUnder12.length} | ${r.fieldsUnder16.length} | ${r.charsPerLine ? r.charsPerLine.min + '/' + r.charsPerLine.median : '–'} | ${r.images.length} | ${r.screens} |`);
md.push('', '## Details (390 px)', '');
for (const [k, r] of Object.entries(report)) {
  if (!k.endsWith('@390')) continue;
  md.push(`### ${k}`);
  for (const f of ['overflowers', 'targetsUnder24', 'targetsUnder44', 'crowdedTargets', 'textUnder12', 'fieldsUnder16', 'images', 'fixed', 'canvases', 'errors']) {
    const v = r[f]; if (v && v.length) md.push(`- **${f}**: ${v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' · ')}`);
  }
  if (r.charsPerLine) md.push(`- **charsPerLine**: ${JSON.stringify(r.charsPerLine)} · text inset ${r.textInset}px`);
  md.push('');
}
fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n'));
console.log(md.slice(0, 4 + Object.keys(report).length + 1).join('\n'));
console.log(`\n→ ${path.join(OUT, 'report.md')}`);
