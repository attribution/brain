// CONTRIBUTING and CODEOWNERS say how a change lands; CLAUDE.md's developer part and its AGENTS.md twin.
import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { withTopics } from "../scripts/plugin-paths.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/\s+/g, " ");

describe("How a change lands", () => {
  test("CONTRIBUTING says maintainers merge, outside pull requests need approval, and the fork rule", () => {
    const c = flat(read("CONTRIBUTING.md"));
    expect(c.includes("Maintainers merge. A pull request from anyone else needs a maintainer's approval")).toBe(true);
    expect(c.includes("A pull request from a fork runs without the repository's secrets, so CI checks names without the deny list and says so in one line. The maintainer's review is that check.")).toBe(true);
  });
  test("CONTRIBUTING points to the customer-data rule where it lives", () => {
    const heading = "Customer data never goes into a tracked file";
    expect(flat(read("CONTRIBUTING.md")).includes(`"${heading}"`)).toBe(true);
    expect(read("CLAUDE.md").includes(`## ${heading}`)).toBe(true);
  });
  test("AGENTS.md is CLAUDE.md, word for word, for agents that read AGENTS.md; both point at the rules file", () => {
    const c = read("CLAUDE.md");
    expect(read("AGENTS.md")).toBe(c);
    expect(c.includes("## ALWAYS-ON disciplines")).toBe(false); // step 5(a): the rules have one home
    expect(c.trimEnd().endsWith("The brain's always-on rules are `plugin/attribution-brain/always-on.md`, their one home.")).toBe(true);
  });
  test("CLAUDE.md stays under 200 lines and names SPEC as no source of truth", () => {
    const c = read("CLAUDE.md");
    expect(c.split("\n").length).toBeLessThan(200);
    expect(/SPEC/.test(c)).toBe(false);
  });
  test("CODEOWNERS covers every path, and no later rule leaves a path without an owner", () => {
    const rules = read(".github/CODEOWNERS").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    expect(rules[0]).toMatch(/^\* @\S+/);
    for (const r of rules) expect(r, r).toMatch(/\s@\S+/);
  });
});
