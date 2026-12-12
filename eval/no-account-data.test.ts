import { describe, expect, test } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DENY_LIST_ENV, SYNTHETIC_FILTER_IDS, SYNTHETIC_IDS, SYNTHETIC_VIEW_IDS, denyListEntries, insideRepo, realNames, scanIds, scanLine } from "../scripts/name-check.js";

// The safety checks: the name check, the pre-commit hook, the release gate, the deny list's source, and the config
// templates' placeholders. Every test input is an artificial token. Ids that would trip the check this file tests are
// assembled at run time, so the whole-tree check never flags this file.

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(path.join(REPO_ROOT, rel), "utf8");
const none = { names: [] as string[], ids: [] as string[] };
const join = (...parts: string[]) => parts.join("");

describe("Nothing pre-approves a command; local notes stay untracked", () => {
  test("the folder edition's settings pre-approve no command: anyone who opens the folder would run the repository's code unasked", () => {
    const allow: string[] = JSON.parse(read(".claude/settings.json")).permissions.allow;
    expect(allow.filter((a) => a.startsWith("Bash("))).toEqual([]);
  });
  test(".gitignore covers the whole design folder and the root *.local.md notes", () => {
    const g = read(".gitignore");
    expect(/^\/docs\/design\/$/m.test(g)).toBe(true);
    expect(/^\/\*\.local\.md$/m.test(g)).toBe(true);
  });
});

describe("The name check matches whole entries only", () => {
  // Artificial entries: a short token, a long token, a number, a token of two words.
  const real = { names: ["dtq", "deny-test-token-1", "98765", "deny-test-token-2 extra"], ids: [] as string[] };
  test("a short entry is never matched inside a longer word, a figure never inside a longer figure", () => {
    expect(scanLine("we saw dtqland; xdtqz; 198765000; deny-test-token-10", real)).toEqual([]);
  });
  test("an entry followed by a plural or possessive ending is matched; any other ending is not", () => {
    const token = { names: ["deny-test-token"], ids: [] as string[] };
    for (const l of ["two deny-test-tokens", "the deny-test-token's", "the deny-test-tokens' list", "deny-test-tokenes", "the deny-test-token’s"]) {
      const p = scanLine(l, token);
      expect(p, l).toHaveLength(1);
      expect(p[0].includes("deny-test-token")).toBe(false);
    }
    for (const l of ["deny-test-tokenland", "deny-test-tokensmith", "xdeny-test-tokens"]) expect(scanLine(l, token), l).toEqual([]);
  });
  test("each entry is matched whole, in any case, and the finding never repeats it", () => {
    const p = scanLine("DTQ and Deny-Test-Token-1 saw 98765 in deny-test-token-2 extra.", real);
    expect(p).toHaveLength(4);
    for (const x of p) expect(/dtq|deny-test|98765/i.test(x), x).toBe(false);
  });
});

describe("The name check refuses written ids and real links", () => {
  // Built at run time, so this file does not trip the check it tests.
  const fourDigit = join("98", "76");
  const otherFour = join("87", "65");
  const sevenDigit = join("98", "76", "543");
  const sixDigit = join("87", "65", "43");

  test("an id in the MCP's \"(ID: n)\" forms is refused", () => {
    expect(scanLine("  - deny-test-token-1 (ID: 101, Type: deny-test-type)", none)).toEqual([]);
    expect(scanLine(`- deny-test-token-1 (ID: ${fourDigit})`, none)).toHaveLength(1);
    expect(scanLine(`  - deny-test-token-2 (ID: ${fourDigit}, Type: deny-test-type)`, none)).toHaveLength(1);
  });
  test("it refuses a real report link, a written project id and a listed name", () => {
    const realLink = "https://dashboard." + "attributionapp.com/deny-test-path";
    const real = { names: ["deny-test-token-1"], ids: [fourDigit] };
    expect(scanLine("[Open](https://dashboard.attributionapp.com/deny-test-example)", real)).toEqual([]);
    expect(scanLine("https://dashboard.attributionapp.com/...", real)).toEqual([]);
    expect(scanLine("https://dashboard.attributionapp.com/onboarding?deny-test-token-2", real)).toEqual([]);
    expect(scanLine(`Connected to deny-test-token-1 (project ${fourDigit})`, real)).toHaveLength(3);
    expect(scanLine(`(project ${otherFour})`, real)).toHaveLength(1);
    expect(scanLine(realLink, real)).toHaveLength(1);
  });
  test("the name check flags a six- or seven-digit id outside fixtures, and passes figures, colours and commits", () => {
    expect(scanIds("plugin/attribution-brain/skills/x/SKILL.md", `scope: deny-test-token-1 ${sevenDigit}, from the filter tree`)).toHaveLength(1);
    expect(scanIds("docs/x.md", `its id, **${sixDigit}**, is`)).toHaveLength(1);
    expect(scanIds("deny-test/fixtures/x.json", `"id": ${sevenDigit}`)).toEqual([]);
    for (const ok of ["deny-test-figure 9,876,543 and 987654.3", "color:#987654", "commit 9876543 on main",
      "zip 2 (`9876543`)", "{ encoding: \"utf8\", timeout: 120000 }", "}, 300000);"]) expect(scanIds("docs/x.md", ok), ok).toEqual([]);
  });
  test("no id is allowed in the text: the old example ids are refused", () => {
    // Assembled at run time, so this file carries none of them.
    const project = [join("12", "34"), join("56", "78"), join("99", "99")];
    const view = [join("56", "00")];
    const filter = [join("123", "4567"), join("765", "4321")];
    expect([...SYNTHETIC_IDS, ...SYNTHETIC_VIEW_IDS, ...SYNTHETIC_FILTER_IDS]).toEqual([]);
    for (const id of project) {
      expect(scanLine(`Connected to **deny-test-token-1 (project ${id})**.`, none), id).toHaveLength(1);
      expect(scanLine(`## Project: deny-test-token-1 (ID: ${id})`, none), id).toHaveLength(1);
    }
    for (const id of view) expect(scanLine(`- deny-test-token-1 **(current)** (ID: ${id})`, none), id).toHaveLength(1);
    for (const id of filter) {
      expect(scanLine(`- deny-test-token-1 (ID: ${id}, Type: deny-test-type)`, none), id).toHaveLength(1);
      expect(scanIds("docs/x.md", `scope refused: filter_group_ids ${id}`), id).toHaveLength(1);
    }
    // The placeholder form passes.
    expect(scanLine("Connected to **<account> (project <id>)**.", none)).toEqual([]);
  });
});

describe("The guardrails: the release gate in CI, the name check's own files, the deny list's source", () => {
  test("the two guard scripts are scanned like any other file", () => {
    expect(read("scripts/name-check.ts").includes('where.startsWith("scripts/name-check.ts:")')).toBe(false);
    expect(read("scripts/public-gate.ts").includes('p === "scripts/name-check.ts"')).toBe(false);
  });
  test("CI runs the release gate on every pull request, the deny list from a secret written outside the checkout", () => {
    const ci = read(".github/workflows/ci.yml");
    expect(ci.includes("pull_request:")).toBe(true);
    expect(ci.includes("NAME_CHECK_DENY_LIST: ${{ secrets.NAME_CHECK_DENY_LIST }}")).toBe(true);
    expect(ci.includes('> "$RUNNER_TEMP/name-check-deny-list.txt"')).toBe(true);
    expect(ci.includes(`export ${DENY_LIST_ENV}=`)).toBe(true);
    expect(ci.includes("NAME_CHECK_REQUIRE_DENY_LIST:")).toBe(true);
    expect(ci.includes("npm run public-gate")).toBe(true);
    expect(/sha256sum -c -/.test(ci)).toBe(true);
  });
  test("the gate is the whole-tree name check, blocking: one step, the deny list required wherever the secret can exist", () => {
    const ci = read(".github/workflows/ci.yml");
    expect(ci.includes("The whole-tree name check")).toBe(false);
    const step = ci.slice(ci.indexOf("- name: The release gate"));
    expect(step.includes("continue-on-error")).toBe(false);
    expect(step.includes("NAME_CHECK_REQUIRE_DENY_LIST: ${{ !github.event.pull_request.head.repo.fork }}")).toBe(true);
    expect(ci.includes("attribution/brain-library")).toBe(false);
  });
  test("the deny list comes from the secret's file or the local file, never from the tree", () => {
    expect(existsSync(path.join(REPO_ROOT, "ops", "name-check-deny-list.txt"))).toBe(false);
    const file = path.join(mkdtempSync(path.join(tmpdir(), "deny-")), "list.txt");
    writeFileSync(file, "# artificial\ndeny-test-token-1\n");
    expect(path.relative(REPO_ROOT, file).startsWith("..")).toBe(true);
    const before = process.env[DENY_LIST_ENV];
    process.env[DENY_LIST_ENV] = file;
    try {
      expect(denyListEntries()).toContain("deny-test-token-1");
      expect(realNames().names).toContain("deny-test-token-1");
      process.env[DENY_LIST_ENV] = path.join(REPO_ROOT, "README.md");
      expect(() => denyListEntries()).toThrow(/outside the repository/);
    } finally {
      if (before === undefined) delete process.env[DENY_LIST_ENV];
      else process.env[DENY_LIST_ENV] = before;
    }
  });
  test("the boundary compares whole path segments", () => {
    const root = realpathSync(REPO_ROOT);
    expect(insideRepo(path.join(root, "..deny", "list.txt"))).toBe(true);
    expect(insideRepo(path.join(root, "README.md"))).toBe(true);
    expect(insideRepo(path.join(path.dirname(root), "elsewhere", "list.txt"))).toBe(false);
    expect(insideRepo(realpathSync(tmpdir()))).toBe(false);
  });
  test("without a deny list the gate notes it in one line and passes, unless the run requires one", async () => {
    const { denyListCheck } = await import("../scripts/public-gate.js");
    expect(denyListCheck(0, false)).toEqual({ problems: [], notes: [expect.any(String)] });
    expect(denyListCheck(0, true).problems).toHaveLength(1);
    expect(denyListCheck(3, true)).toEqual({ problems: [], notes: [] });
  });
});

describe("The pre-commit hook runs the name check over the staged files", () => {
  // A scratch repository with the real hook, script and package.json; node_modules is linked from this one.
  const scratch = () => {
    const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "hook-")));
    mkdirSync(path.join(dir, "scripts"));
    mkdirSync(path.join(dir, ".githooks"));
    copyFileSync(path.join(REPO_ROOT, "scripts", "name-check.ts"), path.join(dir, "scripts", "name-check.ts"));
    copyFileSync(path.join(REPO_ROOT, ".githooks", "pre-commit"), path.join(dir, ".githooks", "pre-commit"));
    copyFileSync(path.join(REPO_ROOT, "package.json"), path.join(dir, "package.json"));
    symlinkSync(path.join(REPO_ROOT, "node_modules"), path.join(dir, "node_modules"));
    return dir;
  };
  const env = { ...process.env, [DENY_LIST_ENV]: "" };
  const git = (dir: string, ...args: string[]) =>
    spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8", env });

  test("npm ci installs the hook in its own checkout, and never in an enclosing one", () => {
    const dir = scratch();
    git(dir, "init", "-q");
    spawnSync("npm", ["run", "--silent", "prepare"], { cwd: dir, env });
    expect(git(dir, "config", "core.hooksPath").stdout.trim()).toBe(".githooks");
    const outer = realpathSync(mkdtempSync(path.join(tmpdir(), "outer-")));
    git(outer, "init", "-q");
    const inner = path.join(outer, "brain");
    mkdirSync(inner);
    copyFileSync(path.join(REPO_ROOT, "package.json"), path.join(inner, "package.json"));
    spawnSync("npm", ["run", "--silent", "prepare"], { cwd: inner, env });
    expect(git(outer, "config", "core.hooksPath").status).not.toBe(0);
  }, 30_000);

  test("a commit carrying a deny-list string or a real-looking id is refused; a clean one lands", () => {
    const dir = scratch();
    git(dir, "init", "-q");
    writeFileSync(path.join(dir, "name-check.local.txt"), "# artificial\ndeny-test-token-1\n");
    writeFileSync(path.join(dir, ".gitignore"), "node_modules\nname-check.local.txt\n");
    // A line starting "++" and a file the diff would call binary are read as text all the same.
    writeFileSync(path.join(dir, ".gitattributes"), "notes.md -diff\n");
    writeFileSync(path.join(dir, "notes.md"), "seen in deny-test-token-1\n++ (ID: " + join("98", "76") + ")\n");
    // "0:clean.md" must be read as that file, not as stage 0 of clean.md.
    writeFileSync(path.join(dir, "clean.md"), "deny-test-clean\n");
    writeFileSync(path.join(dir, "0:clean.md"), "deny-test-token-1\n");
    git(dir, "add", "-A");
    const refused = git(dir, "-c", "core.hooksPath=.githooks", "commit", "-q", "-m", "x");
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toMatch(/notes\.md:1: carries a real string from the local deny list/); // git sends a hook's output to stderr
    expect(refused.stderr).toMatch(/notes\.md:2: an "\(ID: n\)" id/);
    expect(refused.stderr).toMatch(/0:clean\.md:1: carries a real string/);
    expect(refused.stderr.includes("deny-test-token-1")).toBe(false);
    writeFileSync(path.join(dir, "notes.md"), "seen in deny-test-clean\n");
    writeFileSync(path.join(dir, "0:clean.md"), "deny-test-clean\n");
    git(dir, "add", "-A");
    expect(git(dir, "-c", "core.hooksPath=.githooks", "commit", "-q", "-m", "x").status).toBe(0);
  }, 30_000);

  test("the hook is tracked and not a forbidden path", async () => {
    const { forbidden } = await import("../scripts/public-gate.js");
    expect(forbidden(".githooks/pre-commit")).toBe(false);
    expect(execFileSync("git", ["ls-files", ".githooks/pre-commit"], { cwd: REPO_ROOT, encoding: "utf8" }).trim()).toBe(".githooks/pre-commit");
  });
});

describe("The public gate", () => {
  test("every tracked file ships but local notes, field notes, live output, a design folder and images", async () => {
    const { forbidden } = await import("../scripts/public-gate.js");
    for (const p of ["plugin/attribution-brain/README.md", ".claude-plugin/marketplace.json", "plugin/attribution-brain/skills/briefing/SKILL.md",
      "plugin/attribution-brain/brains/dtc-ecommerce/brain-config.md", "scripts/public-gate.ts", "eval/no-account-data.test.ts", "eval/helpers/skill-parser.ts",
      "docs/quickstart/plugin.md", "docs/dev/DEVELOPING.md", "docs/architecture/testing.md",
      "docs/acceptance/stranger-install-test.md", ".claude/settings.json", ".github/workflows/ci.yml", "README.md", "CHANGELOG.md",
      "LICENSE", "SECURITY.md", "CLAUDE.md", ".github/ISSUE_TEMPLATE/feedback.yml"]) expect(forbidden(p), p).toBe(false);
    for (const p of ["SPEC.md", "codex/AGENTS.md", "notes.local.md", "eval/notes.local.md", "name-check.local.txt", "docs/design/page.md",
      "runs/session.md", "exports/deny-test-token-1.csv", "docs/dev/screenshots/deny-test-token-1.png", "brains/dtc-ecommerce/REAL-RUN-NOTES.md",
      "ops/notes.md", "ops/OPERATOR.md", "ops/runbooks/dtc-smoke.md", "scripts/operator-drive.ts", "dist/plugin.zip", "ops/runbooks/notes.local.txt", "ops/runbooks/REAL-RUN-NOTES.md", "ops/runbooks/x.png",
      "plugin/attribution-brain/notes.local.md", "node_modules/notes.local.md"]) expect(forbidden(p), p).toBe(true);
  });
  test("the gate reads every tracked blob as committed: export-ignore hides nothing, node_modules is read", async () => {
    const { trackedTree, walk } = await import("../scripts/public-gate.js");
    const repo = mkdtempSync(path.join(tmpdir(), "gate-src-"));
    const g = (...a: string[]) => spawnSync("git", a, { cwd: repo, encoding: "utf8" });
    g("init", "-q");
    writeFileSync(path.join(repo, ".gitattributes"), "hidden.md export-ignore\nsubst.md export-subst\n");
    writeFileSync(path.join(repo, "hidden.md"), "kept\n");
    writeFileSync(path.join(repo, "subst.md"), "$Format:%H$\n");
    mkdirSync(path.join(repo, "node_modules"));
    writeFileSync(path.join(repo, "node_modules", "notes.local.md"), "x\n");
    g("add", "-A", "-f");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "t");
    const dir = trackedTree(repo);
    expect(walk(dir)).toEqual([".gitattributes", "hidden.md", "node_modules/notes.local.md", "subst.md"]);
    expect(readFileSync(path.join(dir, "subst.md"), "utf8")).toBe("$Format:%H$\n");
  });
  test("the gate refuses a tracked entry it cannot read: a submodule or a path that is not UTF-8 hides nothing", async () => {
    const { uncheckableEntries } = await import("../scripts/public-gate.js");
    const repo = mkdtempSync(path.join(tmpdir(), "gate-sub-"));
    const g = (...a: string[]) => spawnSync("git", a, { cwd: repo, encoding: "utf8" });
    g("init", "-q");
    writeFileSync(path.join(repo, "a.md"), "a\n");
    g("add", "a.md");
    const gitlink = (0o160000).toString(8); // a submodule's mode, written so the name check does not read it as an id
    g("update-index", "--add", "--cacheinfo", `${gitlink},${"1".repeat(40)},runs/private-output`);
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "t");
    expect(uncheckableEntries(repo)).toEqual(["runs/private-output (a submodule?)"]);
    // Two paths that differ only in bytes that are not UTF-8 are both refused, never merged into one file.
    for (const b of ["fe", "ff"]) {
      const sha = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: b, encoding: "utf8" }).stdout.trim();
      const raw = Buffer.concat([Buffer.from(`${(0o100644).toString(8)} blob ${sha}\tn`), Buffer.from(b, "hex")]); // "n" and one raw byte
      spawnSync("git", ["update-index", "-z", "--index-info"], { cwd: repo, input: Buffer.concat([raw, Buffer.from([0])]) });
    }
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "raw");
    expect(uncheckableEntries(repo).filter((e) => e.endsWith("(a path that is not UTF-8)"))).toHaveLength(2);
    // A leading byte-order mark is part of the name: "report.md" and "﻿report.md" are two files, both read.
    writeFileSync(path.join(repo, "report.md"), "one\n");
    writeFileSync(path.join(repo, "﻿report.md"), "two\n");
    g("add", "report.md", "﻿report.md");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "bom");
    const { trackedTree, walk } = await import("../scripts/public-gate.js");
    expect(walk(trackedTree(repo)).filter((f) => f.endsWith("report.md"))).toHaveLength(2);
    expect(uncheckableEntries(repo).some((e) => e.includes("report.md"))).toBe(false);
  });
  test("the gate's CHANGELOG check takes an Unreleased section only at the top, in customer words", async () => {
    const { changelogProblems } = await import("../scripts/public-gate.js");
    const c = read("CHANGELOG.md");
    expect(c.startsWith("# Changelog\n\n## Unreleased\n") && c.indexOf("## Unreleased") < c.indexOf("## 1.3.0 (")).toBe(true);
    expect(changelogProblems(c)).toEqual([]);
    expect(changelogProblems(c.replace("## Unreleased\n", "## Unreleased\n\n- **Fixed** as SPEC asks.\n"))).toEqual(["Unreleased, line 3: not customer words (SPEC)"]);
    expect(changelogProblems(c.replace("## Unreleased\n\n", "").replace("## 1.2.1 (", "## Unreleased\n\n## 1.2.1 ("))).toEqual(['"## Unreleased" is not the first section']);
    expect(changelogProblems(c.replace("## Unreleased\n\n", ""))).toEqual([]);
    expect(changelogProblems(c.replace("## 1.2.1 (", "## Unreleased\n\n- **Fixed** as SPEC asks.\n\n## 1.2.1 ("))).toEqual(
      ['"## Unreleased" is not the first section', "Unreleased, line 3: not customer words (SPEC)"]);
  });
});

describe("The real documents carry no account data", () => {
  test("config template binding fields are placeholders, not real values", () => {
    const config = read("plugin/attribution-brain/brains/b2b-enterprise-slg/brain-config.md");
    for (const field of ["project_id", "default_view_id", "look_forward_view_id", "primary_conversion_event", "opportunity_event", "primary_attribution_model"])
      expect(new RegExp(`${field}:\\s*\`<[^\`]+>\``).test(config), `${field} must ship as an angle-bracket placeholder in the template`).toBe(true);
  });
  test("no account names, view ids or customer figures in a real doc (look-forward attribution and its topics)", () => {
    const dir = "plugin/attribution-brain/look-forward-attribution";
    const files = ["plugin/attribution-brain/look-forward-attribution.md", ...readdirSync(path.join(REPO_ROOT, dir)).filter((f) => f.endsWith(".md")).map((f) => `${dir}/${f}`)];
    for (const f of files) expect(/view[_ ]id[:= ]+\d|\b\d{5,}\b/i.test(read(f)), `${f}: no view ids / long numeric ids`).toBe(false);
  });
});
