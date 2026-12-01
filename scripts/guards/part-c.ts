/**
 * The Part C report (docs/architecture/testing.md, "The Part C report"): every guard row's count printed beside its
 * baseline and target, plus the words of the three measured runs. It exits 0 whatever the counts, and CI prints it on
 * every pull request; the rows at their target block through their tests in npm test, and each of the rest turns
 * blocking when it reaches its target.
 *   npm run part-c                                  # print the report against the committed baseline
 *   npm run part-c -- --baseline PATH               # against another baseline
 *   npm run part-c -- --write-baseline PATH         # write today's counts as a baseline
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { scan } from "./rule-refs.js";
import { PATTERNS, leakage } from "./leakage.js";
import { PLUGIN_DIR, REPO_ROOT, mdTable, n, normalize, shippedFiles, shippedSkills, sum, type ShippedFile } from "./lib.js";
import { PATH_VIOLATIONS, pathCounts } from "./paths.js";
import { HOOK_LIMIT, gateSpans, readLine } from "./rules.js";
import { LINE_LIMIT, WORD_LIMIT, graph, loads, loadsNamed } from "./size-and-deps.js";

/** The bodies allowed over the line limit, each with its reason, and the ratchet's ceiling. */
const OVER_LINES = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "over-lines-allow.json"), "utf8")) as { ceiling: number; skills: Record<string, string> };
/** The same for the word limit. */
export const LISTING = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "listing.json"), "utf8")) as { range: { min: number; max: number }; ceiling: number; blocking: boolean };
const OVER_WORDS = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "over-words-allow.json"), "utf8")) as { ceiling: number; skills: Record<string, string> };

export const DEFAULT_BASELINE = path.join(REPO_ROOT, "scripts", "guards", "part-c-baseline-2026-10-30.json");

/** Content citations: the leakage patterns that are not path forms (paths have their own row). */
export const CITATION_KEYS = ["specSection", "specMd", "claudeMd", "runN", "findingN", "incidentChat", "mustNotDiverge", "testSession"];

/** The one-home anchors: each rule's anchors, committed in one-home-anchors.json (written in 5(a) from eval blocks S
 * and J, which retired with SPEC.md). */
export const ANCHOR_FILE = path.join(REPO_ROOT, "scripts", "guards", "one-home-anchors.json");
export const ONE_HOME_CEILING = (JSON.parse(readFileSync(ANCHOR_FILE, "utf8")) as { ceiling: number }).ceiling;

export function anchorRules(): { rule: string; anchors: { label: string; re: RegExp }[] }[] {
  const j = JSON.parse(readFileSync(ANCHOR_FILE, "utf8")) as { rules: { rule: number; name: string; anchors: { re: string; flags?: string }[] }[] };
  return j.rules.map((r) => ({
    rule: `${r.rule}. ${r.name}`,
    anchors: r.anchors.map((a) => ({ label: `/${a.re}/${a.flags ?? ""}`, re: new RegExp(a.re, a.flags ?? "") })),
  }));
}

const plain = (t: string) => normalize(t).replace(/[*`]/g, "").replace(/\s+/g, " ");

/** The CLAUDE.md mentions that name the file rather than cite it: step 0's line on the source repository, where the block
 * is already in context from the repository's CLAUDE.md, and the hook's check for a folder setup's CLAUDE.md. */
export function keptFileMentions(files: ShippedFile[]): number {
  return sum(files.filter((f) => f.rel !== "always-on.md").map((f) => {
    if (f.rel.startsWith("hooks/")) return (normalize(f.text).match(/CLAUDE\.md/g) ?? []).length;
    return (normalize(f.text).match(/already in context from `CLAUDE\.md`/g) ?? []).length;
  }));
}

/** Content citations inside golden bodies: the examples' text outside their HTML comments. */
function goldenBodyCitations(files: ShippedFile[]): number {
  const bodies = files.filter((f) => /\/examples\/[^/]+\.md$/.test(f.rel)).map((f) => ({ ...f, text: f.text.replace(/<!--[\s\S]*?-->/g, "") }));
  const leaks = leakage(bodies);
  return sum(CITATION_KEYS.map((k) => sum(leaks.map((r) => r.counts[k])))) + scan(bodies).filter((r) => r.form === "bare").length;
}

/** Content citations in always-on.md, split at rule 1: the amendment-history preamble, and the rules after it. */
function alwaysOnCitations(files: ShippedFile[]): { preamble: number; rules: number } {
  const t = files.find((f) => f.rel === "always-on.md")?.text ?? "";
  const at = Math.max(0, t.search(/^1\. \*\*No math/m));
  const count = (text: string) => {
    const one = [{ rel: "always-on.md", text, lines: 0, words: 0 }];
    const leaks = leakage(one);
    return sum(CITATION_KEYS.map((k) => sum(leaks.map((r) => r.counts[k])))) + scan(one).filter((r) => r.form === "bare").length;
  };
  return { preamble: count(t.slice(0, at)), rules: count(t.slice(at)) };
}

export function oneHome(files: ShippedFile[] = shippedFiles()) {
  const md = files.filter((f) => f.rel.endsWith(".md")).map((f) => ({ rel: f.rel, text: plain(f.text) }));
  const rules = anchorRules().map((r) => {
    const per = r.anchors.map((a) => md.filter((f) => a.re.test(f.text)).map((f) => f.rel));
    return { rule: r.rule, anchors: r.anchors.length, multi: per.filter((h) => h.length > 1).length, homes: Math.max(0, ...per.map((h) => h.length)) };
  });
  const mustNotDiverge = sum(leakage(files).map((r) => r.counts.mustNotDiverge));
  return { rules, anchors: sum(rules.map((r) => r.anchors)), multiAnchors: sum(rules.map((r) => r.multi)), maxHomes: Math.max(0, ...rules.map((r) => r.homes)), mustNotDiverge };
}

/** The hook's output in a brain-folder fixture: the rules file's marked gate spans and the read line. */
export function hookOutput(): { ran: boolean; chars: number; endsInPointer: boolean; variables: number; note: string } {
  const script = path.join(PLUGIN_DIR, "hooks", "session-start.sh");
  if (!existsSync(script)) return { ran: false, chars: 0, endsInPointer: false, variables: 0, note: "no hooks/session-start.sh" };
  const dir = mkdtempSync(path.join(os.tmpdir(), "part-c-hook-"));
  try {
    mkdirSync(path.join(dir, "brains", "dtc-ecommerce"), { recursive: true });
    writeFileSync(path.join(dir, "brains", "dtc-ecommerce", "brain-config.local.md"), "fixture\n");
    const r = spawnSync("bash", [script], { cwd: dir, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: dir, CLAUDE_PLUGIN_ROOT: PLUGIN_DIR } });
    const full = path.join(PLUGIN_DIR, "always-on.md");
    // The pointer prints the checkout's absolute path; it is counted as a fixed placeholder so the count is the same on every machine.
    const out = (r.stdout ?? "").split(full).join("{{FULL_BLOCK_PATH}}");
    const spans = gateSpans(readFileSync(full, "utf8")).spans;
    const expected = [...spans, readLine("{{FULL_BLOCK_PATH}}")].join("\n") + "\n";
    return { ran: r.status === 0, chars: [...out].length, endsInPointer: spans.length > 0 && out === expected, variables: (out.match(/\$\{/g) ?? []).length, note: r.status === 0 ? "" : `exit ${r.status}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function validate(): { ran: boolean; ok: boolean; note: string } {
  const r = spawnSync("claude", ["plugin", "validate", "--strict", PLUGIN_DIR], { encoding: "utf8" });
  if (r.error) return { ran: false, ok: false, note: "claude CLI not found" };
  return { ran: true, ok: r.status === 0, note: r.status === 0 ? "" : (r.stdout + r.stderr).trim().split("\n").slice(-1)[0] };
}

const BRIEFING_NAMED = ["skill:briefing", "doc:always-on", "doc:output-formatting", "doc:settings", "doc:config-resolution", "skill:orientation"];
/** The named measure's baseline: main at 434e3ac. */
export const NAMED_BASELINE_FILE = path.join(REPO_ROOT, "scripts", "guards", "words-named-2026-11-01.json");

export function counts(opts: { runValidate?: boolean } = {}) {
  const files = shippedFiles();
  const skills = shippedSkills(files);
  const leaks = leakage(files);
  // Step 3a widened the bare row from the singular form in SKILL.md files (64, the Phase 1 measure the committed baseline
  // holds) to every bare form in every file, and added the qualified forms; the qualified "SPEC §8 rule N" and
  // "CLAUDE.md rule N" are already inside their own patterns, so only the bare forms join the citations total.
  const refs = scan(files);
  const bare = refs.filter((r) => r.form === "bare").length;
  // Since 5(a) always-on.md is held to it too: no rule number outside golden bodies.
  const outside = (r: { file: string; location: string }) => r.location !== "golden-body";
  const cites = Object.fromEntries(CITATION_KEYS.map((k) => [k, sum(leaks.map((r) => r.counts[k]))]));
  const p = pathCounts(files);
  const g = graph(files);
  const L = loads(g);
  const direct = (name: string) => L.find((l) => l.name === name)?.direct ?? 0;
  const LN = loadsNamed(g);
  const named = (name: string) => LN.find((l) => l.name === name)?.direct ?? 0;
  // The briefing's six named reads, with the topics the briefing names in them and its own references (and what they
  // name in those documents), on the named measure's reading of the briefing.
  const briefingTopics = (LN.find((l) => l.name === "briefing")?.directSet ?? [])
    .filter((t) => t.startsWith("ref:briefing/") || /^topic:(output-formatting|settings|config-resolution)\//.test(t));
  const v = opts.runValidate === false ? { ran: false, ok: false, note: "not run" } : validate();
  return {
    citations: { total: sum(Object.values(cites)) + bare, byPattern: { ...cites, bareRuleN: bare } },
    bareRuleN: bare,
    bareRuleNSkills: refs.filter((r) => r.form === "bare" && /^skills\/[^/]+\/SKILL\.md$/.test(r.file)).length,
    qualifiedRuleN: refs.filter((r) => r.form === "always-on" || r.form === "claude-md" || r.form === "spec").length,
    // The lint is strict: no rule number of any kind, another list's items included (owner, 2026-10-30).
    ruleNOutside: refs.filter((r) => outside(r)).length,
    preambleCitations: alwaysOnCitations(files).preamble,
    goldenBodyCitations: goldenBodyCitations(files),
    keptFileMentions: keptFileMentions(files),
    alwaysOnRuleCitations: alwaysOnCitations(files).rules,
    paths: {
      violations: sum(PATH_VIOLATIONS.map((k) => p.counts[k])),
      byClass: Object.fromEntries(PATH_VIOLATIONS.map((k) => [k, p.counts[k]])),
      swaps: p.counts.swap,
      frontmatter: p.counts.varFront,
      allowed: sum(["rootDoc", "brainDoc", "sibling", "siblingFile", "topicDoc", "bareUp", "working"].map((k) => p.counts[k])),
      toCheck: p.counts.otherRel,
    },
    skillLines: Object.fromEntries(skills.map((s) => [s.name, s.bodyLines])),
    overLines: skills.filter((s) => s.bodyLines > LINE_LIMIT).map((s) => s.name),
    overWords: skills.filter((s) => s.bodyWords > WORD_LIMIT).map((s) => s.name),
    listing: {
      chars: sum(skills.map((s) => [...s.name].length + [...s.description].length)),
      descriptionChars: sum(skills.map((s) => [...s.description].length)),
      outOfRange: skills.filter((s) => {
        const w = s.description.split(/\s+/).filter(Boolean).length;
        return w < LISTING.range.min || w > LISTING.range.max;
      }).length,
    },
    validate: v,
    oneHome: oneHome(files),
    hook: hookOutput(),
    words: {
      briefingNamed: sum(BRIEFING_NAMED.map((i) => g.words.get(i) ?? 0)),
      briefing: direct("briefing"),
      orientation: direct("orientation"),
      weeklyPacingReview: direct("weekly-pacing-review"),
    },
    wordsNamed: {
      briefingNamed: sum([...new Set([...BRIEFING_NAMED, ...briefingTopics])].map((i) => g.words.get(i) ?? 0)),
      briefing: named("briefing"),
      orientation: named("orientation"),
      weeklyPacingReview: named("weekly-pacing-review"),
    },
  };
}

type Counts = ReturnType<typeof counts>;

function cmp(now: number, base: number | undefined): string {
  if (base === undefined) return "";
  const d = now - base;
  return d === 0 ? "=" : d > 0 ? `+${n(d)}` : `-${n(-d)}`;
}

function namedBaseline(): Counts["wordsNamed"] | null {
  return existsSync(NAMED_BASELINE_FILE) ? (JSON.parse(readFileSync(NAMED_BASELINE_FILE, "utf8")) as { words: Counts["wordsNamed"] }).words : null;
}

export function report(c: Counts, b: Counts | null, baselineName: string): string {
  const row = (check: string, now: number | string, base: number | string | undefined, target: string, delta = "") => [check, typeof now === "number" ? n(now) : now, base === undefined ? "-" : typeof base === "number" ? n(base) : base, target, delta];
  const oh = c.oneHome;
  const rows = [
    row("Content citations in the plugin folder (SPEC §, SPEC.md, CLAUDE.md, Run N, finding #, incident dates, must not diverge, a test session, bare rule N)", c.citations.total, b?.citations.total, "the allow list only (the hook's 4); blocking", cmp(c.citations.total, b?.citations.total)),
    row("Bare `rule N`, every form (`rules 10 and 11` too) and every file (also inside the row above; the baseline counted the singular in SKILL.md files only)", c.bareRuleN, b?.bareRuleN, "0", cmp(c.bareRuleN, b?.bareRuleN)),
    row("Bare `rule N` in SKILL.md files, every form (the baseline's scope)", c.bareRuleNSkills, b?.bareRuleN, "0", cmp(c.bareRuleNSkills, b?.bareRuleN)),
    row("Qualified rule numbers: `always-on rule N`, `CLAUDE.md rule N`, `SPEC §8 rule N` (the last two also inside the citations row)", c.qualifiedRuleN, b?.qualifiedRuleN, "0 outside golden bodies (the next row, blocking)", cmp(c.qualifiedRuleN, b?.qualifiedRuleN)),
    row("Rule numbers of any kind outside golden bodies, always-on.md included since 5(a)", c.ruleNOutside, b?.ruleNOutside, "0; blocking", cmp(c.ruleNOutside, b?.ruleNOutside)),
    row("Content citations outside always-on.md, golden bodies and the kept file mentions (3b's target)", c.citations.total - c.preambleCitations - c.alwaysOnRuleCitations - c.goldenBodyCitations - c.keptFileMentions, b?.preambleCitations !== undefined && b.alwaysOnRuleCitations !== undefined ? b.citations.total - b.preambleCitations - b.alwaysOnRuleCitations - (b.goldenBodyCitations ?? 0) - (b.keptFileMentions ?? 0) : undefined, "0", ""),
    row("Kept: `CLAUDE.md` naming the file, not citing it (the hook's folder-setup check; step 0's source-repository line until 5(a))", c.keptFileMentions, b?.keptFileMentions, "kept, in the allow list", cmp(c.keptFileMentions, b?.keptFileMentions)),
    row("Frozen: content citations inside golden bodies (step 3 never edits a golden's body)", c.goldenBodyCitations, b?.goldenBodyCitations, "frozen, in the allow list", cmp(c.goldenBodyCitations, b?.goldenBodyCitations)),
    row("Content citations in always-on.md's preamble (gone in 5(a))", c.preambleCitations, b?.preambleCitations, "0; blocking", cmp(c.preambleCitations, b?.preambleCitations)),
    row("Content citations in always-on.md's rules", c.alwaysOnRuleCitations, b?.alwaysOnRuleCitations, "0; blocking", cmp(c.alwaysOnRuleCitations, b?.alwaysOnRuleCitations)),
    row("Path violations in bodies (variable forms, hard-coded chat paths, `shared/`, `../../render.py`, a reference not in its owner's folder)", c.paths.violations, b?.paths.violations, "0; blocking", cmp(c.paths.violations, b?.paths.violations)),
    row("Path: template and state forms swapped", c.paths.swaps, b?.paths.swaps, "0; blocking", cmp(c.paths.swaps, b?.paths.swaps)),
    row("Path: variable patterns in frontmatter (removed in W2e)", c.paths.frontmatter, b?.paths.frontmatter, "0", cmp(c.paths.frontmatter, b?.paths.frontmatter)),
    row(`SKILL.md bodies over ${LINE_LIMIT} lines (${c.overLines.join(", ") || "none"})`, c.overLines.length, b?.overLines.length, `not above ${OVER_LINES.ceiling}, each named with its reason in over-lines-allow.json; blocking since 6(c)`, cmp(c.overLines.length, b?.overLines.length)),
    row(`SKILL.md bodies over ${n(WORD_LIMIT)} words (${c.overWords.join(", ") || "none"})`, c.overWords.length, b?.overWords?.length, `not above ${OVER_WORDS.ceiling}, each named with its reason in over-words-allow.json; blocking since 6(d)`, cmp(c.overWords.length, b?.overWords?.length)),
    row("Listing characters, names plus descriptions (listing.json)", c.listing.chars, b?.listing.chars, `at most ${n(LISTING.ceiling)}; ${LISTING.blocking ? "blocking, the chat listing step's figure" : "report-only until the chat listing step on the final zip shows 0 dropped (6(e))"}`, cmp(c.listing.chars, b?.listing.chars)),
    row(`Descriptions outside ${LISTING.range.min} to ${LISTING.range.max} words`, c.listing.outOfRange, b?.listing.outOfRange, "0; blocking since 6(e)", cmp(c.listing.outOfRange, b?.listing.outOfRange)),
    row("Brain skills listed in chat without a description (not lintable: the cold-start chat run records it)", "chat run", "11 of 21 (Phase 1); 3 of 21 (plain chat)", "0", ""),
    row("`claude plugin validate --strict`", c.validate.ran ? (c.validate.ok ? "passes" : `fails: ${c.validate.note}`) : `not run (${c.validate.note})`, b ? (b.validate.ok ? "passes" : "fails") : undefined, "passes, inside npm test", ""),
    row("One home: anchors (one-home-anchors.json) matching in more than one plugin file", oh.multiAnchors, b?.oneHome.multiAnchors, `not above ${ONE_HOME_CEILING}, blocking; towards 0 in W2g`, cmp(oh.multiAnchors, b?.oneHome.multiAnchors)),
    row("One home: `must not diverge` sentences in the plugin folder", oh.mustNotDiverge, b?.oneHome.mustNotDiverge, "0; blocking", cmp(oh.mustNotDiverge, b?.oneHome.mustNotDiverge)),
    row(`Hook output in a brain-folder fixture, characters, the plugin path as a placeholder (the gate and the read line since 5(a); at most ${n(HOOK_LIMIT)}, blocking)`, c.hook.ran ? c.hook.chars : `not run (${c.hook.note})`, b?.hook.chars, `at most ${n(HOOK_LIMIT)}`, c.hook.ran ? cmp(c.hook.chars, b?.hook.chars) : ""),
    row("Hook output equals the marked gate spans plus the read line; carries no `${...}` variable", c.hook.ran ? `${c.hook.endsInPointer ? "yes" : "NO"}; ${c.hook.variables} variables` : "-", b ? `${b.hook.endsInPointer ? "yes" : "no"}; ${b.hook.variables} variables` : undefined, "yes; 0; blocking", ""),
  ];
  const lines = Object.entries(c.skillLines).map(([k, v]) => [k, n(v), b?.skillLines[k] === undefined ? "-" : n(b.skillLines[k]), cmp(v, b?.skillLines[k])]);
  const words = [
    ["Briefing, named reads", c.words.briefingNamed, b?.words.briefingNamed],
    ["Briefing, direct load", c.words.briefing, b?.words.briefing],
    ["Orientation, direct load", c.words.orientation, b?.words.orientation],
    ["Weekly-pacing-review, direct load", c.words.weeklyPacingReview, b?.words.weeklyPacingReview],
  ].map(([k, now, base]) => [k as string, n(now as number), base === undefined ? "-" : n(base as number), cmp(now as number, base as number | undefined)]);
  const nb = namedBaseline();
  const wordsNamed = [
    ["Briefing, named reads (and the topics the briefing names in them)", c.wordsNamed.briefingNamed, nb?.briefingNamed],
    ["Briefing, direct load", c.wordsNamed.briefing, nb?.briefing],
    ["Orientation, direct load", c.wordsNamed.orientation, nb?.orientation],
    ["Weekly-pacing-review, direct load", c.wordsNamed.weeklyPacingReview, nb?.weeklyPacingReview],
  ].map(([k, now, base]) => [k as string, n(now as number), base === undefined ? "-" : n(base as number), cmp(now as number, base as number | undefined)]);
  const byPattern = Object.entries(c.citations.byPattern).map(([k, v]) => [PATTERNS.find((p) => p.key === k)?.label ?? "bare rule N", n(v), b ? n((b.citations.byPattern as Record<string, number>)[k] ?? 0) : "-"]);
  const byClass = Object.entries(c.paths.byClass).map(([k, v]) => [k, n(v), b ? n((b.paths.byClass as Record<string, number>)[k] ?? 0) : "-"]);
  return [
    `# Part C report`,
    "",
    `Plugin folder: ${path.relative(REPO_ROOT, PLUGIN_DIR)}. Baseline: ${baselineName}. The rows marked blocking are tests in npm test (eval/part-c.test.ts, eval/one-home.test.ts, the hook test in eval/plugin-and-state.test.ts) since step 5(a); the rest report, and turn blocking at their target (W5b).`,
    "",
    mdTable(["Check", "Now", "Baseline", "Target", "Change"], rows),
    "",
    "## Content citations by pattern",
    "",
    mdTable(["Pattern", "Now", "Baseline"], byPattern),
    "",
    "## Path violations by class",
    "",
    mdTable(["Class", "Now", "Baseline"], byClass),
    "",
    `Allowed path tokens (plugin-relative and working-folder): ${n(c.paths.allowed)}${b ? ` (baseline ${n(b.paths.allowed)})` : ""}. To check by hand: ${n(c.paths.toCheck)}.`,
    "",
    "## One home, per rule",
    "",
    "Anchors are scripts/guards/one-home-anchors.json, written in 5(a) from blocks S and J and tightened in 6(a) into phrases of each rule's own sentence; an anchor that still matches elsewhere names its restatements, which become pointers in the pull request that owns each file.",
    "",
    mdTable(["Rule", "Anchors", "In more than one file", "Most files one anchor matches"], oh.rules.map((r) => [r.rule, r.anchors, r.multi, r.homes])),
    "",
    "## SKILL.md body lines",
    "",
    mdTable(["Skill", "Now", "Baseline", "Change"], lines),
    "",
    "## Words per run (tokens are counted locally: npm run audit-tokens)",
    "",
    "The read-verb measure (Phase 1's): a document counts when a read verb comes just before its name, and only the `../../<name>.md`, brain and sibling-skill forms count.",
    "",
    mdTable(["Run", "Now", "Baseline", "Change"], words),
    "",
    "The named measure (step 6): every document, topic file and reference the body names counts, whatever the verb. Its baseline is `main` at 434e3ac.",
    "",
    mdTable(["Run", "Now", "Baseline", "Change"], wordsNamed),
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const arg = (name: string) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const c = counts();
  const write = arg("--write-baseline");
  if (write) {
    writeFileSync(write, JSON.stringify(c, null, 2) + "\n");
    console.log(`Part C baseline written to ${path.relative(REPO_ROOT, write)}.`);
  } else {
    const bp = arg("--baseline") ?? DEFAULT_BASELINE;
    const b = existsSync(bp) ? (JSON.parse(readFileSync(bp, "utf8")) as Counts) : null;
    console.log(report(c, b, b ? path.relative(REPO_ROOT, bp) : "none found"));
  }
}
