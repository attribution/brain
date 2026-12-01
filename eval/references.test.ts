// Step 6(b), first commit: every check that lists shipped files by name sees a skill's references/ files, the pattern of
// the lint gap 6(a)'s Copilot round 3 found. A reference leaves one pointer line in its SKILL.md, "Read
// `references/<name>.md` (<heading>) when <the situation>.", and withTopics() expands it, given the file it reads. Since
// 6(d2) the line names the file by its owner's folder, `../<skill>/references/<name>.md`, and a lint fails any other form.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { referenceFormErrors } from "../scripts/guards/paths.js";
import { graph, loadsNamed } from "../scripts/guards/size-and-deps.js";
import type { ShippedFile } from "../scripts/guards/lib.js";
import { REPO_ROOT, referenceFiles, withTopics } from "../scripts/plugin-paths.js";

const LINE = "Read `references/empty-state.md` (A1. Empty state) when the session has no connection.";
const SECTION = "### A1. Empty state\n\nThe setup steps and the trial link.\n";
function fixture(): string {
  const root = mkdtempSync(path.join(tmpdir(), "refs-"));
  mkdirSync(path.join(root, "skills", "s", "references"), { recursive: true });
  writeFileSync(path.join(root, "skills", "s", "SKILL.md"), `# S\n\n${LINE}\n\n## Closing\n`);
  writeFileSync(path.join(root, "skills", "s", "references", "empty-state.md"), SECTION);
  return root;
}

describe("A skill's references/ files, wherever a check reads the skill", () => {
  test("withTopics expands a SKILL.md's references line with its file, and leaves it for any other file", () => {
    const root = fixture();
    const skill = path.join(root, "skills", "s", "SKILL.md");
    const text = readFileSync(skill, "utf8");
    expect(withTopics(text, skill, root)).toBe(`# S\n\n${SECTION.replace(/\n$/, "")}\n\n## Closing\n`);
    expect(withTopics(text, path.join(root, "output-formatting.md"), root)).toBe(text);
    expect(withTopics(text, undefined, root)).toBe(text);
  });
  test("withTopics expands a references line after a step's number or a list's indent, the number kept by the file", () => {
    const root = fixture();
    const skill = path.join(root, "skills", "s", "SKILL.md");
    writeFileSync(path.join(root, "skills", "s", "references", "later.md"), "10. **Later.** A later session\n    reads the plan.\n");
    writeFileSync(path.join(root, "skills", "s", "references", "b2b.md"), "   **The B2B window.** A quarter.\n");
    const text = "9. Keep.\n10. Read `references/later.md` (10. Later) when a plan is on file.\n   Read `references/b2b.md` (The B2B window) when the brain is B2B.\n11. Next.\n";
    expect(withTopics(text, skill, root)).toBe("9. Keep.\n10. **Later.** A later session\n    reads the plan.\n   **The B2B window.** A quarter.\n11. Next.\n");
  });
  test("withTopics expands a references line after a list's bullet, at the margin or indented, the bullet kept by the file", () => {
    const root = fixture();
    const skill = path.join(root, "skills", "s", "SKILL.md");
    writeFileSync(path.join(root, "skills", "s", "references", "held.md"), "- **Held.** A line held.\n");
    writeFileSync(path.join(root, "skills", "s", "references", "rollup.md"), "   - **Rollup exclusion.** Excluded.\n     - Declared: by rule.\n");
    const text = "- Keep.\n- Read `references/held.md` (Held) when a line is held.\n   - Read `references/rollup.md` (Rollup exclusion) when a rollup is declared.\n";
    expect(withTopics(text, skill, root)).toBe("- Keep.\n- **Held.** A line held.\n   - **Rollup exclusion.** Excluded.\n     - Declared: by rule.\n");
  });
  test("withTopics expands a sibling-form references line, ../<skill>/references/<name>.md, from any file", () => {
    const root = fixture();
    writeFileSync(path.join(root, "skills", "s", "references", "growth.md"), "- **Growth.** The increase list.\n");
    const text = "- Read `../s/references/growth.md` (Growth) when the goal is growth.\n";
    expect(withTopics(text, path.join(root, "skills", "s", "SKILL.md"), root)).toBe("- **Growth.** The increase list.\n");
    expect(withTopics(text, path.join(root, "skills", "t", "SKILL.md"), root)).toBe("- **Growth.** The increase list.\n");
  });
  test("referenceFiles lists every skill's references/ file", () => {
    const root = fixture();
    expect(referenceFiles(root)).toEqual([path.relative(REPO_ROOT, path.join(root, "skills", "s", "references", "empty-state.md")).split(path.sep).join("/")]);
  });
  test("the named measure follows a reference the body names to the documents it names", () => {
    const f = (rel: string, text: string): ShippedFile => ({ rel, text, lines: text.split("\n").length, words: text.split(/\s+/).filter(Boolean).length });
    const files = [
      f("always-on.md", "rules"),
      f("no-math-discipline.md", "the hard ban, in words"),
      f("skills/s/SKILL.md", "---\nname: s\ndescription: d\n---\nRead `references/r.md` (R) when it applies.\n"),
      f("skills/s/references/r.md", "## R\n\nPer `../../no-math-discipline.md`, the hard ban.\n"),
    ];
    const set = loadsNamed(graph(files)).find((l) => l.name === "s")!.directSet;
    expect(set).toContain("ref:s/r");
    expect(set).toContain("doc:no-math-discipline");
  });
  test("the lint reads references in its content checks: the surface lint, sign-or-word and the Projects methods", () => {
    const l = readFileSync(path.join(REPO_ROOT, "scripts", "lint-skills.ts"), "utf8");
    expect(l.match(/surfaceLines\(withTopics\(readFileSync\(file, "utf8"\), file\)/g)).toHaveLength(2);
    expect(/\.\.\.referenceFiles\(\)\.map/.test(l)).toBe(true);
  });
  test("the test parser reads a skill whole", () => {
    expect(readFileSync(path.join(REPO_ROOT, "eval", "helpers", "skill-parser.ts"), "utf8").includes("withTopics(readFileSync(filePath, \"utf8\"), filePath)")).toBe(true);
  });
});

describe("The reference form: every reference named by its owner's folder, `../<skill>/references/<name>.md`", () => {
  const f = (rel: string, text: string): ShippedFile => ({ rel, text, lines: text.split("\n").length, words: text.split(/\s+/).filter(Boolean).length });
  const REF = f("skills/s/references/r.md", "R.\n");
  const lint = (text: string, rel = "skills/s/SKILL.md") => referenceFormErrors([REF, f(rel, text)]);
  test("the plugin: no reference in any other form", () => {
    expect(referenceFormErrors()).toEqual([]);
  });
  test("passes the owner's form from its own skill, another skill and a root document", () => {
    expect(lint("Read `../s/references/r.md` (R) when it applies.\n")).toEqual([]);
    expect(lint("See `../s/references/r.md`, R.\n", "skills/t/SKILL.md")).toEqual([]);
    expect(lint("See (`../s/references/r.md`, R).\n", "settings.md")).toEqual([]);
  });
  test("fails the skill's own form, a ./ form, a deeper ../ form, another skill's folder and a file that does not exist", () => {
    expect(lint("Read `references/r.md` (R) when it applies.\n")).toEqual(["skills/s/SKILL.md: references/r.md (name it ../s/references/r.md)"]);
    expect(lint("Read `./references/r.md` (R) when it applies.\n")).toHaveLength(1);
    expect(lint("Read `../../skills/s/references/r.md` (R) when it applies.\n")).toHaveLength(1);
    expect(lint("Read `../t/references/r.md` (R) when it applies.\n", "skills/t/SKILL.md")).toEqual(["skills/t/SKILL.md: ../t/references/r.md (name it ../s/references/r.md)"]);
    expect(lint("Read `../s/references/gone.md` (Gone) when it applies.\n")).toHaveLength(1);
    // The whole token (Copilot round 2): a path that only starts with a reference's name is not the reference.
    expect(lint("See `../s/references/r.md.bak`.\n")).toEqual(["skills/s/SKILL.md: ../s/references/r.md.bak (name it ../s/references/r.md)"]);
    expect(lint("See `../s/references/r.md/extra.md`.\n")).toEqual(["skills/s/SKILL.md: ../s/references/r.md/extra.md (name it ../s/references/r.md)"]);
    expect(lint("It is in ../s/references/r.md.\n")).toEqual([]);
    // Outside a code span too: a suffix after the name is part of the path.
    for (const sfx of ["~", "?backup", "#missing", ".bak"])
      expect(lint(`It is in ../s/references/r.md${sfx} now.\n`)).toEqual([`skills/s/SKILL.md: ../s/references/r.md${sfx} (name it ../s/references/r.md)`]);
    // A stop inside the code span is the path's (Copilot round 3): withTopics() could not expand it.
    expect(lint("Read `../s/references/r.md.` (R) when it applies.\n")).toEqual(["skills/s/SKILL.md: ../s/references/r.md. (name it ../s/references/r.md)"]);
    // In a code span the whole span is the path (Copilot round 5): no suffix passes.
    for (const sfx of ["~", ",", "?backup", "#missing"])
      expect(lint(`Read \`../s/references/r.md${sfx}\` (R) when it applies.\n`)).toEqual([`skills/s/SKILL.md: ../s/references/r.md${sfx} (name it ../s/references/r.md)`]);
  });
  test("the hook is exempt, as from the path rule", () => {
    expect(lint("references/r.md\n", "hooks/session-start.sh.md")).toEqual([]);
  });
});
