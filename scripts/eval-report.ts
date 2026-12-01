/**
 * The triggering set's eval tables, from `claude plugin eval` result files (`--json`), side by side for two builds.
 *   firing   per case, the share of runs whose Skill-call graders passed: for a triggering case that is its score
 *            (fires, or does not fire); for a hand-written case, its with-only firing indicator, beside its pass rate
 *   first    per first-message run (tag w2c), the first tool call and the first Skill call, read from the run's trace (`--keep-temp`)
 *
 *   npx tsx scripts/eval-report.ts firing <a.json> <b.json>       # e.g. main's result, then the branch's
 *   npx tsx scripts/eval-report.ts first <a.json> [<b.json>]
 */
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

type Grader = { name: string; type?: string; passed: boolean; with_only?: boolean };
type Run = { score: number; passed: boolean; error: string | null; tracePath?: string; graders: Grader[] };
type Case = { name: string; graders: { name: string; type: string; config?: { tool?: string } }[]; arms: Record<string, Run[]> };
type Result = { claudeVersion: string; costUsd: number; cases: Case[] };

const load = (p: string) => JSON.parse(readFileSync(p, "utf8")) as Result;
const frac = (k: number, n: number) => (n ? `${k} of ${n}` : "-");

/** Per case: runs passed, and runs whose Skill-call graders all passed. */
export function rates(r: Result): Map<string, { pass: string; fire: string }> {
  const out = new Map<string, { pass: string; fire: string }>();
  for (const c of r.cases) {
    const runs = c.arms.with ?? [];
    const skillGraders = new Set(c.graders.filter((g) => g.type === "tool_used" && g.config?.tool === "Skill").map((g) => g.name));
    // A run counts only when every expected Skill grader is in its results and passed: a run with no results is not a firing.
    const fired = runs.filter((x) => skillGraders.size > 0 && [...skillGraders].every((n) => x.graders.some((g) => g.name === n && g.passed))).length;
    const mean = runs.length ? (runs.reduce((a, x) => a + x.score, 0) / runs.length).toFixed(3) : "-";
    out.set(c.name, { pass: `${frac(runs.filter((x) => x.passed).length, runs.length)} (${mean})`, fire: skillGraders.size ? frac(fired, runs.length) : "-" });
  }
  return out;
}

/** The first tool call and the first Skill call in a stream-json trace. */
export function firstCalls(lines: string[]): { first: string; skill: string } {
  let first = "", skill = "";
  for (const l of lines) {
    let e: { type?: string; message?: { content?: { type?: string; name?: string; input?: { skill?: string; file_path?: string } }[] } };
    try { e = JSON.parse(l); } catch { continue; }
    if (e.type !== "assistant") continue;
    for (const c of e.message?.content ?? []) {
      if (c.type !== "tool_use") continue;
      const label = c.name === "Skill" ? `Skill ${c.input?.skill}` : c.name === "Read" ? `Read ${String(c.input?.file_path).split("/").slice(-2).join("/")}` : String(c.name);
      if (!first) first = label;
      if (!skill && c.name === "Skill") skill = String(c.input?.skill);
    }
  }
  return { first: first || "(none)", skill: skill || "(none)" };
}

function main() {
  const [mode, ...files] = process.argv.slice(2);
  const results = files.map(load);
  console.log(results.map((r, i) => `${files[i]}: Claude Code ${r.claudeVersion}, $${r.costUsd.toFixed(2)}`).join("\n") + "\n");
  if (mode === "firing") {
    const R = results.map(rates);
    const names = [...new Set(results.flatMap((r) => r.cases.map((c) => c.name)))].sort();
    console.log(`| Case | ${files.map((_, i) => `firing ${i + 1} | pass ${i + 1}`).join(" | ")} |\n| --- |${files.map(() => " --- | --- |").join("")}`);
    for (const n of names) console.log(`| ${n} | ${R.map((m) => `${m.get(n)?.fire ?? "-"} | ${m.get(n)?.pass ?? "-"}`).join(" | ")} |`);
  } else if (mode === "first") {
    for (const [i, r] of results.entries()) for (const c of r.cases) for (const [k, run] of (c.arms.with ?? []).entries()) {
      const t = run.tracePath && existsSync(run.tracePath) ? firstCalls(readFileSync(run.tracePath, "utf8").split("\n")) : { first: "(no trace)", skill: "-" };
      console.log(`${i + 1} ${c.name} run ${k + 1}: first ${t.first}; first Skill ${t.skill}`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
