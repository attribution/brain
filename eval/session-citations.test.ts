import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { PATTERNS } from "../scripts/guards/leakage.js";
import { REPO_ROOT, normalize } from "../scripts/guards/lib.js";

// Every tracked file is held to the plugin's rule on citations, with the plugin folder's own pattern
// (scripts/guards/leakage.ts, testSession): one list of spellings, two scopes. It needs no secret, so a fork's pull
// request runs it too. Fixtures below write a few letters as escapes (\u0069 is "i", \u0075 "u", \u0065 "e", \u0033 "3")
// so this file passes its own check.

const RULE = "A rule says why it exists, not when or where the problem happened: name the subject, never the test session that found it.";

const RELEASE = /^0\.\d\.\d{1,2}$/;
/** What the pattern matches that is not a citation, by file: each allows only the spelling named. */
export const ALLOW: { file: string; allows: (m: string) => boolean; why: string }[] = [
  { file: "CHANGELOG.md", allows: (m) => RELEASE.test(m), why: "the release history names the releases before 1.0.0" },
  { file: "package-lock.json", allows: (m) => RELEASE.test(m), why: "a dependency's version" },
];
/** Whole lines allowed as they stand, by file: the one .gitignore pattern that keeps a maintainer's untracked spec
 * note out of a commit by its exact name. Any other line in the file is checked. */
export const ALLOW_LINES: Record<string, string[]> = { ".gitignore": ["/r\u0075n9-briefing-spec.md"] };

type Tracked = { path: string; text: string };

/** Every citation of a test session in the files given, as "<path>: <the words around it>", or the file's own name. */
export function sessionCitations(files: Tracked[]): string[] {
  const re = PATTERNS.find((p) => p.key === "testSession")!.re;
  const out: string[] = [];
  for (const f of files) {
    // An underscore separates words in a file name, as a hyphen does ("\w" counts it as a letter).
    if (new RegExp(re.source, "i").test(f.path.replace(/_/g, "-"))) out.push(`${f.path}: its file name`);
    const kept = ALLOW_LINES[f.path] ?? [];
    const t = normalize(f.text.split("\n").map((l) => (kept.includes(l.trim()) ? "" : l)).join("\n"));
    for (const m of t.matchAll(new RegExp(re.source, re.flags))) {
      if (ALLOW.some((a) => a.file === f.path && a.allows(m[0]))) continue;
      out.push(`${f.path}: "${t.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20).trim()}"`);
    }
  }
  return out;
}

function tracked(): Tracked[] {
  return execFileSync("git", ["ls-files", "-z"], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 1 << 26 })
    .split("\0")
    .filter((p) => p && existsSync(path.join(REPO_ROOT, p)))
    .map((p) => ({ path: p, text: readFileSync(path.join(REPO_ROOT, p), "utf8") }));
}

describe("No tracked file cites a test session", () => {
  const files = tracked();
  test("the check reads the whole tree", () => {
    expect(files.length).toBeGreaterThan(300);
    for (const p of ["plugin/attribution-brain/always-on.md", "eval/shared.test.ts", "docs/acceptance/coldstart-chat.md", ".gitignore", "CHANGELOG.md"])
      expect(files.some((f) => f.path === p), p).toBe(true);
  });
  test("every tracked file: say why a rule exists, not when or where the problem happened", () => {
    expect(sessionCitations(files), RULE).toEqual([]);
  });
});

describe("The check fails on a citation put back", () => {
  const SKILL = "plugin/attribution-brain/skills/briefing/SKILL.md";
  const skill = readFileSync(path.join(REPO_ROOT, SKILL), "utf8");
  test("a cleaned citation put back into a skill fails and names the file", () => {
    const back = skill.replace("never reads the pipeline)", "never reads the pipeline; fl\u0069ght-1)");
    expect(back).not.toBe(skill);
    const hits = sessionCitations([{ path: SKILL, text: back }]);
    expect(hits.length).toBe(1);
    expect(hits[0].startsWith(`${SKILL}: "`) && hits[0].includes("fl\u0069ght-1")).toBe(true);
    expect(sessionCitations([{ path: SKILL, text: skill }])).toEqual([]);
  });
  test("other spellings, a split line and a file name fail too", () => {
    for (const t of ["the 0.\u0033.8 B2B beat 1", "the Oct 14 l\u0069ve check", "the first outs\u0069de\n> test", "a t\u0065ster's page", "R\u0075n 17.2"])
      expect(sessionCitations([{ path: "docs/x.md", text: t }]).length, t).toBe(1);
    for (const p of ["eval/r\u0075n15c.ts", "eval/helper_r\u0075n15c.test.ts"]) expect(sessionCitations([{ path: p, text: "" }]), p).toEqual([`${p}: its file name`]);
  });
  test("the allowed list", () => {
    expect(sessionCitations([{ path: "docs/x.md", text: "## In flight\nthe tool-entitlement preflight\nStart a free trial" }])).toEqual([]);
    expect(sessionCitations([{ path: "CHANGELOG.md", text: "- **A help line (0.\u0033.7):** the first reply" }])).toEqual([]);
    expect(sessionCitations([{ path: "CHANGELOG.md", text: "as the l\u0069ve check showed" }]).length).toBe(1);
    expect(sessionCitations([{ path: "package-lock.json", text: '"version": "0.\u0032.17"' }])).toEqual([]);
    expect(sessionCitations([{ path: ".gitignore", text: "/r\u0075n9-briefing-spec.md" }])).toEqual([]);
    expect(sessionCitations([{ path: ".gitignore", text: "/r\u0075n10-notes.md" }]).length).toBe(1);
    expect(sessionCitations([{ path: ".gitignore", text: "# Regression found in r\u0075n9" }]).length).toBe(1);
    expect(sessionCitations([{ path: ".gitignore", text: "/r\u0075n9-other-notes.md" }]).length).toBe(1);
    expect(sessionCitations([{ path: "plugin/evals/_history/dtc.jsonl", text: "(fl\u0069ght-1)" }]).length).toBe(1);
  });
});
