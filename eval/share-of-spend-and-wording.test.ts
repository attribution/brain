import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface, customerSurface } from "./helpers/jargon.js";
import { combinedStepShare, crossWindowShareSums, REFUSAL, stepCapSentence, type ShareItem } from "./helpers/step-cap.js";
import { closeQuestionMarks, duplicateWrites, labelBeforeRead, repeatedLabels, turnFlags, scopedLinksWithoutNote } from "./helpers/turn-checks.js";
import { docPath, golden, goldenNames, goldenPath, skillPath, withTopics } from "../scripts/plugin-paths.js";

// A share of spend on one window, one question per beat, the exact ban, the credit rule in plain words, the recap label
// once, day-precise dating, scoped-read links, one write per file. Everything named here is synthetic; the failing
// cases carry invented names and figures.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

describe("A share of spend is on one window and one denominator", () => {
  const F = JSON.parse(read("eval/synthetic-fixtures/step-cap/mixed-windows.json")) as { cap: number; items: ShareItem[]; one_window: ShareItem[] };

  test("the fixture: one 90-day share and two 30-day shares produce the refusal and no summed percentage", () => {
    const r = combinedStepShare(F.items);
    expect(r.ok).toBe(false);
    const sentence = stepCapSentence(F.items, F.cap);
    expect(sentence.includes(REFUSAL)).toBe(true);
    expect(REFUSAL).toBe("these shares are on different windows and cannot be added");
    // The naive sum of the three shares, at any precision the brain might print, never appears.
    const naive = F.items.reduce((a, i) => a + (100 * i.spend) / i.denominator.value, 0);
    for (const dp of [0, 1, 2]) expect(new RegExp(`(?<![\\d.])${naive.toFixed(dp).replace(".", "\\.")}%`).test(sentence), naive.toFixed(dp)).toBe(false);
    expect(/Together these tests move/.test(sentence)).toBe(false);
    expect(crossWindowShareSums(sentence)).toEqual([]);
  });

  test("re-read on one window, the combined share is computed once, with its window and denominator named", () => {
    const r = combinedStepShare(F.one_window);
    expect(r.ok).toBe(true);
    const sentence = stepCapSentence(F.one_window, F.cap);
    expect(/^Together these tests move 5\.4% of total spend, 2026-09-08 to 2026-10-07 \(the brain's calculation\), under the 25% cap/.test(sentence), sentence).toBe(true);
  });

  test("the driver's sweep catches a cross-window sum in the briefing and in the recap's Sources line", () => {
    const briefing = "Every test in both plans together moves 5.35% of spend (the brain's calculation: the six keywords' 0.75% of 90-day spend + Meta broad's 3.12% + the ad group's 1.48% of 30-day spend).";
    const recap = "7. D7 · The brain's calculation: 5.35% = 0.75% (420.00 ÷ 56,000.00 total spend over 90 days, [5]) + 3.12% (780.00 ÷ 25,000.00, [1]) + 1.48% (370.00 ÷ 25,000.00, [1]); the shares come from windows of different length and are added as an approximate check against the cap";
    expect(crossWindowShareSums(briefing)).toHaveLength(1);
    expect(crossWindowShareSums(recap)).toHaveLength(1);
    // A Plan line with a date sum and a threshold is not a share sum.
    expect(crossWindowShareSums("**Plan** - judge by: total orders · re-check: 2026-11-20 (the brain's calculation: 2026-10-14 + 30-day test + 7 days to settle) · reverse: if orders fall more than 20% below about 585, turn it back on.")).toEqual([]);
  });

  test("the rule lives in DF-STEP, the no-math doc, the briefing, the keyword report, the recap and the plan file", () => {
    expect(/One window, one denominator(?: \([^)]*\))?\. A share of spend checked against the cap is computed by the code tool on one window and one denominator/.test(flat(read(docPath("decision-framework"))))).toBe(true);
    expect(/Shares on different windows never add(?: \([^)]*\))?: a share of spend is computed on one window and one denominator/.test(flat(read(docPath("no-math-discipline"))))).toBe(true);
    const B = flat(read(skillPath("briefing")));
    expect(/on one window and one denominator, both named; never summed across windows(?:\*\*)?(?: \(#164\))?/.test(B) && /One window per share(?: \([^)]*\))?\. Every share checked against the cap names its window and its denominator/.test(B)).toBe(true);
    expect(/Never add this report's share to a share from another window/.test(flat(read(skillPath("keyword-leak-report"))))).toBe(true);
    expect(/The step-cap share is swept too(?: \([^)]*\))?: a share of spend the recap carries/.test(flat(read(skillPath("recap"))))).toBe(true);
    expect(/A cap check names one window(?: \([^)]*\))?\. An entry's audit: line that records the step-cap check/.test(flat(read(docPath("config-resolution"))))).toBe(true);
    for (const f of [read(docPath("decision-framework")), read(skillPath("recap")), read(skillPath("keyword-leak-report"))]) {
      expect(flat(f).includes(REFUSAL)).toBe(true);
    }
  });

  test("no golden adds shares across windows", () => {
    for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
      expect(crossWindowShareSums(read(goldenPath(f))), f).toEqual([]);
    }
  });
});

describe("Beat 1 close: one question per beat", () => {
  test("every golden close carries its heading's question mark only", () => {
    for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
      expect(closeQuestionMarks(read(goldenPath(f))), f).toEqual([]);
    }
  });
  test("failing case: a close with questions in its prompts", () => {
    const failing = `## Before I plan, can you tell me these?\n1. **What each line is for.** Do any of these run for awareness rather than store sales: "Search - Brand"?\n2. **The spend changes above.** For each of the two, was it you, and why?\n\nOr just say "go on".`;
    expect(closeQuestionMarks(failing)).toHaveLength(2);
    expect(/Each prompt is a statement ending in a period, never a question(?: \([^)]*\))?: "Which of these run for awareness/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
});

describe("'Orders' worth' only inside the explainer; the ban is exact", () => {
  test("the two banned uses are caught", () => {
    expect(bannedOnSurface("In September, 4.8% of orders arrived with no source (the brain's calculation: 24.333 of 511 orders' worth of credit [R1]).").join(" ")).toMatch(/orders' worth/);
    expect(bannedOnSurface("reverse: if total orders fall more than 20% below the baseline of 607 orders' worth (Sep 8 to Oct 7, [R4]), restore both lines.").join(" ")).toMatch(/orders' worth/);
  });
  test("the two false positives are not", () => {
    expect(bannedOnSurface("Because channels share credit for each order, counts can be fractional: 2.3 orders means about 2 orders' worth of credit.")).toEqual([]);
    expect(bannedOnSurface("- **[R11]** [Open this read in Attribution](https://app.example.com/r?dashboard_report_id=abc) · [Open part 2 in Attribution](https://app.example.com/r?dashboard_report_id=def)")).toEqual([]);
  });
  test("output formatting names the plain forms", () => {
    expect(/a share's inputs read "24\.333 of 511 orders", and a Plan line's baseline reads "a baseline of about 607 orders"/.test(read(docPath("output-formatting")))).toBe(true);
  });
});

describe("The credit rule in plain words in the setup preview", () => {
  const G = read(golden("orientation", "setup-preview.md"));
  test("the golden says what the rule does and names the model in its audit line only", () => {
    expect(/- How credit is shared: credit shared evenly across the touches that led to the order/.test(G)).toBe(true);
    expect(/\blinear\b/.test(customerSurface(G))).toBe(false);
    expect(/^`Audit: setup file · model linear/m.test(G)).toBe(true);
    expect(bannedOnSurface(G.slice(G.indexOf("**Brain:**")))).toEqual([]);
  });
  test("failing case: a preview line that names the model", () => {
    expect(bannedOnSurface("- How credit is shared: linear, across every touch in the 365 days before each order").join(" ")).toMatch(/linear/);
    expect(/The credit rule in plain words(?: \([^)]*\))?: the preview line says what the rule does/.test(flat(read(docPath("config-resolution"))))).toBe(true);
  });
});

describe("The recap label once, after the skill is read", () => {
  const stream = (evs: object[]) => evs.map((c) => JSON.stringify({ type: "assistant", message: { content: [c] } }));
  test("failing cases: a label printed twice; a label before the read", () => {
    expect(repeatedLabels("> **Analysis: recap for leadership** (from your saved plan)\n...\n> **Analysis: recap for leadership** (from your saved plan)")).toHaveLength(1);
    expect(labelBeforeRead(stream([{ type: "text", text: "> **Analysis: recap for leadership**" }, { type: "tool_use", name: "Read", input: { file_path: "/x/.claude/skills/recap/SKILL.md" } }]))).toHaveLength(1);
    expect(labelBeforeRead(stream([{ type: "tool_use", name: "Read", input: { file_path: "/x/.claude/skills/recap/SKILL.md" } }, { type: "text", text: "> **Analysis: recap for leadership**" }]))).toEqual([]);
    expect(repeatedLabels("> **Analysis: your marketing briefing for Acme (project 1234)**\n> **Analysis: your marketing briefing for Acme (project 1234), continued**")).toEqual([]);
  });
  test("the recap skill and output formatting say it", () => {
    expect(/Emitted once(?: \([^)]*\))?: the label is printed once, in the reply that carries the recap, after this SKILL\.md was read/.test(flat(read(skillPath("recap"))))).toBe(true);
    expect(/Labels are printed once(?: \([^)]*\))?\. An analysis label appears once per output, after its SKILL\.md was read/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
});

describe("Dating precision: to the day in beat 2, on its own cap; no math notation on the surface", () => {
  test("the briefing narrows to the day and never spends beat 1's allowance in beat 2", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/Narrow to the day(?: \([^)]*\))?[.:]/.test(B) && /inside the same 6-per-line cap/.test(B)).toBe(true);
    expect(/Beat 2's dating reads run on this route's own cap, never on beat 1's dating allowance/.test(B)).toBe(true);
    expect(/it is beat 1's only: beat 2's dating reads run on the comparison route's own cap/.test(B)).toBe(true);
  });
  test("the expression is banned on the surface and kept in the audit line", () => {
    expect(bannedOnSurface("That's a 174% change (the brain's calculation: |2,957.06 − 1,080.88| ÷ 1,080.88).").join(" ")).toMatch(/math notation/);
    expect(bannedOnSurface("`Audit: change = |2,957.06 − 1,080.88| ÷ 1,080.88 = 174%, perl`")).toEqual([]);
    expect(/No math notation on the surface for a change(?: \([^)]*\))?\. A spend or revenue change reads as its two ends with its periods/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
  test("the two-beat golden: beat 2's dating note, day precision, and the scoped-read link notes", () => {
    const G = read(golden("briefing", "briefing.two-beat.dtc.md"));
    expect(/`Audit: Dating reads, beat 2: 3 \(at most 6 per line, 2 lines\); beat 1's allowance not used here\.`/.test(G)).toBe(true);
    expect(/stepped up on Oct 1/.test(G)).toBe(true);
    expect(scopedLinksWithoutNote(G)).toEqual([]);
    expect((G.match(/\(opens the full report; this read was scoped to "[^"]+"\)/g) ?? []).length).toBe(2);
    expect(bannedOnSurface(G)).toEqual([]);
  });
});

describe("A scoped read's link says it opens the full report", () => {
  test("output formatting carries the rule", () => {
    expect(/A scoped read's link opens the full report(?: \([^)]*\))?\. A getdashboardcomparison call scoped to a channel, campaign or keyword returns the same report links as the unscoped call/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
  test("failing case: a scoped comparison's links without the note", () => {
    const failing = "- **[R8] Meta narrow campaign, week of Sep 30 against week of Sep 23**\n  [Open this read in Attribution](https://app.example.com/r?id=1)\n  [Open part 2 in Attribution](https://app.example.com/r?id=2)\n  `Audit: get_dashboard_comparison · \"Net Revenue\" (5678) · A 2026-09-30→10-06 vs B 2026-09-23→09-29 · scope filter_group_ids [111]`";
    expect(scopedLinksWithoutNote(failing)).toHaveLength(2);
  });
});

describe("One write per file per yes", () => {
  test("failing case: the same file written twice with the same content", () => {
    const w = (content: string) => JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name: "Write", input: { file_path: "/x/brains/dtc-ecommerce/brain-config.local.md", content } }] } });
    expect(duplicateWrites([w("a"), w("a")])).toHaveLength(1);
    expect(duplicateWrites([w("a"), w("b")])).toEqual([]);
    expect(/Write each file once(?: \([^)]*\))?\. One yes, one write per file\./.test(flat(read(docPath("config-resolution"))))).toBe(true);
  });
  test("the turn flags pass a clean turn", () => {
    expect(turnFlags("All clear.", [])).toEqual([]);
  });
});

describe("The briefing and the first-time purchasers report", () => {
  test("the briefing never calls the first-time purchasers report on its own", () => {
    expect(/Never the first-time purchasers report(?: \([^)]*\))?: the study never calls getfirsttimepurchasersreport on its own/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
});

describe("Maintainer work in the source repository: no briefing offer", () => {
  const ANCHOR = /The source repository(?: \(Run ?15c[^)]*\))?:/;
  test("rule 10 amended in place in every statement, the count unchanged", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(ANCHOR.test(t), f).toBe(true);
      expect(/maintainer\.local\.md/.test(t) && /no briefing offer/.test(t), f).toBe(true);
    }
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      expect(/the identity confirm still runs before any Attribution read in the session/i.test(flat(read(f))), f).toBe(true);
    }
  });
  test("the marker is gitignored and never tracked, so a clone or a customer folder never has it", () => {
    expect(/^\/maintainer\.local\.md$/m.test(read(".gitignore"))).toBe(true);
    const tracked = execFileSync("git", ["ls-files", "maintainer.local.md"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(tracked.trim()).toBe("");
  });
  test("the golden: a maintainer-style first message gets a maintainer answer and no briefing offer", () => {
    const G = read(golden("orientation", "first-contact.maintainer.md"));
    const [maint, named] = G.split(/^---$/m);
    const reply = maint.slice(maint.indexOf("**Brain"));
    expect(/briefing/i.test(reply)).toBe(false);
    expect(/right account|\(project \d+\)|signed in as/i.test(reply)).toBe(false);
    expect(/get_project_context/.test(reply)).toBe(false);
    expect(/Is that the right account|is this the right account/i.test(named) && /give you a briefing/.test(named)).toBe(true);
  });
});
