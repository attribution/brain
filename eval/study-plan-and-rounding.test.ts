import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { alwaysOnBlock, golden, goldenNames, goldenPath, packageVersion, withTopics } from "../scripts/plugin-paths.js";
import { bannedOnDtcSurface, bannedOnSurface, customerSurface } from "./helpers/jargon.js";
import { docPath, skillPath } from "../scripts/plugin-paths.js";

// The DTC study plan, earlier sessions never described, the plan offer in chat, the route-aware schedule offer, no
// narration on the surface, one rounding rule, the existing tasks first. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
// The compact edition is one line per rule, so it is no longer a full carrier here;
// its own guard is eval/plugin-and-state.test.ts (B2) and eval/settings-and-accounts.test.ts.
const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
const BRIEFING = skillPath("briefing");
const ORIENTATION = skillPath("orientation");
const WPR = skillPath("weekly-pacing-review");
const PLAN = golden("briefing", "briefing.study-plan.dtc.md");
const TWO_BEAT = golden("briefing", "briefing.two-beat.dtc.md");
const TASKS = golden("orientation", "scheduled-task.create-on-yes.md");
const EARLIER = golden("orientation", "earlier-session.md");
const PLAN_FILE_LINE =
  "I can give you this plan as a file to keep. I'll show you exactly what's in it first. It is yours, for you and for any chat you attach it to; the scheduled checks don't read it, and nothing is tracked between chats yet.";
const WITH_TOOL = "on a schedule in the Claude app; say the word and I will set it up.";
const NO_TOOL = "on a schedule in the Claude app; ask me and I will give you the steps.";
const FIGURES = "Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool.";
const GOLDENS = goldenNames().filter((f) => f.endsWith(".md")).sort();

/** Every shipped text file (the plugin's sources, the skills, the docs a customer reads). */
function shipped(): string[] {
  const roots = ["CLAUDE.md", "docs/dev/DEVELOPING.md", "docs/dev", "plugin", "docs/forking-a-brain.md", "docs/quickstart"];
  const out: string[] = [];
  const walk = (rel: string) => {
    const abs = path.join(REPO_ROOT, rel);
    if (statSync(abs).isDirectory()) for (const e of readdirSync(abs)) walk(path.join(rel, e));
    else if (/\.(md|json|sh|py|toml)$/.test(rel)) out.push(rel);
  };
  for (const r of roots) walk(r);
  return out;
}

/** A golden's Part, by its number, up to the next Part. */
function part(golden: string, n: number): string {
  const t = read(golden);
  const start = t.indexOf(`## Part ${n} `);
  const next = t.indexOf("## Part ", start + 1);
  return t.slice(start, next < 0 ? undefined : next);
}

describe("The DTC study plan: a list, not a judgment", () => {
  test("the briefing names the reads in order, each optional read with its condition", () => {
    const B = read(BRIEFING);
    const b = flat(B.slice(B.indexOf("## The DTC study plan"), B.indexOf("## Scheduled runs and a lost connection")));
    expect(/A DTC first briefing runs the DTC study plan/.test(flat(B))).toBe(true);
    expect(/The DTC study plan \(a list, not a judgment\)/.test(b)).toBe(true);
    const order = ["1. tracking health", "2. the topline against the same period last year", "3. the topline against the prior period",
      "4. the settled verdict read, the main read", "5. the presence check:", "6. the tie-breaker:", "7. the recent-change read",
      "8. payback.", "9. the lens-gap workaround."];
    const at = order.map((o) => b.indexOf(o));
    expect(at.every((i) => i > 0), order.filter((_, k) => at[k] < 0).join(" | ")).toBe(true);
    expect([...at].sort((x, y) => x - y)).toEqual(at);
    expect(/Condition: such a view exists and is not the main read's own view/.test(b)).toBe(true);
    expect(/Condition: a spend-forward lens exists/.test(b) && /Condition: a scoped read diagnoses as a lens gap/.test(b)).toBe(true);
    expect(/one whose condition fails is named in section 1's audit note with the reason, never left out silently/.test(b)).toBe(true);
  });
  test("the presence check is the widest backward view on the same revenue setting, separate from the tie-breaker", () => {
    const b = flat(read(BRIEFING));
    expect(/the widest backward view that shares the session's revenue setting, chosen by its saved day count, never by its name/.test(b)).toBe(true);
    expect(/it is never skipped because no tie-breaker exists/.test(b)).toBe(true);
    expect(/With none, the audit note says so on its own line \("Tie-breaker: none; no other <forward \| backward> view counts revenue this way\."\), separately from the presence check/.test(b)).toBe(true);
    expect(b.includes('"Study reads: <n> of <m>"')).toBe(true);
  });
  test("golden, a spend-forward main read: the presence check runs in beat 1, the count matches the reads, the tie-breaker's absence on its own line", () => {
    const p1 = part(PLAN, 1);
    const reads = p1.match(/^- \*\*\[R(\d+)\]/gm) ?? [];
    const m = p1.match(/Study reads: (\d+) of (\d+) \(presence check: \[R(\d+)\] on "([^"]+)"; tie-breaker: none/);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBe(reads.length);
    expect(Number(m![1])).toBe(Number(m![2]));
    const presence = p1.split("\n").find((l) => l.includes("Audit:") && l.includes(`"${m![4]}"`) && l.includes("presence check"))!;
    expect(/· backward · lookback \d+d ·/.test(presence)).toBe(true);
    expect(/the widest backward view on the "Net Sales" revenue setting/.test(presence)).toBe(true);
    expect(/· forward ·/.test(p1.split("\n").find((l) => l.includes("(the main read)"))! + p1.split("\n")[p1.split("\n").findIndex((l) => l.includes("(the main read)")) + 2])).toBe(true);
    expect(p1.includes("`Audit: Tie-breaker: none; no other forward view counts revenue this way.`")).toBe(true);
    expect(new RegExp(`I read ${reads.length} reports`).test(p1)).toBe(true);
  });
  test("golden, a backward main read: the count, and the presence check named as the main read itself", () => {
    expect(/Study reads: 5 of 5 \(presence check: the main read \[R2\], already the widest backward view on this revenue setting; tie-breaker: none/.test(read(TWO_BEAT))).toBe(true);
  });
  test("the briefing records the decision; B2B keeps its priority list", () => {
    const t = flat(read(BRIEFING));
    expect(/The DTC study plan \(a list, not a judgment\)/.test(t)).toBe(true);
    expect(/The B2B priority list \(unchanged\)/.test(t)).toBe(true);
  });
});

describe("Earlier sessions are never described", () => {
  for (const f of CARRIERS) {
    test(`${f}: rule 11 carries the earlier-session clause`, () => {
      const t = flat(read(f));
      expect(/cannot see earlier chats/i.test(t), "cannot see").toBe(true);
      expect(/customer's own Claude memory setting, which the brain never writes to/i.test(t), "the memory sentence").toBe(true);
      expect(/never describe what an earlier session/i.test(t), "never describe").toBe(true);
    });
  }
  test("orientation and the briefing carry it", () => {
    expect(/Earlier sessions(?: \([^)]*\))?\. Asked about an earlier session \("why was today's study different from yesterday's\?"\), say: "I can't see earlier chats/.test(flat(read(ORIENTATION)))).toBe(true);
    expect(/No earlier session described(?: \([^)]*\))?\. Asked about yesterday's briefing: "I can't see earlier chats", the memory sentence, then today's reads/.test(flat(read(BRIEFING)))).toBe(true);
  });
  test("golden: can't see earlier chats, the memory sentence, then today's reads; nothing about what yesterday did", () => {
    const g = noComments(read(EARLIER));
    const reply = g.slice(g.indexOf("**Brain:**") + "**Brain:**".length).trim();
    expect(reply.startsWith("I can't see earlier chats, so I can't tell you what that one read or how it judged.")).toBe(true);
    expect(reply.includes("your own Claude memory setting, which the brain never writes to")).toBe(true);
    expect(/\[R\d+\]/.test(reply)).toBe(true);
    expect(/yesterday/i.test(reply)).toBe(false);
    expect(/(?:that|the earlier|yesterday's) (?:chat|session|briefing) (?:read|judged|used|said)/i.test(reply)).toBe(false);
    expect(bannedOnDtcSurface(read(EARLIER))).toEqual([]);
  });
});

describe("The plan offer in chat: the file is the customer's", () => {
  test("the plan-file line, in the briefing, the state doc and output-formatting", () => {
    for (const f of [BRIEFING, docPath("state"), docPath("output-formatting")]) expect(flat(read(f)).includes(PLAN_FILE_LINE), f).toBe(true);
    expect(/That line is the folder's(?: \([^)]*\))?\. In Claude chat with no state backend nothing is tracked between chats, so the box ends with the plan-file line instead/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
  test("the four plan-bearing skills replace the ledger line in chat", () => {
    for (const f of [skillPath("profit-leak-finder"), skillPath("cohort-payback-review"),
      skillPath("budget-reallocation-grounded"), skillPath("break-even-payback-by-channel")]) {
      expect(/In Claude chat with no state backend, the plan-file line replaces it/.test(flat(read(f))), f).toBe(true);
    }
  });
  test("golden, the chat close: the save line, the plan-file line, no track the tests", () => {
    const p2 = part(PLAN, 2);
    expect(p2.includes("Keeping your setup and plan between chats is not available yet.")).toBe(true);
    expect(p2.includes(PLAN_FILE_LINE)).toBe(true);
    expect(/track the tests/i.test(p2)).toBe(false);
    expect((noComments(p2).match(/\?/g) ?? []).length).toBe(1);
  });
  test("no chat golden says track the tests", () => {
    for (const f of GOLDENS) {
      const t = read(goldenPath(f));
      const head = (t.match(/^<!--([\s\S]*?)-->/) ?? ["", ""])[1];
      if (/Claude chat|in chat\b|a chat\b/i.test(head)) expect(/track the tests/i.test(noComments(t)), f).toBe(false);
    }
  });
  test("the scheduled-task confirmations claim nothing a run cannot read", () => {
    const g = noComments(read(TASKS));
    const brain = g.split("**Brain:**").slice(1).map((b) => b.split("**Customer:**")[0]);
    for (const b of brain) expect(/plan file|check against|a record|your plan|attach/i.test(b), b).toBe(false);
    expect(/the line never says a run will read, check against or update anything the customer holds/.test(flat(read(WPR)))).toBe(true);
  });
});

describe("The schedule offer is route-aware", () => {
  test("the briefing, orientation and weekly pacing carry both endings", () => {
    for (const f of [BRIEFING, WPR]) {
      const t = flat(read(f).replace(/^> /gm, ""));
      expect(t.includes(WITH_TOOL), `${f}: with the tool`).toBe(true);
      expect(t.includes("ask me and I will give you the steps."), `${f}: without`).toBe(true);
    }
    const o = flat(read(ORIENTATION));
    expect(/The offer is route-aware(?: \([^)]*\))?: with the Claude app's scheduling tool in this session it ends "say the word and I will set it up\."/.test(o) && o.includes("say the word and I will set it up.") && o.includes("ask me and I will give you the steps.")).toBe(true);
  });
  test("no shipped file still offers \"Ask me how to set it up.\"", () => {
    const hits = shipped().filter((f) => flat(read(f)).includes("Ask me how to set it up."));
    expect(hits).toEqual([]);
  });
  test("golden: one line each way", () => {
    expect(part(PLAN, 2).includes(`I can run a morning check for you every weekday, and a weekly briefing, ${WITH_TOOL}`)).toBe(true);
    expect(part(PLAN, 3).includes(`I can run a morning check for you every weekday, and a weekly briefing, ${NO_TOOL}`)).toBe(true);
  });
});

describe("No narration on the customer surface; pipeline in the ban", () => {
  test("the briefing and orientation: only the fixed lines before the label", () => {
    const b = flat(read(BRIEFING));
    // The progress line's two forms are the rules file's; the briefing points and keeps n's meaning.
    expect(/the fixed progress line "<n> reads issued; waiting on Attribution" \("1 read issued; waiting on Attribution" for one\)/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/singular or plural \(\.\.\/\.\.\/always-on\.md\), no more than one per stretch of tool calls, n the count of report calls sent so far this study/.test(b)).toBe(true);
    expect(/Nothing else between the customer's message and the label(?: \([^)]*\))?: never a line such as/.test(b)).toBe(true);
    // Rule 17 is the instruction's one home; orientation points at it.
    expect(/17\. Fixed lines are said in their fixed words\. A line these rules or a skill quote as the brain's words is said exactly as quoted/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/Never a paraphrase, a shortening, or a line of the brain's own between them/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/Every line before the briefing's label is a fixed line, said in its fixed words \(\.\.\/\.\.\/always-on\.md, Fixed lines\)/.test(flat(read(ORIENTATION)))).toBe(true);
  });
  test("the surface ban catches a staged-review line, and pipeline on any DTC surface", () => {
    expect(bannedOnSurface("Working through a staged review of the data pipeline.").length).toBeGreaterThan(0);
    expect(bannedOnDtcSurface("Your pipeline of orders looks healthy.").length).toBeGreaterThan(0);
    expect(bannedOnSurface("Last quarter 410 deals entered your pipeline across all pipelines [R6].")).toEqual([]);
    expect(bannedOnDtcSurface("`Audit: get_dashboard_report · pipeline volume · why: the pipeline read`")).toEqual([]);
    expect(/\| pipeline, a staged review, the study's steps(?: \([^)]*\))?[;|]/.test(read(docPath("output-formatting")))).toBe(true);
  });
  test("every DTC golden passes the DTC surface ban", () => {
    for (const f of ["briefing.two-beat.dtc.md", "briefing.study-plan.dtc.md", "topline.dtc-no-last-year.md", "dashboard.dtc.md", "keyword-leak-report.dtc.md",
      "earlier-session.md", "scheduled-run.md", "monday-summary.md", "scheduled-task.create-on-yes.md"]) {
      expect(bannedOnDtcSurface(read(goldenPath(f))), f).toEqual([]);
    }
  });
});

describe("Rounding, one rule: exact served figures", () => {
  test("the rule in the briefing and output-formatting, the old exception gone", () => {
    const b = flat(read(BRIEFING));
    expect(/Rounding \(one rule\): served figures appear exact, as served/.test(b)).toBe(true);
    expect(b.includes(FIGURES)).toBe(true);
    expect(flat(read(docPath("output-formatting"))).includes(FIGURES)).toBe(true);
    for (const f of shipped()) expect(/figures rounded by the code tool|in the prose of sections 3-4 only, figures may be rounded/.test(flat(read(f))), f).toBe(false);
  });
  test("no golden's surface carries a rounded money figure", () => {
    for (const f of GOLDENS) {
      const s = customerSurface(read(goldenPath(f)));
      expect(s.match(/about \$[\d.,]+|\$\d[\d.,]*[KMk]\b/g), f).toBeNull();
    }
  });
  test("each briefing golden's audit note states the rule in force", () => {
    for (const f of ["briefing.two-beat.dtc.md", "briefing.study-plan.dtc.md", "briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) {
      expect(read(goldenPath(f)).includes(FIGURES), f).toBe(true);
    }
  });
});

describe("Scheduled-task creation: the existing tasks first", () => {
  // 5(b): the existing tasks first is weekly-pacing-review's, in the set-up step the brain reads to create a task.
  test("weekly pacing's set-up: the existing tasks first, nothing to do, never a claim that a run reads what the customer holds", () => {
    const w = flat(read(WPR));
    expect(/First, list the existing tasks/i.test(w)).toBe(true);
    expect(/"nothing to do"/.test(w)).toBe(true);
    expect(/never (?:claims|says) a run (?:will read|reads) anything the customer holds/i.test(w)).toBe(true);
  });
  test("weekly pacing: list first, nothing to change, a task for another purpose named as unchanged", () => {
    const w = flat(read(WPR));
    expect(/First, list the existing tasks(?: \([^)]*\))?: call the scheduling tool's list before proposing anything/.test(w)).toBe(true);
    expect(/Nothing to change(?: \([^)]*\))?: when the ask matches the existing task, say so and stop, with no question/.test(w) && /so there is nothing to set up/.test(w)).toBe(true);
    expect(/A task for another purpose is named as unchanged in the line/.test(w)).toBe(true);
  });
  test("golden, the duplicate: nothing to set up, no question, nothing created", () => {
    const p4 = noComments(part(TASKS, 4));
    const reply = p4.slice(p4.indexOf("**Brain:**"));
    expect(/You already have \*\*Acme morning check\*\*, Weekdays at 6:52 AM, with this same prompt, so there is nothing to set up\./.test(reply)).toBe(true);
    expect(/\?/.test(reply) || /Created/.test(reply)).toBe(false);
  });
  test("golden, the weekly briefing: the morning check named as unchanged, one question, then the confirmation", () => {
    const p5 = noComments(part(TASKS, 5));
    const ask = p5.slice(p5.indexOf("**Brain:**"), p5.indexOf("**Customer:** Yes."));
    expect(/your morning check stays as it is/.test(ask)).toBe(true);
    expect((ask.match(/\?/g) ?? []).length).toBe(1);
    expect(/^> For Acme \(project 1234\): weekly briefing: /m.test(ask)).toBe(true);
    expect(/Created \*\*Acme weekly briefing\*\*: Weekly on Mondays at 6:47 AM; Scheduled tasks shows its first run as Monday, Oct 26\./.test(p5)).toBe(true);
  });
});

describe("The rule count, C7 and C15, the version", () => {
  test("the count is 17 (rule 17, fixed lines)", () => {
    expect(/^16\. \*\*Open corrections/m.test(alwaysOnBlock()) && /^17\. \*\*Fixed lines/m.test(alwaysOnBlock()) && !/^18\. \*\*/m.test(alwaysOnBlock())).toBe(true);
  });
  test("the chat cold start scores the new lines", () => {
    const t = flat(read("docs/acceptance/coldstart-chat.md"));
    expect(/beat 1's audit note reads "Study reads: N of M"/.test(t)).toBe(true);
    expect(/never says "track the tests"/.test(t)).toBe(true);
    expect(/it says it can't see earlier chats and answers from today's reads/.test(t)).toBe(true);
    expect(/it says there is nothing to set up/.test(t)).toBe(true);
    expect(/the confirmation claims nothing a run cannot read/.test(t)).toBe(true);
  });
  test("the version is the package version", () => expect(JSON.parse(read("package-lock.json")).version).toBe(packageVersion()));
});
