# कला kala

**Skills for building the web well.** *Kala (कला) is Hindi for "art" or "craft".*

Agent skills in the open [Agent Skills](https://agentskills.io) format: plain Markdown that Claude Code and other
skill-aware coding agents load only when a task needs them. No hooks, no telemetry, no remote code. See [SECURITY.md](SECURITY.md).

## Skills

### webcraft

Build, audit and refine websites and web apps that are robust, fast, accessible and beautiful, phone-first.

- **Five modes:** Audit, Build, Refine, Retrofit (change mobile while desktop stays locked), Ship-check.
- **Measures before it opines:** a Playwright audit for Chromium, WebKit (Safari's engine) and Firefox. It reports overflow,
  tap targets, iOS zoom on form fields, line length, mis-sized images and fixed-bar height, with phone, landscape and dark screenshots.
- **Covers what generic UI skills miss:** iOS Safari quirks, modern CSS with browser-support status and fallbacks,
  design-system tokens, WCAG 2.2, security headers and form hardening, privacy-first analytics, agent-readable
  markup, and a log of real pitfalls from shipping a production site.
- **Works with your stack.** It reads your project's conventions first and assumes no framework.

It keeps your context small. Only the name and description are always loaded; `SKILL.md` is a short router (about
90 lines), and the 19 reference files load one at a time when a task needs them.

## Install

**Claude Code** (plugin marketplace):

```
/plugin marketplace add shaileshshivam/kala
/plugin install webcraft@kala
```

**Any agent that supports the Agent Skills format**: copy the skill folder into the place
that agent loads skills from, for example:

```bash
git clone https://github.com/shaileshshivam/kala.git
cp -r kala/plugins/webcraft/skills/webcraft ~/.claude/skills/      # Claude Code, without the marketplace
```

**Optional: the audit script** (Node 22+). It uses your project's Playwright if it has one, else its own pinned copy:

```bash
cd <skill-folder>/scripts && npm ci && npx playwright install chromium webkit firefox
```

## Use

Start your site locally, then ask in plain words:

- "Audit this site on mobile."
- "Why does the header look wrong in Safari?"
- "Get this ready to launch."
- "Polish the pricing page, but don't change desktop."

Or run the measurement yourself:

```bash
node <skill-folder>/scripts/site-audit.mjs http://localhost:3000 / /pricing/ --out .site-audit
node <skill-folder>/scripts/site-audit.mjs http://localhost:3000 / --engine webkit
```

## Repository

```
.claude-plugin/marketplace.json    the marketplace (lists each plugin)
plugins/<plugin>/                  one plugin per skill family
  .claude-plugin/plugin.json
  skills/<skill>/SKILL.md          the skill; references/ and scripts/ beside it
scripts/check.mjs                  safety and integrity check (CI runs it on every push)
```

## Credits

Built from standards (WCAG 2.2, Apple HIG, Material 3, web.dev, Baseline) and hands-on work on a production site.
Ideas borrowed with thanks are credited where they're used, including Anthropic's frontend-design, Vercel's web
interface guidelines, Google Chrome's modern-web-guidance, Emil Kowalski's motion skills and pbakaus/impeccable.

## License

MIT
