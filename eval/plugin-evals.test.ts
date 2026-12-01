// Step 6(e)'s triggering set: the cases triggering.json generates and the histories they resume.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { generateCases, skillGrader } from "../scripts/run-plugin-evals.js";
import { neutral, rebase } from "../scripts/eval-history.js";
import { rates } from "../scripts/eval-report.js";
import { PLUGIN_DIR, REPO_ROOT } from "../scripts/plugin-paths.js";

const EVALS = path.join(REPO_ROOT, "plugin", "evals");
const spec = JSON.parse(readFileSync(path.join(EVALS, "triggering.json"), "utf8"));
const skills = readdirSync(path.join(PLUGIN_DIR, "skills")).sort();
const cases = generateCases(spec);

describe("the triggering set", () => {
  it("covers every skill once, with one fires case and three not cases each", () => {
    expect(Object.keys(spec.skills).sort()).toEqual(skills);
    expect(cases.filter((c) => c.name.endsWith("-fires"))).toHaveLength(21);
    expect(cases.filter((c) => /-not-\d$/.test(c.name))).toHaveLength(63);
  });
  it("names a real skill, not the case's own, as the owner of each not prompt", () => {
    for (const [skill, s] of Object.entries(spec.skills) as [string, { not: [string, string][] }][]) {
      expect(s.not).toHaveLength(3);
      for (const [, owner] of s.not) { expect(skills).toContain(owner); expect(owner).not.toBe(skill); }
    }
  });
  it("resumes the saved-account opening for every case but orientation's own trigger, and gives the W2c cases no state", () => {
    for (const c of cases.filter((c) => c.tag === "triggering")) expect(c.history === undefined).toBe(c.name === "trig-orientation-fires");
    const later = cases.find((c) => c.name === "trig-orientation-fires-later");
    expect(later?.fixture).toBe("dtc-plan");
    expect(later?.graders.reads).toContain("tool: Read");
    expect(later?.graders.reads).toContain("orientation/references/plan-item-reread\\.md");
    const w2c = cases.filter((c) => c.tag === "w2c");
    expect(w2c.map((c) => c.prompt)).toEqual(["hi", "go", "how's my marketing doing", "what can you do", "Write me a haiku about autumn."]);
    for (const c of w2c) { expect(c.fixture).toBeUndefined(); expect(c.history).toBeUndefined(); }
  });
  it("grades the named skill's Skill call in every arm", () => {
    expect(skillGrader("recap", true)).toContain(`input_match: 'attribution-brain:recap"'`);
    expect(skillGrader("recap", true)).toContain("arm: both");
    expect(skillGrader("recap", false)).toMatch(/min: 0\nmax: 0\narm: both/);
  });
});

describe("the histories", () => {
  for (const brain of ["dtc", "b2b"]) {
    const text = readFileSync(path.join(EVALS, "_history", `${brain}.jsonl`), "utf8");
    it(`${brain}: a chained session that opens on "What can you do?" and carries no machine path or thinking`, () => {
      const lines = text.trim().split("\n").map((l) => JSON.parse(l));
      expect(lines[0].message.content).toBe("What can you do?");
      lines.slice(1).forEach((l, i) => expect(l.parentUuid).toBe(lines[i].uuid));
      expect(text).not.toMatch(/\/Users\/|(?<!\/private\/tmp\/eval)\/home\/\w|\/private\/tmp\/(?!eval\/)|\/tmp\/claude-|"type":\s*"(redacted_)?thinking"/);
    });
  }
  it("makes the sandbox and plugin folders neutral", () => {
    expect(neutral("/private/tmp/e-AbC123/home/cwd/brains/x.md")).toBe("/private/tmp/eval/home/cwd/brains/x.md");
    expect(neutral("/tmp/claude-eval-AbC123/home/cwd/brains/x.md")).toBe("/private/tmp/eval/home/cwd/brains/x.md");
    expect(neutral('"/opt/x/dist/attribution-brain/skills/a"')).toBe('"/plugin/attribution-brain/skills/a"');
    const link = "https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md";
    expect(neutral(link)).toBe(link);
    // A path on its own line, in decoded text and in serialized JSON.
    expect(neutral("Files:\n/opt/x/dist/attribution-brain/skills/a")).toBe("Files:\n/plugin/attribution-brain/skills/a");
    expect(neutral(JSON.stringify("Files:\n/opt/x/dist/attribution-brain/skills/a"))).toBe(JSON.stringify("Files:\n/plugin/attribution-brain/skills/a"));
  });
  it("points a session's plugin paths at a run's folder and leaves a web address alone", () => {
    const link = "https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md";
    expect(rebase(`"/plugin/attribution-brain/always-on.md" ${link}`, "/work")).toBe(`"/work/always-on.md" ${link}`);
    expect(rebase(JSON.stringify("Files:\n/plugin/attribution-brain/skills/a"), "/work")).toBe(JSON.stringify("Files:\n/work/skills/a"));
    for (const brain of ["dtc", "b2b"]) {
      const text = readFileSync(path.join(EVALS, "_history", `${brain}.jsonl`), "utf8");
      expect(text).toContain(link);
      expect(rebase(text, "/work")).toContain(link);
      expect(rebase(text, "/work")).not.toMatch(/"\/plugin\/attribution-brain\//);
    }
  });
});

describe("the eval report", () => {
  it("counts a run as firing only when every expected Skill grader is in its results and passed", () => {
    const run = (graders: { name: string; passed: boolean }[]) => ({ score: 0, passed: false, error: null, graders });
    const r = { claudeVersion: "x", costUsd: 0, cases: [{ name: "c", graders: [{ name: "fires", type: "tool_used", config: { tool: "Skill" } }],
      arms: { with: [run([]), run([{ name: "fires", passed: false }]), run([{ name: "fires", passed: true }])] } }] };
    expect(rates(r).get("c")?.fire).toBe("1 of 3");
  });
});
