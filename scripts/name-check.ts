/**
 * The name check (part of `npm run check`). Four checks:
 *
 *   1. Skill names: every SKILL.md in the plugin folder (plugin/attribution-brain/skills/<name>/) names itself after
 *      its folder; folder names are unique by construction.
 *   2. The tree carries no real account: every tracked file as it stands on disk, plus every untracked, non-ignored
 *      file, is read. Refused: a string from the local deny
 *      list (account, campaign, ad-group, keyword, event and revenue-setting names, figures, dates: any class the
 *      owner lists), a real id from the local setup (project, view, filter, revenue setting), a project id outside
 *      the synthetic set, an Attribution report link that is not a synthetic example (which covers the account's
 *      dashboard path segment), and a report id value (dashboard_report_id=...) that is not a synthetic example.
 *   3. No real-looking filter id: a six- or seven-digit number outside a fixtures/ folder that is not one of
 *      the synthetic filter ids (a scope id is read from the session's filter tree, never written into the library).
 *      A git commit named as one ("commit 2406944", "main at 2406944", "zip 2 (`7971326`)") and a test's timeout are not ids.
 *   4. No real-looking id in the MCP's own "(ID: n)" or "(ID: n, Type: ...)" form: an id of four or more digits
 *      must be a synthetic project, view or filter id.
 *      With `--base <ref>`, the added lines of <ref>..HEAD are read too. Untracked files at the repository root are
 *      local working notes and are not scanned. This script and the public gate are scanned like any other file.
 *      With `--staged`, only the files the commit adds or changes are read, whole, as the index holds them: the
 *      pre-commit hook in .githooks/, which `npm ci` installs, runs it so a banned string never enters history.
 *
 * Real strings are never in the tree. They come from the deny list: in CI the NAME_CHECK_DENY_LIST secret, which the
 * workflow writes to a file outside the checkout and names in NAME_CHECK_DENY_LIST_FILE; locally each maintainer's
 * gitignored name-check.local.txt, read from the main checkout in a worktree too. The project name and every id in the gitignored brains/<brain>/brain-config.local.md
 * count too. A finding names its file, line and class, never the real string.
 *
 *   npm run name-check
 *   npm run name-check -- --base origin/main
 *   npm run name-check -- --staged
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** The environment variable naming the deny list file CI writes from its secret, outside the checkout. */
export const DENY_LIST_ENV = "NAME_CHECK_DENY_LIST_FILE";

/** The synthetic project ids the goldens and docs use. */
export const SYNTHETIC_IDS = new Set(["1234", "5678", "9999"]);
/** The synthetic view ids the plugin's eval mocks use beside the project ids. */
export const SYNTHETIC_VIEW_IDS = new Set(["5600"]);
/** The synthetic filter ids the skills, goldens and docs' examples use. */
export const SYNTHETIC_FILTER_IDS = new Set(["1234567", "7654321"]);
/** Attribution addresses that are not report links. */
const ALLOWED_URL = /^https?:\/\/(?:mcp\.attributionapp\.com\/mcp|dashboard\.attributionapp\.com\/onboarding|docs\.attributionapp\.com\/|(?:www\.)?attributionapp\.com(?:\/|\/privacy\/?)?$)/;

export type Finding = { where: string; problem: string };

function git(args: string[]): string {
  return execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
}

const frontName = (file: string) => (readFileSync(file, "utf8").match(/^name:\s*(.+)$/m) ?? ["", ""])[1].trim();
const dirs = (rel: string) => (existsSync(path.join(REPO_ROOT, rel)) ? readdirSync(path.join(REPO_ROOT, rel), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);

export function checkSkillNames(): Finding[] {
  const out: Finding[] = [];
  const root = "plugin/attribution-brain/skills";
  for (const d of dirs(root)) {
    const rel = `${root}/${d}/SKILL.md`;
    if (!existsSync(path.join(REPO_ROOT, rel))) continue;
    const name = frontName(path.join(REPO_ROOT, rel));
    if (name !== d) out.push({ where: rel, problem: `skill name "${name}" does not match its folder "${d}"` });
  }
  return out;
}

/** Real strings and ids, from the gitignored local files only. */
/** True when a canonical path lies inside the repository, compared by whole path segments. */
export function insideRepo(canonical: string): boolean {
  const rel = path.relative(realpathSync(REPO_ROOT), canonical);
  return !(rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel));
}

/** The deny list's entries: the file CI writes from its secret (never inside the repository) and the local file. */
export function denyListEntries(): string[] {
  const fromEnv = process.env[DENY_LIST_ENV];
  if (fromEnv && existsSync(fromEnv) && insideRepo(realpathSync(fromEnv))) {
    throw new Error(`${DENY_LIST_ENV} must name a file outside the repository`);
  }
  // A linked worktree reads the main checkout's file too; a folder that is no checkout of its own reads only its own.
  const mainCheckout = existsSync(path.join(REPO_ROOT, ".git"))
    ? path.dirname(git(["rev-parse", "--path-format=absolute", "--git-common-dir"]).trim())
    : REPO_ROOT;
  const out: string[] = [];
  for (const list of new Set([fromEnv, path.join(REPO_ROOT, "name-check.local.txt"), path.join(mainCheckout, "name-check.local.txt")])) {
    if (!list || !existsSync(list)) continue;
    for (const l of readFileSync(list, "utf8").split("\n")) {
      const n = l.replace(/#.*/, "").trim();
      if (n) out.push(n);
    }
  }
  return out;
}

export function realNames(): { names: string[]; ids: string[] } {
  const names = new Set<string>();
  const ids = new Set<string>();
  for (const b of dirs("brains")) {
    const f = path.join(REPO_ROOT, "brains", b, "brain-config.local.md");
    if (!existsSync(f)) continue;
    const t = readFileSync(f, "utf8");
    const name = t.match(/project_name:\s*`([^`<]+)`/)?.[1]?.trim();
    if (name) names.add(name);
    // Every id the setup holds: the project, its views, filters and revenue settings.
    for (const m of t.matchAll(/\b(?:project|view|default_view|filter|filter_group|revenue_group)_ids?:\s*`(\d{3,})`/g)) if (!SYNTHETIC_IDS.has(m[1])) ids.add(m[1]);
    for (const m of t.matchAll(/^- `(\d{3,})` /gm)) if (!SYNTHETIC_IDS.has(m[1])) ids.add(m[1]);
  }
  for (const n of denyListEntries()) names.add(n);
  return { names: [...names], ids: [...ids] };
}

/** One line's problems: a real string or id, a non-synthetic project id, a real report link or report id. No finding
 * repeats the real string: it names the class and, for the deny list, the entry's line number. */
export function scanLine(line: string, real = realNames()): string[] {
  const problems: string[] = [];
  real.names.forEach((n, i) => {
    if (n.length < 3) return;
    // Whole matches only: an id never inside a longer number or hash, a name never inside a longer word ("Ace" is
    // not in "place"), a figure never inside a longer figure.
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const hit = /^\d+$/.test(n) ? new RegExp(`(?<![0-9a-fA-F])${n}(?![0-9a-fA-F])`).test(line) : new RegExp(`(?<![A-Za-z0-9])${esc}(?![A-Za-z0-9])`, "i").test(line);
    if (hit) problems.push(`carries a real string from the local deny list (entry ${i + 1})`);
  });
  for (const id of real.ids) if (new RegExp(`(?<![0-9a-fA-F])${id}(?![0-9a-fA-F])`).test(line)) problems.push("carries a real id from the local setup");
  for (const m of line.matchAll(/\bproject(?:[ _]id)?[:\s(]*`?(\d{3,})/gi)) {
    if (!SYNTHETIC_IDS.has(m[1])) problems.push(`a project id is not one of the synthetic ids (${[...SYNTHETIC_IDS].join(", ")})`);
  }
  for (const m of line.matchAll(/\(ID:\s*(\d{4,})(?=[,)])/g)) {
    if (![SYNTHETIC_IDS, SYNTHETIC_VIEW_IDS, SYNTHETIC_FILTER_IDS].some((s) => s.has(m[1]))) problems.push("an \"(ID: n)\" id is not one of the synthetic project, view or filter ids");
  }
  for (const m of line.matchAll(/https?:\/\/[a-z0-9.-]*attributionapp\.com[^\s)>`"'\]]*/gi)) {
    if (ALLOWED_URL.test(m[0])) continue;
    if (/example|\.\.\.|</i.test(m[0])) continue; // a synthetic example, or a placeholder ("https://dashboard.attributionapp.com/...")
    problems.push("an Attribution report link is not a synthetic example");
  }
  for (const m of line.matchAll(/\b(?:dashboard|comparison|cohort|first_time_purchasers|paths)_report_id=([A-Za-z0-9]{16,})/g)) {
    if (/example/i.test(m[1]) || /^0+$/.test(m[1]) || /example/i.test(line.slice(Math.max(0, m.index! - 80), m.index!))) continue;
    problems.push("a report id is not a synthetic example");
  }
  return problems;
}

/** A real-looking filter id: a six- or seven-digit number outside a fixtures/ folder and the synthetic set.
 * Not an id: a figure (a $, a comma or a decimal point beside it), a hex colour, a commit named as one, a timeout. */
export function scanIds(where: string, line: string): string[] {
  if (/(^|\/)(?:synthetic-)?fixtures\//.test(where)) return [];
  const problems: string[] = [];
  for (const m of line.matchAll(/(?<![\w#.,$\/=:-])\d{6,7}(?![\w%]|[.,]\d)/g)) {
    if (SYNTHETIC_FILTER_IDS.has(m[0])) continue;
    const before = line.slice(Math.max(0, m.index! - 24), m.index!);
    if (/\b(?:commit|main at|zip \d+ \(`?)\s*$/i.test(before) || /(?:timeout:\s*|\},\s*)$/.test(before)) continue;
    problems.push(`a six- or seven-digit id is not one of the synthetic filter ids (${[...SYNTHETIC_FILTER_IDS].join(", ")})`);
  }
  return problems;
}

/** The added lines to check: working tree vs HEAD, untracked files, and optionally base..HEAD. */
export function diffLines(base?: string): { where: string; line: string }[] {
  const out: { where: string; line: string }[] = [];
  const fromDiff = (args: string[]) => {
    let file = "";
    let n = 0;
    for (const l of git(args).split("\n")) {
      if (l.startsWith("+++ ")) { file = l.slice(6); continue; }
      const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
      if (h) { n = Number(h[1]); continue; }
      if (l.startsWith("+") && !l.startsWith("+++")) { out.push({ where: `${file}:${n}`, line: l.slice(1) }); n++; }
      else if (!l.startsWith("-")) n++;
    }
  };
  fromDiff(["diff", "--no-color", "--unified=0", "HEAD"]);
  if (base) fromDiff(["diff", "--no-color", "--unified=0", `${base}..HEAD`]);
  // Untracked root files are local working notes (the package test's rule too): never part of the commit.
  for (const rel of git(["ls-files", "--others", "--exclude-standard"]).split("\n").filter((p) => p.includes("/"))) {
    const abs = path.join(REPO_ROOT, rel);
    let t = "";
    try { t = readFileSync(abs, "utf8"); } catch { continue; }
    if (t.includes("\u0000")) continue; // binary
    t.split("\n").forEach((line, i) => out.push({ where: `${rel}:${i + 1}`, line }));
  }
  return out;
}

/** Every tracked file as it stands on disk, as { where, line }. */
export function treeLines(): { where: string; line: string }[] {
  const out: { where: string; line: string }[] = [];
  for (const rel of git(["ls-files"]).split("\n").filter(Boolean)) {
    let t = "";
    try { t = readFileSync(path.join(REPO_ROOT, rel), "utf8"); } catch { continue; } // deleted in the tree
    if (t.includes("\u0000")) continue; // binary
    t.split("\n").forEach((line, i) => out.push({ where: `${rel}:${i + 1}`, line }));
  }
  return out;
}

/** The files the commit adds or changes, whole, as the index holds them. Read from the index, not from a diff, so no
 * diff driver, text conversion or -diff attribute can hide a line. */
export function stagedLines(): { where: string; line: string }[] {
  const out: { where: string; line: string }[] = [];
  for (const rel of git(["diff", "--cached", "--name-only", "--diff-filter=ACMRT", "-z"]).split("\u0000").filter(Boolean)) {
    const t = git(["cat-file", "blob", `:0:${rel}`]); // ":0:" so a path like "0:x.md" is never read as a stage number
    if (t.includes("\u0000")) continue; // binary
    t.split("\n").forEach((line, i) => out.push({ where: `${rel}:${i + 1}`, line }));
  }
  return out;
}

export function checkDiff(base?: string): Finding[] {
  return checkLines([...treeLines(), ...diffLines(base)]);
}

function checkLines(lines: { where: string; line: string }[]): Finding[] {
  const real = realNames();
  const out: Finding[] = [];
  const seen = new Set<string>();
  for (const { where, line } of lines) {
    if (seen.has(where + "\u0000" + line)) continue;
    seen.add(where + "\u0000" + line);
    for (const problem of [...scanLine(line, real), ...scanIds(where, line)]) out.push({ where, problem });
  }
  return out;
}

function main(argv: string[]) {
  const i = argv.indexOf("--base");
  const base = i >= 0 ? argv[i + 1] : undefined;
  const staged = argv.includes("--staged");
  const real = realNames();
  const findings = staged ? checkLines(stagedLines()) : [...checkSkillNames(), ...checkDiff(base)];
  console.log(`name check: ${staged ? "the staged files" : `skill names, and the tree${base ? ` (and ${base}..HEAD)` : ""}`} against ${real.names.length} real string(s) and ${real.ids.length} real id(s) from the local files`);
  if (!real.names.length) console.log(`note: no deny list found ($${DENY_LIST_ENV}, name-check.local.txt, brains/<brain>/brain-config.local.md); only ids and links are checked`);
  for (const f of findings) console.log(`  ${f.where}: ${f.problem}`);
  if (findings.length) { console.error(`name check: ${findings.length} finding(s)`); process.exit(1); }
  console.log("name check: clean");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
