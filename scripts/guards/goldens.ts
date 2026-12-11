/**
 * Phase 2 input: where each golden lives by the skill it exercises (eval/goldens/<skill>/).
 *
 * A golden's skills come from three signals, in order:
 *   1. its file name starts with a skill's name ("profit-leak-finder.2024-07-01_...md");
 *   2. its analysis labels ("Analysis: weekly pacing review"), mapped to skills by LABELS;
 *   3. otherwise its file-name family, mapped by FAMILIES (a hand assignment, one line each).
 * A golden with more than one skill spans skills. Every test file that names a golden is counted as a reader.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { PATTERNS } from "./leakage.js";
import { REPO_ROOT, mdTable, n as fmt, normalize, shippedFiles, shippedSkills, sum } from "./lib.js";
import { goldenNames, goldenPath } from "../plugin-paths.js";


const LABELS: [RegExp, string][] = [
  [/Analysis: your marketing briefing/, "briefing"],
  [/Analysis: weekly pacing/, "weekly-pacing-review"],
  [/Analysis: recap/, "recap"],
  [/Analysis: keyword leak report/, "keyword-leak-report"],
  [/Analysis: new vs returning/, "new-vs-returning-split"],
  [/Analysis: cohort payback/, "cohort-payback-review"],
  [/Analysis: (where to move budget|budget reallocation)/, "budget-reallocation-grounded"],
  [/Analysis: scale candidates/, "winning-creative-amplifier"],
  [/Analysis: profit-leak scan/, "profit-leak-finder"],
  [/Analysis: platform vs Attribution/, "platform-vs-attributed-credit-check"],
  [/Analysis: plan re-read/, "orientation"],
  [/Analysis: journey patterns/, "journey-patterns"],
  [/Analysis: cost per opportunity/, "cost-per-opportunity"],
  [/Analysis: closed-won revenue/, "closed-won-revenue-attribution"],
  [/Analysis: break-even payback/, "break-even-payback-by-channel"],
];

/** File-name families with no skill prefix and no analysis label: the skill whose protocol produces the text. */
const FAMILIES: [RegExp, string[]][] = [
  [/^(first-contact|what-can-you-do|empty-state|earlier-session|project-switch|setup-preview|monday-summary|standing-instructions|served-name-instruction|named-event|local-surface|connection-refresh|connection-lost\.md)/, ["orientation"]],
  [/^scheduled-run\.weekly-dashboard/, ["orientation", "dashboard"]],
  [/^(scheduled-run|scheduled-task)/, ["orientation"]],
  [/^(settings|project-state|plan-doc|plan-reread)/, ["orientation"]],
  [/^capability-pointer\.handoff-list/, ["orientation", "handoff-list"]],
  [/^capability-pointer\.keyword-leaks/, ["orientation", "keyword-leak-report"]],
  [/^capability-pointer\.platform-check/, ["orientation", "platform-vs-attributed-credit-check"]],
  [/^connection-lost\.profit-leak-finder/, ["orientation", "profit-leak-finder"]],
  [/^briefing-then-dashboard/, ["briefing", "dashboard"]],
  [/^(after-briefing-context|staged-tests|test-eligibility|tracking-hold|topline|summary-channels|share-line)/, ["briefing"]],
  [/^cohort-payback\./, ["cohort-payback-review"]],
  [/^(unexpected-scope-disclosure|lifetime-scope-direct-read|forward-view-zero-explanation)/, ["(shared) look-forward"]],
];

export type Golden = { file: string; bytes: number; words: number; skills: string[]; via: string; readers: number };

function testFiles(): { rel: string; text: string }[] {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
    const p = path.join(d, n);
    return statSync(p).isDirectory() ? (n === "golden-outputs" || n === "visual-snapshots" ? [] : walk(p)) : [p];
  });
  return [...walk(path.join(REPO_ROOT, "eval")), ...walk(path.join(REPO_ROOT, "scripts"))]
    .filter((p) => p.endsWith(".ts"))
    .map((p) => ({ rel: path.relative(REPO_ROOT, p), text: readFileSync(p, "utf8") }));
}

export function goldens(): Golden[] {
  const names = shippedSkills().map((s) => s.name).sort((a, b) => b.length - a.length);
  const tests = testFiles();
  return goldenNames().filter((f) => f.endsWith(".md")).map((file) => {
    const text = readFileSync(path.join(REPO_ROOT, goldenPath(file)), "utf8");
    const set = new Set<string>();
    let via = "";
    const prefix = names.find((n) => file.startsWith(`${n}.`));
    if (prefix) { set.add(prefix); via = "name"; }
    for (const [re, s] of LABELS) if (re.test(text)) { set.add(s); via ||= "label"; }
    // Orientation's identity line ("Connected to <account> (project <id>)") in an analysis golden means it exercises both.
    if (set.size && /Connected to \*{0,2}[^*\n]+\(project \d+\)/.test(text)) set.add("orientation");
    if (!set.size) for (const [re, s] of FAMILIES) if (re.test(file)) { s.forEach((x) => set.add(x)); via = "family"; break; }
    const readers = tests.filter((t) => t.text.includes(file)).length;
    return { file, bytes: Buffer.byteLength(text), words: text.split(/\s+/).filter(Boolean).length, skills: [...set], via: via || "unassigned", readers };
  });
}

export function goldensReport(g = goldens()): string {
  const span = g.filter((x) => x.skills.length > 1);
  const unassigned = g.filter((x) => !x.skills.length);
  const unread = g.filter((x) => x.readers === 0);
  const perSkill = new Map<string, number>();
  for (const x of g) for (const s of x.skills) perSkill.set(s, (perSkill.get(s) ?? 0) + 1);
  const texts = g.map((x) => normalize(readFileSync(path.join(REPO_ROOT, goldenPath(x.file)), "utf8")));
  const leaks = PATTERNS.map((p) => [p.label, sum(texts.map((t) => (t.match(new RegExp(p.re.source, p.re.flags)) ?? []).length))] as [string, number]);
  const refs = sum(testFiles().map((t) => (t.text.match(/\bgolden(?:Path|Names)?\(/g) ?? []).length));
  const dynamic = testFiles().filter((t) => /goldenPath\((?!")/.test(t.text)).map((t) => t.rel);
  return [
    `Goldens: ${g.length}, ${fmt(sum(g.map((x) => x.bytes)))} bytes (the shipped plugin's text files: ${fmt(sum(shippedFiles().map((f) => Buffer.byteLength(f.text))))} bytes), ${fmt(sum(g.map((x) => x.words)))} words. Spanning more than one skill: ${span.length}. Unassigned: ${unassigned.length}.`,
    `Named by file in no test (read only through a computed path, or not at all): ${unread.length}. Test files that build a golden path from a variable: ${dynamic.length} (${dynamic.join(", ")}).`,
    `Calls to the golden helpers (golden, goldenPath, goldenNames) in test and script source: ${refs}.`,
    `Leakage in the goldens (Phase 1 patterns): ${leaks.filter(([, n]) => n).map(([l, n]) => `${l} ${n}`).join(", ")}; in all ${fmt(sum(leaks.map(([, n]) => n)))}.`,
    "",
    mdTable(["Skill (eval/goldens/ home)", "Goldens"], [...perSkill.entries()].sort((a, b) => b[1] - a[1])),
    "",
    "Goldens that span more than one skill:",
    "",
    mdTable(["Golden", "Skills", "Assigned by"], span.map((x) => [x.file, x.skills.join(", "), x.via])),
  ].join("\n");
}
