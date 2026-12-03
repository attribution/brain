/**
 * The release gate (docs/dev/RELEASING.md): every tracked file of a checkout is publishable, checked on every pull
 * request. It reads the files at HEAD (an archive of HEAD, so an untracked or ignored file is never read) and runs:
 * names and ids against the deny list, e-mails, the licence and security files, the package and manifest URLs, the
 * version agreeing across its three places, the CHANGELOG in customer words, forbidden paths and the .gitignore that
 * keeps them out, the plugin's file count, file sizes and binaries, `claude plugin validate --strict`, and gitleaks.
 *
 *   npm run public-gate                            this checkout
 *   npx tsx scripts/public-gate.ts --tree <dir>    another checkout
 *
 * The deny list is required unless NAME_CHECK_REQUIRE_DENY_LIST is "false" (a fork's pull request, which gets no
 * secrets: the gate says so in one line). It prints every check as PASS or FAIL with its findings, never a real
 * string (the name check names a file, a line and a class only), and exits 1 when anything fails.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { validateTarget } from "./validate-plugin.js";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { denyListEntries, realNames, scanIds, scanLine } from "./name-check.js";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PUBLIC_REPO = "https://github.com/attribution/brain";
const PLUGIN = "plugin/attribution-brain";
/** The plugin's file-count guard (eval/one-copy-per-document.test.ts): the folder's 260 files when it was set, plus 40. */
export const PLUGIN_FILE_GUARD = 300;
export const MAX_BYTES = 256 * 1024;

/** Paths that must never be tracked: a maintainer's local notes, field notes, output of runs on a live account and exports, a design
 * folder built from live reads, images and archives. */
const FORBIDDEN = [/^docs\/design\//, /\.local\.(md|txt)$/, /(^|\/)REAL-RUN-NOTES\.md$/, /^runs\//, /^exports\//,
  /\.png$|\.jpe?g$|\.gif$|\.pdf$|\.zip$/i];
/** The retired source trees, and the operator harness, which lives in its own private repository. */
const RETIRED = [/^SPEC\.md$/, /^codex\//, /^ops\//, /^scripts\/operator-drive\.ts$/];
/** The synthetic plan fixtures carry the plan file's own name, plan.local.md; every line in them is invented. Only that
 * name is excused, and only from the local-note rule. */
const SYNTHETIC_PLAN = /^eval\/synthetic-fixtures\/(?:[^/]+\/)*plan\.local\.md$/;
const LOCAL_NOTE = FORBIDDEN[1];
/** The plugin's icon, the one image the tree carries: the Claude directory shows it on the plugin's listing. */
export const ICON = `${PLUGIN}/.claude-plugin/icon.png`;
/** True when a tracked path must not be in the tree. */
export const forbidden = (p: string) =>
  p !== ICON && (FORBIDDEN.some((f) => f.test(p) && !(f === LOCAL_NOTE && SYNTHETIC_PLAN.test(p))) || RETIRED.some((r) => r.test(p)));
/** Probes the .gitignore must ignore, so a forbidden file can never be added by accident. */
const IGNORE_PROBES = ["docs/design/page.md", "notes.local.md", "brains/dtc-ecommerce/brain-config.local.md",
  "brains/dtc-ecommerce/REAL-RUN-NOTES.md", "exports/acme.csv", "runs/session.md"];
/** Emails allowed in the tree: the vendor's role aliases, and reserved example domains (synthetic). */
const ROLE_ALIAS = /^(?:support|security)@attributionapp\.com$/i;
const SYNTHETIC_EMAIL = /@(?:[a-z0-9-]+\.)*example(?:\.(?:com|org|net))?$/i;
/** Words that are not a customer's: run and requirement codes, spec citations, rule codes, the repository's own notes. */
const NOT_CUSTOMER_WORDS = /\bRun \d|\bSPEC\b|§|\bR\d{1,2}\b|\bDF-[A-Z]+|outside this repository|\bmaintainer|\bgolden|\bfixture|\.ts\b|\.py\b/;
const CHANGELOG_VERSIONS = ["1.4.4", "1.4.3", "1.4.2", "1.4.1", "1.4.0", "1.3.1", "1.3.0", "1.2.1", "1.2.0", "1.1.1", "1.1.0"];

/** The CHANGELOG's problems: an optional "## Unreleased" section, first; each pinned version's entry, in order; the
 * history before the public release, last; every line of them in customer words. */
export function changelogProblems(c: string): string[] {
  const problems: string[] = [];
  const section = (at: number) => { const end = c.indexOf("\n## ", at + 4); return c.slice(at, end < 0 ? undefined : end); };
  const words = (label: string, s: string) => s.split("\n").forEach((l, i) => {
    if (NOT_CUSTOMER_WORDS.test(l)) problems.push(`${label}, line ${i + 1}: not customer words (${l.match(NOT_CUSTOMER_WORDS)![0]})`);
  });
  const first = c.search(/^## /m);
  for (const m of c.matchAll(/^## Unreleased$/gm)) {
    if (m.index !== first) problems.push('"## Unreleased" is not the first section');
    words("Unreleased", section(m.index));
  }
  let last = -1;
  for (const v of CHANGELOG_VERSIONS) {
    const at = c.search(new RegExp(`^## ${v.replace(/\./g, "\\.")} \\(\\d{4}-\\d{2}-\\d{2}\\)$`, "m"));
    if (at < 0) { problems.push(`no "## ${v} (<date>)" entry`); continue; }
    if (at < last) problems.push(`${v} is out of order`);
    last = at;
    words(v, section(at));
  }
  // The history before the public release: the last section, in customer words too.
  const before = c.search(/^## Before 1\.0\.0$/m);
  if (before < 0 || before < last) problems.push('no "## Before 1.0.0" section after the public entries');
  else words("Before 1.0.0", c.slice(before));
  return problems;
}

type Check = { name: string; ok: boolean; notes: string[] };
const checks: Check[] = [];
function check(name: string, run: () => string[] | { problems: string[]; notes?: string[] }): Check {
  let problems: string[] = [];
  let notes: string[] = [];
  try {
    const r = run();
    if (Array.isArray(r)) problems = r;
    else { problems = r.problems; notes = r.notes ?? []; }
  } catch (e) {
    problems = [`could not run: ${(e as Error).message.split("\n")[0]}`];
  }
  const c = { name, ok: problems.length === 0, notes: [...notes, ...problems.map((p) => `FAIL: ${p}`)] };
  checks.push(c);
  console.log(`${c.ok ? "PASS" : "FAIL"}  ${name}`);
  for (const n of c.notes) console.log(`      ${n}`);
  return c;
}

const run = (cmd: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv) =>
  spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...env } });
const git = (args: string[], cwd = REPO_ROOT) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28 });

/** Every file under dir, relative, excluding .git (the extracted tree's own repository). */
export function walk(dir: string, rel = ""): string[] {
  const out: string[] = [];
  for (const e of readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const p = rel ? `${rel}/${e.name}` : e.name;
    if (e.name === ".git") continue;
    if (e.isDirectory()) out.push(...walk(dir, p));
    else out.push(p);
  }
  return out.sort();
}
const isBinary = (abs: string) => readFileSync(abs).subarray(0, 8000).includes(0);
const readJson = (abs: string) => JSON.parse(readFileSync(abs, "utf8"));

/** The deny list's verdict: required where the run must have it (every non-fork CI run and a maintainer's run), a
 * one-line note where it cannot (a fork's pull request, which gets no secrets). */
export function denyListCheck(entries: number, required: boolean): { problems: string[]; notes: string[] } {
  if (entries) return { problems: [], notes: [] };
  return required
    ? { problems: ["no deny list found (NAME_CHECK_DENY_LIST_FILE or name-check.local.txt): its names were not checked"], notes: [] }
    : { problems: [], notes: ["no deny list here (a fork's pull request): its names were not checked"] };
}

/** The checks over a folder of tracked files. */
export function treeChecks(dir: string, opts: { requireDenyList: boolean }) {
  const files = walk(dir);
  const text = (p: string) => readFileSync(path.join(dir, p), "utf8");

  check("names and ids: the deny list, project, view and report ids, report links, six- and seven-digit ids, emails", () => {
    const real = realNames();
    const problems: string[] = [];
    let lines = 0;
    for (const p of files) {
      const abs = path.join(dir, p);
      if (isBinary(abs)) continue;
      text(p).split("\n").forEach((line, i) => {
        lines++;
        for (const prob of [...scanLine(line, real), ...scanIds(p, line)]) problems.push(`${p}:${i + 1}: ${prob}`);
        for (const m of line.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)) {
          if (ROLE_ALIAS.test(m[0]) || SYNTHETIC_EMAIL.test(m[0])) continue;
          problems.push(`${p}:${i + 1}: an email that is neither a role alias at attributionapp.com nor a reserved example domain`);
        }
      });
    }
    const deny = denyListCheck(denyListEntries().length, opts.requireDenyList);
    const notes = [`${files.length} files, ${lines} lines read, against ${real.names.length} deny-list string(s) and ${real.ids.length} id(s)`, ...deny.notes];
    return { problems: [...problems, ...deny.problems], notes };
  });

  check("LICENSE at the repository root and the plugin root", () =>
    ["LICENSE", `${PLUGIN}/LICENSE`].filter((p) => !existsSync(path.join(dir, p)) || !text(p).startsWith("MIT License")).map((p) => `${p} is missing or not the MIT License`));

  check("SECURITY.md names a monitored role alias", () => {
    if (!existsSync(path.join(dir, "SECURITY.md"))) return ["SECURITY.md is missing"];
    const emails = [...text("SECURITY.md").matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)].map((m) => m[0]);
    if (!emails.some((e) => ROLE_ALIAS.test(e))) return ["SECURITY.md has no role alias at attributionapp.com"];
    return /OWNER|TODO|TBD/.test(text("SECURITY.md")) ? ["SECURITY.md carries a placeholder"] : [];
  });

  check("package.json: repository, bugs and homepage are the public repository", () => {
    const pkg = readJson(path.join(dir, "package.json"));
    const problems: string[] = [];
    if (pkg.repository?.url !== PUBLIC_REPO) problems.push(`repository.url is ${pkg.repository?.url}`);
    if (pkg.bugs?.url !== `${PUBLIC_REPO}/issues`) problems.push(`bugs.url is ${pkg.bugs?.url}`);
    if (!String(pkg.homepage ?? "").startsWith(PUBLIC_REPO)) problems.push(`homepage is ${pkg.homepage}`);
    return problems;
  });

  check("the manifests: author is the vendor, homepage and repository the public repository", () => {
    const problems: string[] = [];
    const pl = readJson(path.join(dir, PLUGIN, ".claude-plugin/plugin.json"));
    const mk = readJson(path.join(dir, ".claude-plugin/marketplace.json"));
    for (const [where, m] of [["plugin.json", pl], ["the marketplace entry", mk.plugins?.[0] ?? {}]] as const) {
      if (m.author?.name !== "Attribution, Inc." || !ROLE_ALIAS.test(m.author?.email ?? "")) problems.push(`${where}: author is not the vendor with a role alias`);
      if (m.homepage !== PUBLIC_REPO) problems.push(`${where}: homepage is ${m.homepage}`);
      if (m.repository !== PUBLIC_REPO) problems.push(`${where}: repository is ${m.repository}`);
    }
    if (mk.owner?.name !== "Attribution, Inc." || !ROLE_ALIAS.test(mk.owner?.email ?? "")) problems.push("the marketplace owner is not the vendor with a role alias");
    return problems;
  });

  check("the version agrees: package.json, orientation's VERSION and plugin.json (the marketplace entry carries none by design)", () => {
    const v = readJson(path.join(dir, "package.json")).version;
    const problems: string[] = [];
    if (readJson(path.join(dir, PLUGIN, ".claude-plugin/plugin.json")).version !== v) problems.push("plugin.json's version differs from package.json");
    const vf = text(`${PLUGIN}/skills/orientation/VERSION`).match(/^version:\s*(\S+)/m)?.[1];
    if (vf !== v) problems.push(`orientation's VERSION reads ${vf}, package.json ${v}`);
    if (readJson(path.join(dir, ".claude-plugin/marketplace.json")).plugins?.[0]?.version !== undefined) problems.push("the marketplace entry carries a version");
    return { problems, notes: [`version ${v}`] };
  });

  check(`CHANGELOG: Unreleased at the top, ${CHANGELOG_VERSIONS.join(", ")} entries and Before 1.0.0, in customer words`, () =>
    changelogProblems(text("CHANGELOG.md")));

  check("forbidden paths: no design folder, no *.local.md, no field notes, no runs or exports, no images or archives", () =>
    files.filter(forbidden).map((p) => `${p} must not be tracked`));

  check(".gitignore covers the forbidden paths", () => {
    const problems: string[] = [];
    for (const probe of IGNORE_PROBES) {
      const r = run("git", ["check-ignore", "-q", "--no-index", probe], dir);
      if (r.status !== 0) problems.push(`${probe} is not ignored`);
    }
    return problems;
  });

  check(`the plugin's file count, against the guard of ${PLUGIN_FILE_GUARD}`, () => {
    const n = walk(path.join(dir, PLUGIN)).length;
    return { problems: n > PLUGIN_FILE_GUARD ? [`${n} files`] : [], notes: [`${n} files in ${PLUGIN}`] };
  });

  check("every file under 256 KiB; no binaries but the icon", () => {
    const problems: string[] = [];
    let biggest = ["", 0] as [string, number];
    for (const p of files) {
      const abs = path.join(dir, p);
      const size = statSync(abs).size;
      if (size > biggest[1]) biggest = [p, size];
      if (size > MAX_BYTES) problems.push(`${p} is ${Math.round(size / 1024)} KiB`);
      if (p !== ICON && isBinary(abs)) problems.push(`${p} is binary`);
    }
    return { problems, notes: [`largest: ${biggest[0]}, ${Math.round(biggest[1] / 1024)} KiB`] };
  });

  check("claude plugin validate --strict on both manifests", () => {
    const problems: string[] = [];
    const notes: string[] = [];
    for (const target of [".", PLUGIN]) {
      // The same verdict as npm run validate-plugin, its one tolerated warning included (scripts/validate-plugin.ts).
      const v = validateTarget(target, dir);
      const out = v.out.trim().split("\n").filter(Boolean);
      notes.push(`${target}: ${v.tolerated ? "passed, privacyPolicyUrl and icon tolerated" : (out[out.length - 1] ?? "(no output)")}`);
      if (!v.ok) problems.push(`${target}: ${v.error ? v.error.message : "failed"}`);
    }
    return { problems, notes };
  });
}

/** The tracked files of a checkout at HEAD, written byte for byte from their blobs into a fresh folder (not through
 * `git archive`, which honours export-ignore and export-subst); the folder is a git repository, so `git check-ignore`
 * reads its .gitignore. The caller removes it. */
export function trackedTree(repo: string): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "public-gate-"));
  // A submodule or a path that is not UTF-8 cannot be written as a file here: uncheckableEntries() reports it.
  const entries = treeEntries(repo).filter((e) => e.type === "blob" && e.rel !== null) as { type: string; sha: string; rel: string }[];
  const batch = spawnSync("git", ["cat-file", "--batch"], { cwd: repo, input: entries.map((e) => e.sha).join("\n") + "\n", maxBuffer: 1 << 30 });
  if (batch.status !== 0) throw new Error(`git cat-file failed: ${batch.stderr}`);
  const out = batch.stdout;
  let at = 0;
  for (const e of entries) {
    const nl = out.indexOf(0x0a, at);
    const size = Number(out.subarray(at, nl).toString("utf8").split(" ")[2]);
    const abs = path.join(dir, e.rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, out.subarray(nl + 1, nl + 1 + size));
    at = nl + 1 + size + 1;
  }
  const init = run("git", ["init", "-q"], dir);
  if (init.status !== 0) throw new Error(`git init in the extracted tree: ${init.stderr}`);
  return dir;
}

/** HEAD's tracked entries the tree checks cannot read (a submodule's gitlink, a path that is not UTF-8), refused by the
 * gate. */
export function uncheckableEntries(repo: string): string[] {
  const entries = treeEntries(repo);
  const seen = new Map<string, number>();
  for (const e of entries) if (e.rel !== null) seen.set(e.rel, (seen.get(e.rel) ?? 0) + 1);
  return [
    ...entries.filter((e) => e.type !== "blob" || e.rel === null)
      .map((e) => (e.rel === null ? `${e.raw} (a path that is not UTF-8)` : `${e.rel} (a submodule?)`)),
    ...[...seen].filter(([, k]) => k > 1).map(([rel]) => `${JSON.stringify(rel)} (two tracked paths read as one name)`),
  ];
}

/** HEAD's entries from `git ls-tree -z`, each path decoded strictly: one that is not UTF-8 has rel null, so two raw
 * paths can never collapse into one file name. */
function treeEntries(repo: string): { type: string; sha: string; rel: string | null; raw: string }[] {
  const out = execFileSync("git", ["ls-tree", "-r", "-z", "--full-tree", "HEAD"], { cwd: repo, maxBuffer: 1 << 28 });
  const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }); // a leading BOM is part of the name
  const entries: { type: string; sha: string; rel: string | null; raw: string }[] = [];
  for (let at = 0; at < out.length;) {
    const end = out.indexOf(0, at);
    const e = out.subarray(at, end < 0 ? out.length : end);
    at = end < 0 ? out.length : end + 1;
    if (!e.length) continue;
    const tab = e.indexOf(0x09);
    const [, type, sha] = e.subarray(0, tab).toString("utf8").split(" ");
    const pathBytes = e.subarray(tab + 1);
    let rel: string | null = null;
    try { rel = utf8.decode(pathBytes); } catch { /* reported by uncheckableEntries() */ }
    entries.push({ type, sha, rel, raw: JSON.stringify(pathBytes.toString("latin1")) });
  }
  return entries;
}

function main(argv: string[]) {
  const t = argv.indexOf("--tree");
  const repo = t >= 0 ? path.resolve(argv[t + 1] ?? ".") : REPO_ROOT;
  const head = git(["rev-parse", "--short", "HEAD"], repo).trim();
  const dirty = git(["status", "--porcelain"], repo).trim();
  console.log(`release gate: ${repo} at ${head}${dirty ? " (the working tree has uncommitted changes; only HEAD is checked)" : ""}\n`);
  const dir = trackedTree(repo);
  try {
    check("gitleaks over the tracked tree", () => {
      const r = run("gitleaks", ["dir", "--no-banner", "--redact", "--exit-code", "1", dir], repo);
      const out = `${r.stdout}${r.stderr}`.trim().split("\n").filter((l) => /leaks|scanned/i.test(l));
      return { problems: r.error ? [r.error.message] : r.status === 0 ? [] : ["leaks found (run gitleaks dir --redact on an archive of HEAD for the findings)"], notes: out.map((l) => l.replace(/\x1b\[[0-9;]*m/g, "").replace(/^\S+\s+\S+\s+/, "")) };
    });
    check("every tracked entry is a file with a UTF-8 path: no submodules", () => uncheckableEntries(repo).map((p) => `${p} cannot be checked`));
    // A maintainer's run and every non-fork CI run need the deny list; CI sets the variable to "false" for a fork.
    treeChecks(dir, { requireDenyList: process.env.NAME_CHECK_REQUIRE_DENY_LIST !== "false" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${failed.length ? "FAIL" : "PASS"}: ${checks.length - failed.length} of ${checks.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
