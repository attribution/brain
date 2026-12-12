// Repository rules: what .gitignore keeps out, what is tracked, the project settings file, the scripts' write roots,
// the close-out's wiring, CODEOWNERS, and CLAUDE.md with its AGENTS.md twin. Structure checks over the real tree.
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(path.join(REPO_ROOT, rel), "utf8");
const git = (...args: string[]) => execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" });

describe(".gitignore and what is tracked", () => {
  test("ledger files, runs/ and exports/ are gitignored (git check-ignore)", () => {
    for (const p of ["brains/dtc-ecommerce/plan.local.md", "brains/b2b-enterprise-slg/plan.local.md",
      "brains/b2b-enterprise-slg/plan-archive.local.md", "runs/attestations.local.md",
      "runs/x/scorecard.md", "exports/recaps/recap.md"]) {
      expect(git("check-ignore", p).trim(), `${p} must be gitignored`).toBe(p);
    }
  });

  test(".gitignore makes exports/ uncommittable", () => {
    expect(/^exports\/$/m.test(read(".gitignore"))).toBe(true);
  });

  test("local notes are ignored: every *.local.md and field notes", () => {
    const gi = read(".gitignore");
    expect(gi.includes("\n*.local.md\n") && gi.includes("**/REAL-RUN-NOTES.md")).toBe(true);
  });

  test("the maintainer marker is gitignored and never tracked, so a clone or a customer folder never has it", () => {
    expect(/^\/maintainer\.local\.md$/m.test(read(".gitignore"))).toBe(true);
    expect(git("ls-files", "maintainer.local.md").trim()).toBe("");
  });

  test("no tracked file is ignored, so a plain copy of the tree is the whole tree", () => {
    expect(git("ls-files", "-ci", "--exclude-standard").trim()).toBe("");
  });
});

describe("The project settings file", () => {
  test(".claude/settings.json: automatic memory off, exactly the approved read-only Attribution tools, no command", () => {
    const st = JSON.parse(read(".claude/settings.json")) as { autoMemoryEnabled?: unknown; permissions?: { allow?: string[] } };
    expect(st.autoMemoryEnabled).toBe(false);
    const all = st.permissions?.allow ?? [];
    expect(all.filter((a) => a.startsWith("Bash("))).toEqual([]);
    const allow = all.filter((a) => !a.startsWith("Bash(")).sort();
    expect(allow).toEqual([
      "get_cohort_report", "get_dashboard_comparison", "get_dashboard_report", "get_filter_tree",
      "get_filter_tree_markdown", "get_first_time_purchasers_report", "get_paths_report",
      "get_project_context", "list_event_names", "list_project_views", "whoami",
    ].map((t) => `mcp__attribution__${t}`).sort());
    expect(allow.some((a) => /logout|log_report_issue|\*/.test(a))).toBe(false);
    const surface = (JSON.parse(read("scripts/mcp-tool-surface.json")) as { tools: string[] }).tools;
    for (const a of allow) expect(surface.includes(a.replace("mcp__attribution__", "")), `${a} not in the tool surface`).toBe(true);
  });
});

// The scripts that stay. Each writes only inside its own roots, named below; none uses a home or root-anchored path.
const SCRIPTS = ["build-capability-map", "build-quickstart", "lint-skills", "name-check", "plugin-paths", "public-gate",
  "validate-framework", "validate-plugin", "zip-plugin", "guards/clause-diff"];

const WRITE_CALL = /\b(writeFileSync|appendFileSync|mkdirSync|mkdtempSync|rmSync|rmdirSync|renameSync|copyFileSync|cpSync|unlinkSync|symlinkSync|createWriteStream)\(/g;

/** The first argument of every file-system write call in a script's source, as written. */
function writeTargets(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(WRITE_CALL)) {
    let i = m.index! + m[0].length;
    let depth = 0;
    let arg = "";
    for (; i < src.length; i++) {
      const c = src[i];
      if (depth === 0 && (c === "," || c === ")")) break;
      if ("([{".includes(c)) depth++;
      if (")]}".includes(c)) depth--;
      arg += c;
    }
    out.push(arg.trim());
  }
  return out;
}

/** Every write target each script may name; the definitions that pin those names to their roots are checked below. */
const ALLOWED_WRITES: Record<string, string[]> = {
  "build-capability-map": ["MAP_FILE", "p"],
  "build-quickstart": ["PLUGIN_COPY", "IN_PLUGIN_COPY", "DIST", 'path.join(DIST, "quickstart-plugin-pdf.html")'],
  "public-gate": ['path.join(os.tmpdir(), "public-gate-")', "path.dirname(abs)", "abs", "dir"],
  "zip-plugin": ["ZIP_DIR", "zip", "`${zip}.sha256`"],
  "guards/clause-diff": ["path.join(REPO_ROOT, file)"],
};

describe("Scripts stay inside the repository", () => {
  for (const f of SCRIPTS) {
    test(`scripts/${f}.ts: no home-directory, root-anchored, shell, or search usage`, () => {
      const src = read(`scripts/${f}.ts`);
      expect(/homedir|process\.env\.HOME|["'`]~\/|["'`]\/(Users|home|tmp|private|var|Applications)\b/.test(src)).toBe(false);
      expect(/\b(mdfind|locate)\b|["'`]find["'`]|shell:\s*true/.test(src)).toBe(false);
    });
  }

  test("each script writes only inside its own roots", () => {
    for (const f of SCRIPTS) {
      const targets = [...new Set(writeTargets(read(`scripts/${f}.ts`)))];
      const allowed = ALLOWED_WRITES[f] ?? [];
      expect(targets.filter((t) => !allowed.includes(t)), `scripts/${f}.ts writes outside its roots`).toEqual([]);
    }
    const cm = read("scripts/build-capability-map.ts");
    expect(cm.includes('export const MAP_FILE = path.join(REPO_ROOT, docPath("capability-map"));')).toBe(true);
    expect(cm.includes('export const LIST_CARRIERS = ["docs/quickstart/plugin.md"];')).toBe(true);
    expect(cm.includes("const p = path.join(REPO_ROOT, rel);")).toBe(true);
    const bq = read("scripts/build-quickstart.ts");
    expect(bq.includes('export const PLUGIN_COPY = path.join(REPO_ROOT, "QUICKSTART.md");')).toBe(true);
    expect(bq.includes('export const IN_PLUGIN_COPY = path.join(REPO_ROOT, "plugin", "attribution-brain", "QUICKSTART.md");')).toBe(true);
    expect(bq.includes('const DIST = path.join(REPO_ROOT, "dist");')).toBe(true);
    const zp = read("scripts/zip-plugin.ts");
    expect(zp.includes('export const ZIP_DIR = path.join(REPO_ROOT, "dist", "plugin")')).toBe(true);
    expect(zp.includes("const zip = path.join(ZIP_DIR, name);")).toBe(true);
    const pg = read("scripts/public-gate.ts");
    expect(pg.includes('const dir = mkdtempSync(path.join(os.tmpdir(), "public-gate-"));')).toBe(true);
    expect(pg.includes("const abs = path.join(dir, e.rel);")).toBe(true);
  });
});

describe("npm run check", () => {
  test("npm run check is the lint, the type check, the tests and the name check", () => {
    const s = JSON.parse(read("package.json")).scripts as Record<string, string>;
    expect(s.check).toBe("npm run lint && npm run typecheck && npm test && npm run name-check");
    expect(s.lint).toBe("tsx scripts/lint-skills.ts");
    expect(s.typecheck).toBe("tsc --noEmit");
    expect(s.test).toBe("vitest run");
  });

  test("the name check is wired into the close-out; its local deny list is gitignored", () => {
    expect(JSON.parse(read("package.json")).scripts["name-check"]).toBe("tsx scripts/name-check.ts");
    expect(/^\/name-check\.local\.txt$/m.test(read(".gitignore"))).toBe(true);
  });
});

describe("Owners and the agent instructions", () => {
  test("CODEOWNERS covers every path, and no later rule leaves a path without an owner", () => {
    const rules = read(".github/CODEOWNERS").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    expect(rules[0]).toMatch(/^\* @\S+/);
    for (const r of rules) expect(r, r).toMatch(/\s@\S+/);
  });

  test("AGENTS.md is CLAUDE.md, word for word", () => {
    expect(read("AGENTS.md")).toBe(read("CLAUDE.md"));
  });

  test("CLAUDE.md stays under 200 lines", () => {
    expect(read("CLAUDE.md").split("\n").length).toBeLessThan(200);
  });
});
