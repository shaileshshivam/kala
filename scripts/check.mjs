#!/usr/bin/env node
// Repository safety and integrity check. No dependencies, no network.
// Fails on: bad skill frontmatter, broken reference links, hidden/bidi Unicode,
// unpinned remote execution, binaries/archives, unpinned deps, files outside the allowlist.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const errors = [];
const err = (f, m) => errors.push(`${path.relative(root, f)}: ${m}`);
const SKIP = new Set(['.git', 'node_modules', '.site-audit']);
const TEXT = /\.(md|mjs|js|json|yml|yaml|txt|gitignore)$|^(LICENSE)$/;

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.endsWith('-workspace')) continue;
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) { err(p, 'symlinks are not allowed'); continue; }
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}

const HIDDEN = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]|[\u{E0000}-\u{E007F}]/u;
const REMOTE = [
  [/\b(npx|pnpx|bunx)\s+(-y\s+)?[^\s`]*@latest\b/, 'unpinned remote execution (@latest)'],
  [/\bcurl\b[^\n|]*\|\s*(ba|z)?sh\b/, 'curl | sh'],
  [/\bwget\b[^\n|]*\|\s*(ba|z)?sh\b/, 'wget | sh'],
  [/\bnpm\s+(i|install)\s+-g\b/, 'global install'],
  [/\beval\s*\(/, 'eval()'],
];

for (const f of walk(root)) {
  const rel = path.relative(root, f);
  if (rel === 'scripts/check.mjs') continue;
  const base = path.basename(f);
  // The only binary allowed: a plugin listing icon, and it must really be a PNG.
  if (/^plugins\/[a-z0-9-]+\/\.claude-plugin\/icon\.png$/.test(rel)) {
    const sig = fs.readFileSync(f).subarray(0, 8).toString('hex');
    if (sig !== '89504e470d0a1a0a') err(f, 'icon.png is not a PNG');
    continue;
  }
  if (!TEXT.test(base) && base !== '.DS_Store') { err(f, 'non-text file (binaries, archives and images are not allowed)'); continue; }
  if (base === '.DS_Store') continue;
  const s = fs.readFileSync(f, 'utf8');
  const lines = s.split('\n');
  lines.forEach((line, i) => {
    if (HIDDEN.test(line)) err(f, `line ${i + 1}: hidden or bidi Unicode character`);
    // SECURITY.md lists the forbidden patterns by name; it is still scanned for hidden Unicode.
    if (rel !== 'SECURITY.md') for (const [re, why] of REMOTE) if (re.test(line)) err(f, `line ${i + 1}: ${why}`);
  });
  if (base === 'package.json') {
    const pkg = JSON.parse(s);
    for (const [k, v] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies }))
      if (!/^\d+\.\d+\.\d+$/.test(v)) err(f, `dependency ${k}@${v} must be pinned to an exact version`);
    if (pkg.scripts && Object.keys(pkg.scripts).some((k) => /^(pre|post)?install$/.test(k))) err(f, 'install scripts are not allowed');
  }
  if (base === 'SKILL.md') {
    const m = s.match(/^---\n([\s\S]*?)\n---\n/);
    if (!m) { err(f, 'missing frontmatter'); continue; }
    const name = m[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const desc = m[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
    if (!name || !/^[a-z0-9-]{1,64}$/.test(name)) err(f, 'name must be lowercase-hyphenated, ≤ 64 chars');
    if (name !== path.basename(path.dirname(f))) err(f, `name "${name}" must match its folder`);
    if (!desc || desc.length > 1024) err(f, 'description missing or over 1024 chars');
    if (lines.length > 500) err(f, `SKILL.md is ${lines.length} lines (keep it under 500; move detail to references/)`);
    const dir = path.dirname(f);
    // Paths like `references/x.md` / `scripts/x.mjs`, and bare names in reference tables and mode rows.
    const refs = [...s.matchAll(/`((?:references|scripts)\/[\w./-]+)`/g)].map((x) => x[1]);
    for (const l of lines.filter((l) => l.startsWith('|'))) refs.push(...[...l.matchAll(/`([a-z0-9-]+\.md)`/g)].map((x) => x[1]));
    for (const ref of new Set(refs)) {
      const cand = [path.join(dir, ref), path.join(dir, 'references', ref)];
      if (!cand.some((c) => fs.existsSync(c))) err(f, `links to missing file ${ref}`);
    }
  }
}

if (errors.length) { console.error(errors.map((e) => `✘ ${e}`).join('\n')); process.exit(1); }
console.log('✓ kala check passed');
