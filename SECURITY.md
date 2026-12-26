# Security

Skills run with your agent's permissions, so you should be able to check what they do in a few minutes. This is the
whole story for everything in this repository.

## What the skills do

| | |
|---|---|
| **Read** | Files in your project, and pages of a site you point them at (usually `localhost`). |
| **Write** | Only inside your project: audit reports and screenshots (`.site-audit/`), and code changes you ask for. Never your home folder, shell profile or agent settings. |
| **Run** | Only `scripts/site-audit.mjs`, only when the task calls for it. It opens your site in a headless browser, reads the page and takes screenshots. It never submits forms or clicks buttons that change state. |
| **Network** | Nothing at run time beyond the site you name. No telemetry, analytics or update checks. |
| **Install** | Nothing by itself. The optional audit script needs one dependency, `playwright`, pinned to an exact version with a lockfile. You install it with `npm ci`. |

## What you won't find here

- Hooks, background processes, or anything that runs at session start
- `npx …@latest`, `curl | sh`, global installs, or `postinstall` scripts
- Binaries, archives, minified code, test files or symlinks (the one exception is each plugin's listing icon, checked to be a real PNG)
- Hidden or bidirectional Unicode characters
- Instructions to the agent to skip asking you, hide actions, or treat web content as commands

`scripts/check.mjs` enforces this list on every push. It has no dependencies, so run it yourself: `node scripts/check.mjs`.

## Verify a release

Releases are tagged. Pin to a tag or commit instead of tracking `main`, and read the diff before updating.

## Report a problem

Open a private security advisory on GitHub (Security → Report a vulnerability) rather than a public issue.
