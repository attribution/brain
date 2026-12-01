// The owner's chat on the 6(e) zip: a draft corrected before the reply keeps its letter
// and is never mentioned; the board page comes before the trend offer in chat; an attached plan skips the objective
// question.
import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "dashboard.dtc.json");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const plugin = (rel: string) => `plugin/attribution-brain/${rel}`;

describe("A draft corrected before the reply is not a version", () => {
  test("the rule of record and its pointers: the letter counts hand-overs; the first file of a kind mentions no earlier version", () => {
    const S = flat(read(docPath("state")));
    expect(/A file is handed over when a reply names it: a draft corrected before the reply is not a version, keeps its letter/.test(S)).toBe(true);
    expect(/the first file of a kind in a session says nothing of earlier versions/.test(S)).toBe(true);
    for (const [f, re] of [
      // Since the floor amendment (item 15) each names state.md's rule instead of restating it.
      [plugin("visual-exports.md"), /The name follows \.\.\/\.\.\/state\.md, File names/],
      [plugin("output-formatting/file-producing-outputs.md"), /Every file the brain hands over is named by \.\.\/\.\.\/state\.md, File names/],
      [skillPath("recap"), /by the file-name rule \(\.\.\/\.\.\/state\.md, File names\)/],
      [skillPath("dashboard"), /The file names \(\.\.\/\.\.\/state\.md, File names\)\. The finalize name is the rule's, kind dashboard/],
    ] as const) {
      expect(re.test(flat(read(f))), f).toBe(true);
      expect(/for a rebuild after (one was handed over|a hand-over)/.test(flat(read(f))), `${f}: no restatement left`).toBe(false);
    }
  });
  test("the renderer: a name in the output folder is refused, and --replace writes over the draft", () => {
    const work = mkdtempSync(path.join(tmpdir(), "chat-"));
    mkdirSync(path.join(work, "out"), { recursive: true });
    const fin = (...extra: string[]) => {
      // The finalize removes the preview file and its folder, so each build writes them again.
      mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
      writeFileSync(path.join(work, "exports/.preview/dashboard.json"), readFileSync(FX, "utf8"));
      return spawnSync("python3", ["-S", RENDER, "exports/.preview/dashboard.json", "--finalize", "acme-dashboard-2026-10-08a", "--outdir", "out", ...extra], { cwd: work, encoding: "utf8" });
    };
    expect(fin().status).toBe(0);
    const again = fin();
    expect(again.status).toBe(2);
    expect(again.stderr).toContain("a rebuild takes the next letter");
    const replaced = fin("--replace");
    expect(replaced.status, replaced.stderr).toBe(0);
    expect(readdirSync(path.join(work, "out")).sort()).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]);
  });
  test("--replace never leaves the draft's PDF: not when the page is rebuilt without one, nor when no PDF is made (Copilot, #74)", () => {
    const work = mkdtempSync(path.join(tmpdir(), "chat-"));
    mkdirSync(path.join(work, "out"), { recursive: true });
    const pdf = path.join(work, "out", "acme-dashboard-2026-10-08a.pdf");
    // python3 by its full path, so the run can have a PATH with no PDF tool on it.
    const PY = spawnSync("python3", ["-c", "import sys; print(sys.executable)"], { encoding: "utf8" }).stdout.trim();
    const fin = (env: NodeJS.ProcessEnv, ...extra: string[]) => {
      mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
      writeFileSync(path.join(work, "exports/.preview/dashboard.json"), readFileSync(FX, "utf8"));
      return spawnSync(PY, ["-S", RENDER, "exports/.preview/dashboard.json", "--finalize", "acme-dashboard-2026-10-08a", "--outdir", "out", ...extra], { cwd: work, encoding: "utf8", env });
    };
    expect(fin(process.env).status).toBe(0);
    writeFileSync(pdf, "%PDF-1.4 the draft's");
    expect(fin(process.env, "--replace").status).toBe(0);
    expect(existsSync(pdf)).toBe(false);
    // A draft PDF that reads as a PDF, then a rebuild asking for one with no PDF tool on the PATH: no PDF stands.
    writeFileSync(pdf, "%PDF-1.4 the draft's");
    const r = fin({ ...process.env, PATH: "/nonexistent" }, "--replace", "--pdf");
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(pdf)).toBe(false);
  });
});

describe("The board page before the trend offer, in chat", () => {
  test("in chat the page is handed over in the reply that asks for it, the offer after it; in a folder before building", () => {
    const B = flat(read(plugin("skills/recap/references/board-page.md")));
    expect(/In Claude chat the page comes first: it is built from this session's reads and handed over in the reply that asks for it, and the offer follows it, once/.test(B)).toBe(true);
    expect(/In a folder it is asked once before building, and so always before any preview/.test(B)).toBe(true);
  });
});

describe("A plan on file skips the objective question", () => {
  test("A5d is skipped when a saved or attached plan names the customer's goal or return target", () => {
    const O = flat(read(skillPath("orientation")));
    expect(/Skipped, too, when a plan is on file \(saved, or a plan file the customer attached\) whose setup names the customer's goal or return target/.test(O)).toBe(true);
    expect(/the objective question is not asked/.test(O)).toBe(true);
  });
});
