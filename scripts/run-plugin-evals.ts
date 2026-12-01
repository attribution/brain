/**
 * Run the plugin eval suite against the plugin, with `claude plugin eval`.
 *
 * Copies the plugin folder into dist/plugin-evals/attribution-brain/ (never the published copy: the runner reads its
 * cases from below the plugin root, so they cannot be pointed at from beside it), copies the cases
 * from plugin/evals/ in as evals/, gives every case except empty-state the shared Attribution mocks, and
 * runs the suite with --scaffold (the saved-account cases seed their setup file) and --no-publish. The
 * Attribution server is never started: every tool call is answered by a mock, and a tool with no mock is
 * unavailable, which is how the empty-state case runs with no connection. Every run is real model calls on
 * the account running it; --max-cost-usd caps it.
 *
 * The triggering set and the first-message cases (tag w2c) are generated from plugin/evals/triggering.json (see generateCases): each
 * gets the mocks, its fixture from _fixtures/ and, for a later-message case, the session it resumes from _history/.
 * They run alone with --tag triggering or --tag w2c, with --ablation none (a brain skill cannot fire without the
 * plugin), and --keep-temp keeps each run's trace for the first-call read.
 *
 *   npm run plugin-evals                         # 1 run per case, $10 cap
 *   npm run plugin-evals -- --runs 3 --max-cost-usd 25 --case briefing-shape
 *   npm run plugin-evals -- --runs 3 --tag triggering --ablation none -j 4 --max-cost-usd 150 --keep-temp
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { rebase } from "./eval-history.js";
import { PLUGIN_DIR, REPO_ROOT } from "./plugin-paths.js";

// A tagged set assembles in its own folder, so it can run beside the suite.
const workDir = (tag: string) => path.join(REPO_ROOT, "dist", tag ? `plugin-evals-${tag}` : "plugin-evals", "attribution-brain");
const WORK = workDir("");
const SRC = path.join(REPO_ROOT, "plugin", "evals");
const NO_MOCKS = new Set(["empty-state"]);
const SPEC = path.join(SRC, "triggering.json");

type Spec = {
  skills: Record<string, { brain: "dtc" | "b2b"; fires: string; not: [string, string][]; later?: { prompt: string; fixture: string; reads: string } }>;
  w2c: { prompt: string; marketing: boolean }[];
};
type Generated = { name: string; tag: string; prompt: string; fixture?: string; history?: "dtc" | "b2b"; graders: Record<string, string> };

/** A Skill-call grader: scored in every arm, on the named skill (the call's input is {"skill": "attribution-brain:<skill>", ...}). */
export function skillGrader(skill: string, fires: boolean): string {
  const count = fires ? "" : "min: 0\nmax: 0\n";
  return `---\ntype: tool_used\ntool: Skill\ninput_match: 'attribution-brain:${skill}"'\n${count}arm: both\n---\n`;
}

/** A Read-call grader on one plugin file, scored in every arm. */
export function readGrader(file: string): string {
  return `---\ntype: tool_used\ntool: Read\ninput_match: '${file.replace(/\./g, "\\.")}'\narm: both\n---\n`;
}

/** The cases triggering.json describes: per skill, fires and three not-<n>; per first message, one case with no state. */
export function generateCases(spec: Spec): Generated[] {
  const out: Generated[] = [];
  for (const [skill, s] of Object.entries(spec.skills)) {
    // Orientation's own trigger is a first message; every other prompt follows the saved-account opening.
    const history = skill === "orientation" ? undefined : s.brain;
    out.push({ name: `trig-${skill}-fires`, tag: "triggering", prompt: s.fires, fixture: s.brain, history, graders: { fires: skillGrader(skill, true) } });
    // A later-message trigger of the skill's own (orientation's plan re-read), with its own fixture. The opening already
    // loaded the skill, so no second Skill call comes: the grader is the read of the reference that step names.
    if (s.later) out.push({ name: `trig-${skill}-fires-later`, tag: "triggering", prompt: s.later.prompt, fixture: s.later.fixture, history: s.brain, graders: { reads: readGrader(s.later.reads) } });
    s.not.forEach(([prompt], i) =>
      out.push({ name: `trig-${skill}-not-${i + 1}`, tag: "triggering", prompt, fixture: s.brain, history: s.brain, graders: { "not-fired": skillGrader(skill, false) } }));
  }
  spec.w2c.forEach((w, i) =>
    out.push({ name: `w2c-${i + 1}`, tag: "w2c", prompt: w.prompt, graders: { orientation: skillGrader("orientation", w.marketing) } }));
  return out;
}

function writeGenerated(g: Generated, dir: string) {
  mkdirSync(path.join(dir, "graders"), { recursive: true });
  const context = [g.fixture ? "  scaffold_script: fixture.sh" : "", g.history ? "  history_file: history.jsonl" : ""].filter(Boolean);
  writeFileSync(path.join(dir, "case.yaml"), `schema_version: "1.1"\nname: ${g.name}\ntags: [${g.tag}]\n${context.length ? `context:\n${context.join("\n")}\n` : ""}`);
  writeFileSync(path.join(dir, "prompt.md"), `---\nmax_turns: 5\nallowed_tools: [Read, Glob, Grep, Skill]\n---\n\n${g.prompt}\n`);
  for (const [n, body] of Object.entries(g.graders)) writeFileSync(path.join(dir, "graders", `${n}.md`), body);
  if (g.fixture) cpSync(path.join(SRC, "_fixtures", `${g.fixture}.sh`), path.join(dir, "fixture.sh"));
  // The committed opening names plugin files at a neutral path; the copy names them where this run's plugin is, so a
  // file the model reads again from the opening resolves (a read of the neutral path is denied).
  if (g.history) writeFileSync(path.join(dir, "history.jsonl"),
    rebase(readFileSync(path.join(SRC, "_history", `${g.history}.jsonl`), "utf8"), path.resolve(dir, "..", "..")));
  cpSync(path.join(SRC, "_mocks"), path.join(dir, "mocks"), { recursive: true });
}

export function assemble(out = WORK, tag = ""): string[] {
  if (existsSync(out)) rmSync(out, { recursive: true });
  cpSync(PLUGIN_DIR, out, { recursive: true });
  const cases = readdirSync(SRC, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name).sort();
  for (const c of cases) {
    cpSync(path.join(SRC, c), path.join(out, "evals", c), { recursive: true });
    if (!NO_MOCKS.has(c)) cpSync(path.join(SRC, "_mocks"), path.join(out, "evals", c, "mocks"), { recursive: true });
  }
  // The generated cases join only the run that asks for their tag, so the default run stays the hand-written suite.
  const generated = generateCases(JSON.parse(readFileSync(SPEC, "utf8")) as Spec).filter((g) => g.tag === tag);
  for (const g of generated) writeGenerated(g, path.join(out, "evals", g.name));
  return [...cases, ...generated.map((g) => g.name)];
}

function main() {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
  const tag = arg("--tag", ""), work = workDir(tag);
  const cases = assemble(work, tag);
  console.log(`assembled ${cases.length} cases into ${path.relative(REPO_ROOT, work)}`);
  const args = ["plugin", "eval", ".", "--runs", arg("--runs", "1"), "--max-cost-usd", arg("--max-cost-usd", "10"),
    "--scaffold", "--trust-plugin", "--no-publish", "--json", "result.json", "--output-dir", "results"];
  if (process.argv.includes("--case")) args.push("--case", arg("--case", ""));
  if (process.argv.includes("--ablation")) args.push("--ablation", arg("--ablation", "with-without"));
  if (process.argv.includes("--tag")) args.push("--tag", arg("--tag", ""));
  if (process.argv.includes("-j")) args.push("-j", arg("-j", "1"));
  if (process.argv.includes("--keep-temp")) args.push("--keep-temp");
  const r = spawnSync("claude", args, { cwd: work, stdio: "inherit" });
  if (existsSync(path.join(work, "result.json"))) console.log(`result: ${path.relative(REPO_ROOT, path.join(work, "result.json"))}`);
  process.exit(r.status ?? 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
