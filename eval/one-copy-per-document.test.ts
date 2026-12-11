import { describe, expect, test } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brainPath, docPath, goldenPath, PLUGIN_DIR as PLUGIN_OUT, pluginSkills, rootDocs, SERVED_DIR, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Ship every shared document once: the shared documents, the brain templates
// and the renderer at the plugin root, a skill's folder holding SKILL.md and VERSION only, every relative reference
// resolving inside the package, the file-count guard, and the brain-files line on orientation's audit.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`]/g, "").replace(/\s+/g, " ");
const walk = (d: string, base = d): string[] =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name))]));
const PLUGIN_FILES = walk(PLUGIN_OUT);
/** The brain's files, each by its path from the plugin root: the plugin folder's and the served documents. */
const FILES = [...PLUGIN_FILES, ...walk(SERVED_DIR)];
const brainFile = (rel: string) => path.join(REPO_ROOT, brainPath(rel));
const ROOT_DOCS = rootDocs();
/** The folder edition's wording the retired generator translated; none of it may reach the plugin. */
const BRAIN_FILES_FOLDER = "brain files: shared/ and brains/ in this folder (the folder edition)";
const FOLDER_SENTENCES = [BRAIN_FILES_FOLDER, "`QUICKSTART.md` in this skill's folder",
  "the renderer's PDF check from this skill's folder, `python3 render.py --pdf-probe`", "run from this skill's folder, so the customer gets the page",
  "the renderer\nsitting in the skill's own folder.", "${CLAUDE_SKILL_DIR}/render.py"];
const brainFilesLine = () => `brain files: ${ROOT_DOCS.length} shared documents at the plugin root`;
/** The guard: the plugin folder's count after step 6(d) (260: W2e's 161, plus 6(a)'s topic files and 6(b) to 6(d)'s
 * references), plus 40 headroom; the platform limit is 512. */
const GUARD = 300;
const LIMIT = 512;

describe("Every shared document ships once, at the plugin root", () => {
  test("each shared document and the brain templates are at the root, once; the plugin ships no code", () => {
    expect(ROOT_DOCS.length).toBe(13);
    // decision-framework.md is also each brain's own template (brains/<brain>/), a different document.
    for (const d of ROOT_DOCS) expect(FILES.filter((f) => path.basename(f) === `${d}.md` && !f.startsWith("brains/")), d).toEqual([`${d}.md`]);
    // The renderer runs behind the Attribution MCP: the plugin is text, images and its manifest.
    expect(FILES.filter((f) => /\.(py|sh|js|mjs|cjs|ts|rb|pl)$/.test(f) || f.includes("/scripts/"))).toEqual([]);
    for (const b of ["dtc-ecommerce", "b2b-enterprise-slg"]) for (const n of ["brain-config.md", "decision-framework.md"])
      expect(FILES.filter((f) => f.endsWith(`${b}/${n}`)), `${b}/${n}`).toEqual([`brains/${b}/${n}`]);
    expect(FILES.filter((f) => path.basename(f) === "QUICKSTART.md")).toEqual(["QUICKSTART.md"]);
  });
  test("no skill folder in the plugin holds a copy of a shared document: SKILL.md, its references, orientation's VERSION", () => {
    const copies = new Map(ROOT_DOCS.map((d) => [read(docPath(d)), d]));
    for (const s of pluginSkills()) {
      const dir = path.join(PLUGIN_OUT, "skills", s.name);
      expect(walk(dir).filter((f) => f !== "SKILL.md" && !f.startsWith("references/") && !(s.name === "orientation" && f === "VERSION")), s.name).toEqual([]);
      for (const f of walk(dir)) expect(copies.has(readFileSync(path.join(dir, f), "utf8")), `${s.name}/${f}`).toBe(false);
    }
    expect(FILES.some((f) => f.includes("/reference/"))).toBe(false);
  });
  test("every relative reference in a built file resolves to a file in the package", () => {
    let n = 0;
    const bad: string[] = [];
    for (const f of FILES.filter((x) => x.endsWith(".md"))) {
      // Every path is written from a skill's folder, the root documents' too (they are always read from a skill).
      const from = /^skills\/[^/]+/.exec(f)?.[0] ?? "skills/x";
      for (const m of readFileSync(brainFile(f), "utf8").matchAll(/(?<![\w/.$}])((?:\.\.\/)+[\w./-]+)/g)) {
        const ref = m[1].replace(/[.,;:]+$/, "");
        if (ref.endsWith("/")) continue; // a folder named in prose (../../brains/<brain>/)
        n++;
        if (!existsSync(brainFile(path.normalize(path.join(from, ref))))) bad.push(`${f}: ${ref}`);
      }
    }
    expect(n).toBeGreaterThan(300);
    expect(bad).toEqual([]);
  });
  test("the status mode is the renderer's tool; no skill runs or pre-approves a script for it", () => {
    const B = withTopics(readFileSync(path.join(PLUGIN_OUT, "skills/briefing/SKILL.md"), "utf8"), path.join(PLUGIN_OUT, "skills/briefing/SKILL.md"));
    expect(B.includes("`get_brain_status_words`")).toBe(true);
    expect(/python3 \S*render\.py/.test(B)).toBe(false);
    for (const n of ["dashboard", "recap"]) expect(withTopics(readFileSync(path.join(PLUGIN_OUT, `skills/${n}/SKILL.md`), "utf8"), path.join(PLUGIN_OUT, `skills/${n}/SKILL.md`)).includes("Bash(python3"), n).toBe(false);
  });
  test("no folder-edition sentence the generator used to translate is in the plugin", () => {
    const built = FILES.filter((f) => f.endsWith(".md")).map((f) => readFileSync(brainFile(f), "utf8")).join("\n");
    for (const from of FOLDER_SENTENCES) expect(built.includes(from), `in the plugin: ${from}`).toBe(false);
  });
});

describe("Reads made visible: the brain files on orientation's audit", () => {
  test("the plugin names the count of its shared documents", () => {
    const O = withTopics(readFileSync(path.join(PLUGIN_OUT, "skills/orientation/SKILL.md"), "utf8"), path.join(PLUGIN_OUT, "skills/orientation/SKILL.md"));
    expect(brainFilesLine()).toBe(`brain files: ${ROOT_DOCS.length} shared documents at the plugin root`);
    expect(O.includes(`"surface: chat; ${brainFilesLine()}"`)).toBe(true);
    expect(O.includes(BRAIN_FILES_FOLDER)).toBe(false);
    const rootDocs = FILES.filter((f) => !f.includes("/") && f.endsWith(".md")).map((f) => f.slice(0, -3)).filter((d) => ROOT_DOCS.includes(d));
    expect(rootDocs.length).toBe(ROOT_DOCS.length);
  });
  test("it sits on the first read's audit line, never in the reply before the yes", () => {
    expect(/Name it in the first read's audit line \("surface: chat"\), with the brain's own files beside it/.test(flat(read(skillPath("orientation"))))).toBe(true);
    for (const g of ["first-contact.opening-phrase.md", "first-contact.question-led.md", "first-contact.saved-account.md"])
      expect(read(goldenPath(g)).includes("brain files:"), g).toBe(false);
  });
});

describe("The file-count guard", () => {
  test(`the plugin folder holds at most ${GUARD} files, under the ${LIMIT}-file limit`, () => {
    expect(PLUGIN_FILES.length).toBeLessThanOrEqual(GUARD);
    expect(GUARD).toBeLessThan(LIMIT);
  });
  test("the release gate checks the plugin against the same guard", async () => {
    const { PLUGIN_FILE_GUARD } = await import("../scripts/public-gate.js");
    expect(PLUGIN_FILE_GUARD).toBe(GUARD);
  });
});
