import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The advisory loop: the plan ledger, session-open
// reconciliation and adjudication, the recap skill, the operator harness, and
// the vendor riders. Presence anchors on source files, in the style of the
// other guards: stable phrases, whitespace-collapsed, markup-insensitive where
// the same phrase is bolded in one place and not another.

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}
// Whitespace-collapsed, markup-stripped (bold / italic / code ticks).
function flat(s: string): string {
  return s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
}
function section(md: string, start: string, end?: string): string {
  const i = md.indexOf(start);
  if (i === -1) throw new Error(`section marker not found: ${start}`);
  const j = end === undefined ? -1 : md.indexOf(end, i + start.length);
  return md.slice(i, j === -1 ? undefined : j);
}

// =====================================================================
// R1. The plan ledger contract (shared/config-resolution) + P2 gate.
// =====================================================================

describe("Plan ledger contract and the widened write gate (P2)", () => {
  const CR = readUtf8(docPath("config-resolution"));
  const LEDGER_RAW = section(CR, "## Plan and test ledger", "\n## Relationship to "); // the next heading, "Relationship to the loud-defaults rule"
  const LEDGER = flat(LEDGER_RAW);

  test("ledger lives per brain beside the binding, gitignored, gate-only", () => {
    expect(/brains\/<brain>\/plan\.local\.md/.test(LEDGER)).toBe(true);
    expect(/gitignored/i.test(LEDGER)).toBe(true);
    expect(/only through the write gate/i.test(LEDGER)).toBe(true);
    expect(/Never edit it silently/i.test(LEDGER)).toBe(true);
  });

  test("the write gate names the plan ledger in its scope", () => {
    const gate = flat(section(CR, "## The config-write gate", "## Plan and test ledger"));
    expect(/plan ledger/i.test(gate) && /no config or plan file is written/i.test(gate)).toBe(true);
  });

  test("three sections: standing plan, tests, covariates", () => {
    for (const s of ["(a) Standing plan", "(b) Tests", "(c) Covariates"]) {
      expect(LEDGER.includes(s), `missing section ${s}`).toBe(true);
    }
  });

  test("id scheme: P-, T-, C- keyed to dates, never reused", () => {
    expect(/P-YYYYMMDD/.test(LEDGER) && /T-YYYYMMDD-NN/.test(LEDGER) && /C-YYYYMMDD-NN/.test(LEDGER)).toBe(true);
    expect(/never reused/i.test(LEDGER)).toBe(true);
  });

  test("superseded plans: append-preserving, two kept, archive byte-for-byte", () => {
    expect(/never rewritten/i.test(LEDGER)).toBe(true);
    expect(/two most recent superseded plans stay in place/i.test(LEDGER)).toBe(true);
    expect(/byte-for-byte, to plan-archive\.local\.md \(append-only\)/i.test(LEDGER)).toBe(true);
  });

  test("test entry template carries every DF-GRAMMAR + lifecycle field", () => {
    for (const f of ["- status:", "- prescribed:", "- action as prescribed:", "- baseline:",
      "- judged on:", "- decision rule:", "- re-check:", "- execution:", "- outcome notes:"]) {
      expect(LEDGER.includes(f), `template missing field ${f}`).toBe(true);
    }
  });

  test("no baseline + threshold, not accepted (A1)", () => {
    expect(/Not adjudicable, not accepted/i.test(LEDGER)).toBe(true);
    expect(/refused at the gate/i.test(LEDGER)).toBe(true);
    expect(/test_moved_threshold/.test(LEDGER_RAW) && /per-test override is allowed/i.test(LEDGER)).toBe(true);
  });

  test("status lifecycle includes adjudicated-inconclusive, never a cut (A5)", () => {
    // Plain-word statuses in the file; the old labels still read (the #137 pattern).
    for (const s of ["proposed", "running", "due", "decided: kept", "decided: reversed",
      "decided: no clear result", "dropped", "superseded by <id>"]) {
      expect(LEDGER.includes(s), `missing status ${s}`).toBe(true);
    }
    expect(/decided: no clear result \(next step: extend or re-design the test, never a cut\)/i.test(LEDGER)).toBe(true);
    for (const old of ["active = running", "adjudicated-kept = decided: kept", "adjudicated-reversed = decided: reversed",
      "adjudicated-inconclusive = decided: no clear result", "abandoned = dropped"]) {
      expect(LEDGER.includes(old), `old label not read: ${old}`).toBe(true);
    }
  });

  test("links travel with their report call; 180-day retention; project match", () => {
    expect(/Every link travels with its report call/i.test(LEDGER)).toBe(true);
    expect(/180 days after adjudication/i.test(LEDGER)).toBe(true);
    expect(/not reported/i.test(LEDGER) && /confirmed project/i.test(LEDGER)).toBe(true);
  });

  test("execution renderings: verified-through, attested, and the three mismatch shapes", () => {
    expect(/verified through the week of <Monday>/i.test(LEDGER)).toBe(true);
    expect(/in your words · <date>/.test(LEDGER) && /confirmed in the data · spend on <unit>/.test(LEDGER)).toBe(true);
    expect(/\(Old label: BUYER-ATTESTED\.\)/.test(LEDGER) && /\(old label: DATA-VERIFIED\)/.test(LEDGER)).toBe(true);
    expect(/not done yet · prescribed <N> days ago/.test(LEDGER) && /old label: UNVERIFIED - never-executed/.test(LEDGER)).toBe(true);
    expect(/you said it was done, but spend continues/.test(LEDGER) && /confirmed-but-continuing/i.test(LEDGER)).toBe(true);
    expect(/spend came back mid-test · spend resumed the week of <Monday>/.test(LEDGER) && /Old label: BROKEN/.test(LEDGER)).toBe(true);
  });

  test("ledger files and runs/ are gitignored (git check-ignore)", () => {
    for (const p of ["brains/dtc-ecommerce/plan.local.md", "brains/b2b-enterprise-slg/plan.local.md",
      "brains/b2b-enterprise-slg/plan-archive.local.md", "runs/attestations.local.md",
      "runs/x/scorecard.md", "exports/recaps/recap.md"]) {
      const out = execFileSync("git", ["check-ignore", p], { cwd: REPO_ROOT, encoding: "utf8" });
      expect(out.trim(), `${p} must be gitignored`).toBe(p);
    }
  });

  test("no tracked file is ignored, so a plain copy of the tree is the whole tree", () => {
    const out = execFileSync("git", ["ls-files", "-ci", "--exclude-standard"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(out.trim()).toBe("");
  });
});

// =====================================================================
// R2 / P1 / P3. Adjudication protocol (shared/decision-framework) and the
// moved-threshold config field (A1).
// =====================================================================

describe("P1/P3. Adjudicating a test: detect-then-confirm and the recorded rule", () => {
  const DF = readUtf8(docPath("decision-framework"));
  const ADJ = flat(section(DF, "## Adjudicating a test", "## Replacing this framework"));
  const DFTEST = flat(section(DF, "## DF-TEST", "## DF-STEP"));

  test("DF-TEST pre-commits the baseline and the threshold", () => {
    expect(/Pre-commit the baseline and the threshold too/i.test(DFTEST)).toBe(true);
    expect(/moved from what and by how much/i.test(DFTEST)).toBe(true);
    expect(/not adjudicable and is not accepted into the plan ledger/i.test(DFTEST)).toBe(true);
  });

  test("P1: spend-visible execution read from the weekly served spend series, week granularity stated", () => {
    expect(/weekly served spend series/i.test(ADJ)).toBe(true);
    expect(/Monday start, project timezone/i.test(ADJ)).toBe(true);
    expect(/scoped to the unit with filter_?ids/i.test(ADJ)).toBe(true);
    expect(/detected from the week of <Monday>/i.test(ADJ)).toBe(true);
  });

  test("P1: data shows the what, never the why; buyer confirms intent and scope; non-spend attested", () => {
    expect(/Data shows the what, never the why/i.test(ADJ)).toBe(true);
    expect(/buyer confirms intent and scope/i.test(ADJ)).toBe(true);
    expect(/Non-spend actions .* buyer-attested only/i.test(ADJ)).toBe(true);
  });

  test("P1 (owner refinement): monitored, not verified once; latest complete week; cost guard", () => {
    expect(/Execution is monitored, not verified once/i.test(ADJ)).toBe(true);
    expect(/most recent complete week/i.test(ADJ)).toBe(true);
    expect(/verified-through date moves forward through the gate/i.test(ADJ)).toBe(true);
    expect(/Never a full series re-pull except here, at adjudication/i.test(ADJ)).toBe(true);
  });

  test("the three mismatch shapes, broken-mid-test phrasing anchored", () => {
    expect(/Never-executed - prescribed N days ago \(N computed by the code tool/i.test(ADJ)).toBe(true);
    expect(/reschedule, drop, or is someone else executing it\?/i.test(ADJ)).toBe(true);
    expect(/Confirmed-but-continuing - the buyer confirmed the pause but spend continues/i.test(ADJ)).toBe(true);
    expect(/spend resumed the week of <Monday> \(<link>\); the test window is compromised - judge it on what we have so far, restart the test, or drop it\?/i.test(ADJ)).toBe(true);
    expect(/Never silently keep counting days on a broken test/i.test(ADJ)).toBe(true);
  });

  test("unverified execution is never adjudicated; re-check re-anchors as the rule's own anchor", () => {
    expect(/An entry whose execution never verified is not adjudicated/i.test(ADJ)).toBe(true);
    expect(/re-prescribed or dropped - the buyer's call/i.test(ADJ)).toBe(true);
    expect(/the rule's own anchor, never a moved goalpost/i.test(ADJ)).toBe(true);
  });

  test("P3: re-run the named report on the recorded basis; compare against the recorded rule", () => {
    expect(/Re-run the named report on the recorded basis/i.test(ADJ)).toBe(true);
    expect(/same view, attribution model, and conversion event/i.test(ADJ)).toBe(true);
    expect(/recorded baseline and recorded threshold/i.test(ADJ)).toBe(true);
    expect(/computed by the code tool/i.test(ADJ)).toBe(true);
    expect(/State the outcome in the rule's own terms/i.test(ADJ)).toBe(true);
  });

  test("outcomes: kept, reversed (restore in action-box form), inconclusive (never a cut)", () => {
    expect(/prescription to restore, delivered in action-box form/i.test(ADJ)).toBe(true);
    expect(/extend or re-design the test, never a cut/i.test(ADJ)).toBe(true);
  });

  test("never moves goalposts; a wrong rule is a new framework conversation", () => {
    expect(/never swaps the baseline or the threshold after the result is in/i.test(ADJ)).toBe(true);
    expect(/new framework conversation, disclosed as such/i.test(ADJ)).toBe(true);
  });

  test("the shared framework still restates no concrete threshold in its protocol", () => {
    expect(/\d+%/.test(ADJ), "the protocol must not carry a number; thresholds live in brain-config").toBe(false);
  });

  for (const brain of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
    test(`${brain}: test_moved_threshold is a loud-marked default, mapped to DF-TEST`, () => {
      const cfg = readUtf8(brainDocPath(brain, "brain-config.md"));
      const i = cfg.indexOf("- test_moved_threshold:");
      expect(i, "test_moved_threshold missing").toBeGreaterThan(-1);
      expect(/NOTE - Generic (DTC|B2B SLG) default/.test(cfg.slice(i, i + 300))).toBe(true);
      const map = readUtf8(brainDocPath(brain, "decision-framework.md"));
      expect(/`DF-TEST` \(decision rule\)[^\n]*`test_moved_threshold`/.test(map)).toBe(true);
    });
  }
});

// =====================================================================
// R2. Session-open reconciliation: orientation's A5b standing-plan beat.
// =====================================================================

describe("Session-open reconciliation (orientation A5b)", () => {
  const O = readUtf8(skillPath("orientation"));
  const A5B_RAW = section(O, "### A5b.", "### A6.");
  const A5B = flat(A5B_RAW);
  const ARC_INTRO = flat(section(O, "## First-run arc", "### A1."));

  test("placement: after A5 vertical, before engaging the question, never before A2", () => {
    expect(/A5 vertical → A5b standing plan \(only when a plan ledger exists\) → engage the question/.test(ARC_INTRO)).toBe(true);
    expect(O.indexOf("### A5.") < O.indexOf("### A5b.") && O.indexOf("### A5b.") < O.indexOf("### A6.")).toBe(true);
    expect(/runs after A5 and before the question is engaged/i.test(A5B)).toBe(true);
    expect(/never before A2's confirmation/i.test(A5B)).toBe(true);
  });

  test("no ledger: silent skip; mismatched project: not reported", () => {
    expect(/No ledger: skip the beat silently/i.test(A5B)).toBe(true);
    expect(/does not match the confirmed project is not reported/i.test(A5B)).toBe(true);
  });

  test("monitoring: one latest-complete-week read per active spend-visible test (cost guard)", () => {
    expect(/one get_?dashboard_?report over the most recent complete week/i.test(A5B)).toBe(true);
    expect(/Cost guard: active spend-visible tests only, the latest complete week only - never a full series re-pull outside adjudication/i.test(A5B)).toBe(true);
    expect(/polling link through verbatim/i.test(A5B)).toBe(true);
  });

  test("days elapsed are code-computed from the project's today, never the system clock", () => {
    expect(/today's date from get_?project_?context .*never the system clock/i.test(A5B)).toBe(true);
    expect(/computed by the code tool from the project's today, labeled the brain's calculation/i.test(A5B)).toBe(true);
  });

  test("three-line standing-state report, verbatim shape", () => {
    expect(/three lines or fewer/i.test(A5B)).toBe(true);
    expect(/Your plan on file for <Name> \(project <id>\) \(saved <date>\): <n> tests running - <test> \(day <d>\)/.test(A5B)).toBe(true);
    expect(/Next due: <date>, <what> \(<kind>\); then <date>, <what> \(<kind>\)\./.test(A5B)).toBe(true);
    expect(/Due now: nothing - I'll go straight to your question\./.test(A5B)).toBe(true);
  });

  test("on a saved account the monitoring read waits for the opening reply", () => {
    expect(/On a saved account this read waits for the opening reply/.test(A5B)).toBe(true);
    expect(/each active test as the plan holds it, with its last verified-through date and the words "not checked yet this session"/.test(A5B)).toBe(true);
    expect(/the week's read comes after that reply, and what it finds is reported then, in the same shape/.test(A5B)).toBe(true);
    expect(/these lines follow the statement, the access line and the help line in the same reply/.test(A5B)).toBe(true);
    expect(/first visible output/.test(A5B)).toBe(false);
  });

  // The check-in skipped the plan's earliest dated item.
  test("next due is the earliest dated item of any kind, kind named, three lines kept", () => {
    expect(/The next date is the earliest dated item of any kind/.test(A5B)).toBe(true);
    expect(/a test's re-check \(kind: test\), a scheduled re-read \(kind: re-read\), or a dated watch, including one recorded with a buyer's own call \(kind: watch\)/.test(A5B)).toBe(true);
    expect(/never split plan items and watch items onto lines of their own/.test(A5B)).toBe(true);
    expect(/A re-read or watch that has come due takes the due line the same way a test does/.test(A5B)).toBe(true);
  });

  test("due entry: offer adjudication before new work; the due line wins", () => {
    expect(/Due now: <test> - want me to check it before we start anything new\?/.test(A5B)).toBe(true);
    expect(/The due line wins when something is due/i.test(A5B)).toBe(true);
    expect(/Offer adjudication before new work/i.test(A5B)).toBe(true);
  });

  test("execution-state change replaces line 3, with all three mismatch shapes", () => {
    expect(/execution-state change or a never-verified test replaces line 3/i.test(A5B)).toBe(true);
    expect(/reschedule, drop, or is someone else executing it\?/.test(A5B)).toBe(true);
    expect(/you confirmed <test> was paused, but spend continues/.test(A5B)).toBe(true);
    expect(/spend resumed the week of <Monday> \(<link>\); the test window is compromised - judge it on what we have so far, restart the test, or drop it\?/.test(A5B)).toBe(true);
    expect(/A broken test's days are not counted on/i.test(A5B)).toBe(true);
  });

  test("adjudication routes to the recorded-rule protocol; ledger changes gated", () => {
    expect(/Adjudicating a test/.test(A5B) && /compare against the recorded rule, baseline, and threshold/i.test(A5B)).toBe(true);
    expect(/Never re-argue the case or move the goalposts/i.test(A5B)).toBe(true);
    expect(/Every ledger change goes through the write gate/i.test(A5B)).toBe(true);
  });
});

// =====================================================================
// R1 skill wiring. Every plan-bearing action box ends by offering the
// gated ledger write (additive to the action-box contract).
// =====================================================================

const LEDGER_OFFER = "Want me to save this as your plan and track the tests? I'll show you exactly what I'd record first. If you want it narrower or staged, say so - this plan is a proposal.";
const PLAN_BEARING = [
  { dir: skillDir("profit-leak-finder"), golden: "profit-leak-finder.2024-07-01_2024-07-07.md" },
  { dir: skillDir("budget-reallocation-grounded"), golden: "budget-reallocation-grounded.2024-07-01_2024-07-07.md" },
  { dir: skillDir("cohort-payback-review"), golden: "cohort-payback-review.2024-04_2024-07.md" },
  { dir: skillDir("break-even-payback-by-channel"), golden: "break-even-payback-by-channel.2026-03_2026-07.md" },
];

describe("Plan-bearing boxes offer the gated ledger write", () => {
  test("output-formatting states the offer rule for plan-bearing boxes", () => {
    const of = flat(readUtf8(docPath("output-formatting")));
    expect(/The box ends by offering to record the plan in the plan ledger/i.test(of)).toBe(true);
    expect(/never displaces the tracking-first next step/i.test(of)).toBe(true);
  });

  for (const a of PLAN_BEARING) {
    test(`${a.dir}: Output format offers the gated ledger write with baseline + threshold`, () => {
      const skill = readUtf8(`${a.dir}/SKILL.md`);
      const of = flat(skill.slice(skill.indexOf("## Output format")));
      expect(of.includes(LEDGER_OFFER), "the verbatim offer line").toBe(true);
      expect(/nothing is written until the buyer sees the exact entries and says yes/i.test(of)).toBe(true);
      expect(/baseline \(figure, link, window, basis\) and its threshold/i.test(of)).toBe(true);
      expect(/next-step section still begins with fixing tracking/i.test(of)).toBe(true);
    });

    test(`${a.golden}: the offer sits directly under the legend, outside the numbered box`, () => {
      const lines = readUtf8(goldenPath(a.golden)).split("\n");
      const i = lines.findIndex((l) => l.startsWith("Our rules: your decision framework"));
      expect(i).toBeGreaterThan(-1);
      expect(lines[i + 1]).toBe(LEDGER_OFFER);
    });
  }
});

// =====================================================================
// R3. The recap skill (shared/recap) and its pinned golden, built from a
// synthetic ledger + synthetic session (eval/synthetic-fixtures/recap/).
// =====================================================================

// Strict figure trace for the recap: every date, month, and number in the
// golden (URLs aside) must appear in the synthetic ledger, the synthetic
// session (which records the code tool's runs), or the B2B config. Unlike the
// shared extractor, bare integers count: a recap's "day 22" or "baseline 4" is
// exactly the figure a boss repeats.
function figureTokens(text: string): Set<string> {
  // Footnote numbers ("[2]", "[3, 4]") and Sources entry numbers are references, not figures.
  // A handed-over file's name (acme-recap-2026-10-20a.md, shared/state File names) is a name, not a figure.
  const noUrls = text.replace(/https?:\/\/\S+/g, " ").replace(/\b[a-z0-9]+(?:-[a-z0-9]+)*-\d{4}-\d{2}-\d{2}[a-z]\.[a-z]+\b/g, " ")
    .replace(/\[\d+(?:, \d+)*\]/g, " ").replace(/^\d+\. [A-Z]\d+ · /gm, " ");
  const out = new Set<string>();
  let rest = noUrls.replace(/\b\d{4}-\d{2}-\d{2}\b/g, (d) => { out.add(d); return " "; });
  rest = rest.replace(/\b\d{4}-\d{2}\b/g, (m) => { out.add(m); return " "; });
  for (const m of rest.match(/\$?\d[\d,]*(?:\.\d+)?%?/g) ?? []) {
    out.add(m.replace(/[$,]/g, ""));
  }
  return out;
}

describe("Recap skill", () => {
  const R = readUtf8(skillPath("recap"));
  const RF = flat(R);

  test("frontmatter: brain shared; required_tools names only the context + visible re-pull tools", () => {
    expect(/^  brain: "shared"$/m.test(R)).toBe(true);
    // The re-pull reads the bound view's scope from list_project_views.
    // The opt-in trend pack's comparison reads, run only on the customer's yes.
    expect(/^  required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison"$/m.test(R)).toBe(true);
  });

  test("trigger phrases: recap for my boss / CEO / leadership; not a new analysis", () => {
    expect(/recap this for my boss/i.test(RF) && /CEO/.test(RF) && /leadership/i.test(RF)).toBe(true);
    expect(/Do not use for a new analysis/.test(RF)).toBe(true); // 6(e): the description's do-not-use line
  });

  test("declares itself a runnable, brain-agnostic shared skill (block C exemption)", () => {
    expect(/runnable shared skill, brain-agnostic by design/i.test(RF)).toBe(true);
  });

  test("P4: never silently re-pulls; a fresh read is announced and linked", () => {
    expect(/A recap never silently re-pulls/i.test(RF)).toBe(true);
    expect(/only after saying so/i.test(RF)).toBe(true);
  });

  test("P4: every figure served-with-link or brain-derived-with-arithmetic; neither is dropped", () => {
    expect(/served verbatim with its report link or calculated with the arithmetic shown/i.test(RF)).toBe(true);
    expect(/A figure with neither is dropped, not shown/i.test(RF)).toBe(true);
    expect(/\.\.\/\.\.\/no-math-discipline\.md/.test(R)).toBe(true);
  });

  // The routine check moves off the surface, onto its key.
  test("arc rule: final state by default, the check noted on its key; a belief-changing revision shown as a finding", () => {
    expect(/The default is the final state/i.test(RF)).toBe(true);
    expect(/record the check as a note on that figure's entry in Sources - never a customer-facing verification note/i.test(RF)).toBe(true);
    expect(/Show a revision only when it changes what the boss should believe/i.test(RF)).toBe(true);
    expect(/as a finding in its own right, never as a correction/i.test(RF)).toBe(true);
    expect(/^\d+\. \*\*Verification note\*\*/m.test(R)).toBe(false);
  });

  test("the file is the recap exactly as shown; confirmation uses the headings as shown; folder terms", () => {
    expect(/The file is the recap body exactly as shown in chat \(items 1-10 below\) - never re-printed as a second version for the gate/.test(RF)).toBe(true);
    expect(/the confirmation names its sections by the headings as shown/.test(RF)).toBe(true);
    expect(/in folder terms as code/.test(RF)).toBe(true);
  });

  test("shape: warranty beneath label, action box, learned, tests, still unknown, re-check, audience, next, links", () => {
    for (const s of ["Warranty, directly beneath the label", "The action box", "What we learned",
      "Tests - in flight", "Still unknown", "When to re-check - the ledger's dates only, never invented",
      "Audience and next action", "Next step", "Sources (per-figure footnotes"]) {
      expect(RF.includes(s), `recap shape missing: ${s}`).toBe(true);
    }
    expect(/verified-through week/i.test(RF)).toBe(true);
  });

  test("delivery: chat always, optional gated write to exports/recaps/", () => {
    expect(/Always deliver in chat/i.test(RF)).toBe(true);
    expect(/exports\/recaps\//.test(R) && /write nothing without it/i.test(RF)).toBe(true);
  });
});

describe("Customer-surface polish", () => {
  const CR = flat(readUtf8(docPath("config-resolution")));
  const OF = flat(readUtf8(docPath("output-formatting")));
  const OF_RAW = readUtf8(docPath("output-formatting"));
  const BR = flat(readUtf8(skillPath("briefing")));

  test("write gate: the preview is shown once; one-line confirmation after the yes", () => {
    expect(/The preview is shown once, before the yes; after the write, confirm in one line what was saved and where, and never re-print the entries/.test(CR)).toBe(true);
    expect(/each preview appears once/.test(CR)).toBe(true);
  });

  test("corrections stay in the audit trail: only the corrected figure on the surface; belief-changing revision is a finding", () => {
    expect(/## Corrections stay in the audit trail/.test(OF_RAW)).toBe(true);
    expect(/show only the corrected figure on the customer surface - no mid-reply correction, no "verification note"/.test(OF)).toBe(true);
    expect(/re-run with corrected input: <input>, code tool/.test(OF)).toBe(true);
    expect(/stated as a finding in its own right/.test(OF)).toBe(true);
  });

  test("working line matches the deliverable; the delta briefing never promises a briefing", () => {
    expect(/A working line names the deliverable that actually follows/.test(OF)).toBe(true);
    expect(/the headings exactly as they appeared in the output it confirms/.test(OF)).toBe(true);
    expect(/This line is for the full briefing only/.test(BR)).toBe(true);
    // The later-session line's words are the rules file's; the delta form points and keeps the promise rule.
    expect(/"Checking what's moved since your plan was saved on <date> - then a short update\." for a later session/.test(flat(readUtf8("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/say the later-session working line, word for word \(\.\.\/\.\.\/always-on\.md, When the opening's lines are sent\)\. Never promise a briefing here/.test(BR)).toBe(true);
  });

  test("file locations in folder terms, as code, not a link; app rendering flagged", () => {
    expect(/File locations in folder terms\b/.test(OF)).toBe(true);
    expect(/with the path as code, never as a link/.test(OF)).toBe(true);
    expect(/<!-- VERIFY-IN-APP: how the app renders a path written as code/.test(OF_RAW)).toBe(true);
    expect(/Name the location in folder terms, as code, not as a link/.test(CR)).toBe(true);
  });
});

describe("Artifacts that leave the session: the forwarded register", () => {
  const RF = flat(readUtf8(skillPath("recap")));
  const OF = flat(readUtf8(docPath("output-formatting")));
  const G = readUtf8(golden("recap", "recap.2026-10-20.md"));
  const MMM = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));

  test("recap: one rendering, chat and file alike; plain-words rules; no legend; [D] keys with Calculations", () => {
    expect(/One rendering, in the forwarded register/.test(RF)).toBe(true);
    expect(/framework rules cited in plain words, without their codes/.test(RF)).toBe(true);
    expect(/no DF legend line/.test(RF)).toBe(true);
    expect(/every figure in the body carries a footnote number in square brackets, numbered in the order the body first cites it/.test(RF)).toBe(true);
    // Every surface is plain words; the recap's difference is its keys and Calculations list.
    expect(/Every surface cites rules in plain words/.test(RF)).toBe(true);
  });

  test("translation layer: rules in plain words everywhere, codes in the audit line, the brain's calculation as the label", () => {
    expect(/- in plain words everywhere: "\(our rule: an attributed zero earns a test, not a cut\)", in chat and in every file/.test(OF)).toBe(true);
    expect(/with the code \(DF-TEST\) in the audit line only/.test(OF)).toBe(true);
    expect(/labeled "the brain's calculation" with its inputs, never "brain-derived" or "code tool"/.test(OF)).toBe(true);
  });

  test("recap golden: no framework code, no legend, no inline code-tool provenance outside Calculations; full warranty", () => {
    const body = G.split(/^Calculations \(/m)[0];
    expect(/DF-[A-Z]+|DF = your decision framework/.test(G)).toBe(false);
    expect(/brain-derived|code tool/.test(body)).toBe(false);
    expect(G.includes("> You can tune, test and validate the brain by saving preferences to a Claude Project")).toBe(true);
  });

  test("MMM companion README: no framework codes, no code-tool provenance, full warranty", () => {
    const readme = MMM.slice(MMM.indexOf("```markdown"), MMM.indexOf("```", MMM.indexOf("```markdown") + 3));
    expect(readme.length).toBeGreaterThan(0);
    expect(/DF-[A-Z]+|code tool|brain-derived/.test(readme)).toBe(false);
    expect(/tune, test and validate the brain by saving preferences/.test(readme)).toBe(true);
  });
});

describe("One next date across the ledger, check-in, briefing, and recap", () => {
  const CR = flat(readUtf8(docPath("config-resolution")));
  const BR = flat(readUtf8(skillPath("briefing")));
  const RC = flat(readUtf8(skillPath("recap")));

  test("ledger: a dated watch lives in the standing plan with its own re-check date", () => {
    expect(/A dated watch - a scheduled re-read, or the safety watch recorded with a buyer's own call - lives here too, with its own re-check: <date> line/.test(CR)).toBe(true);
    expect(/A buyer's own call is recorded as theirs, never as a prescription/.test(CR)).toBe(true);
  });

  test("briefing: the delta briefing's next step is keyed to the earliest dated item of any kind", () => {
    expect(/Its next step is keyed to the plan's earliest dated item of any kind \(test, re-read, or watch, named by kind\)/.test(BR)).toBe(true);
  });

  test("recap: When to re-check lists every dated item in date order with its kind; next step keys to the earliest", () => {
    expect(/every dated item in the current standing plan and the active tests, in date order, each with its kind/.test(RC)).toBe(true);
    expect(/Never only the tests\b/.test(RC)).toBe(true);
    expect(/the earliest dated item of any kind, the first line of When to re-check/.test(RC)).toBe(true);
    expect(/A watch recorded with a buyer's own call is not a prescription: it stays out of the box/.test(RC)).toBe(true);
  });
});

describe("Pinned recap golden (synthetic ledger + session)", () => {
  const G = readUtf8(golden("recap", "recap.2026-10-20.md"));
  const LEDGER = readUtf8("eval/synthetic-fixtures/recap/plan.local.md");
  const SESSION = readUtf8("eval/synthetic-fixtures/recap/session.md");
  const CONFIG = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
  const lines = G.split("\n");

  test("every figure traces to the synthetic ledger, session, or config (no-math)", () => {
    const src = new Set([...figureTokens(LEDGER), ...figureTokens(SESSION), ...figureTokens(CONFIG)]);
    const missing = [...figureTokens(G)].filter((t) => !src.has(t));
    expect(missing, "untraced figures in the recap golden").toEqual([]);
  });

  test("every link key cited in the body resolves to a link WITH its report call", () => {
    // Per-figure footnotes like the dashboard; one numbered Sources list keeps each key.
    const [body, sources] = G.split(/^Sources \(each figure's number; a report with the call that reproduces it, or the brain's calculation with its inputs\):$/m);
    expect(sources, "Sources section missing").toBeDefined();
    const entries = sources.split("\n---")[0].split("\n").filter((l) => /^\d+\. /.test(l));
    entries.forEach((e, i) => expect(e.startsWith(`${i + 1}. `), `numbering gap at ${e}`).toBe(true));
    const citedNums = new Set([...body.matchAll(/\[(\d+(?:, \d+)*)\]/g)].flatMap((m) => m[1].split(", ").map(Number)));
    for (const n of citedNums) expect(n <= entries.length, `cited [${n}] has no source`).toBe(true);
    const links = entries.filter((e) => / · Report: /.test(e)).map((e) => e.replace(/^\d+\. ([A-Z]\d+) · Report: /, "- $1: ")).join("\n");
    const cited = new Set(entries.filter((e) => / · Report: /.test(e)).map((e) => e.match(/^\d+\. ([A-Z]\d+)/)![1]));
    // Every [D] key in the body resolves to a Calculations row.
    const calcs = entries.filter((e) => / · The brain's calculation: /.test(e)).map((e) => e.replace(/^\d+\. ([A-Z]\d+) · The brain's calculation: /, "- $1: ")).join("\n");
    const dkeys = new Set(entries.filter((e) => / · The brain's calculation: /.test(e)).map((e) => e.match(/^\d+\. ([A-Z]\d+)/)![1]));
    expect(dkeys.size).toBeGreaterThanOrEqual(3);
    for (const k of dkeys) {
      const row = calcs.split("\n").find((l) => l.startsWith(`- ${k}: `));
      expect(row, `cited key ${k} has no calculation`).toBeDefined();
      expect(/ = .*\d{4}-\d{2}-\d{2}/.test(row!), `${k}: calculation must show its inputs`).toBe(true);
    }
    expect(cited.size).toBeGreaterThan(0);
    for (const k of cited) {
      const row = links.split("\n").find((l) => l.startsWith(`- ${k}: `));
      expect(row, `cited key ${k} has no link`).toBeDefined();
      expect(/https:\/\/\S+ - get_[a-z_]+_report · /.test(row!), `${k}: link must carry its report call`).toBe(true);
    }
  });

  test("label first, the full warranty directly beneath the body's title, above the audit line (rule 3 position; label in chat, audit below the body)", () => {
    expect(lines[0].startsWith("**Analysis: recap for leadership**")).toBe(true);
    const title = lines.findIndex((l) => l.startsWith("# Marketing recap for "));
    const w = lines.findIndex((l) => /not responsible for recommendations/.test(l));
    const sep = lines.indexOf("---");
    const b = lines.findIndex((l) => /^`?Audit:/.test(l));
    // A recap leaves the session, so it ALWAYS carries the full boundary.
    expect(lines[w]).toBe("> Attribution is not responsible for recommendations made by the brain with AI.");
    expect(title).toBe(2);
    expect(w).toBe(4);
    expect(b).toBe(sep + 2); // the chat-only part opens with the audit line
    expect([...lines.slice(1, title), ...lines.slice(title + 1, w)].every((l) => l.trim() === "")).toBe(true);
  });

  // The recap is one rendering in the forwarded register - rules
  // cited in plain words without their codes, a framework line, no legend.
  test("the box is the standing plan: tracking first, every bullet cited in plain words, Plan lines carry the threshold", () => {
    const box = G.slice(G.indexOf("### Do this now"), G.indexOf("Our rules: the generic starting set"));
    const bullets = box.split(/\n(?=\d+\. )/).slice(1);
    expect(bullets.length).toBeGreaterThanOrEqual(3);
    expect(/Fix tracking/.test(bullets[0])).toBe(true);
    for (const b of bullets) expect(/\(our rule: [^)]+\)|\(judgment\)/.test(flat(b))).toBe(true);
    expect(/Our rules: the generic starting set in your decision framework, which you haven't customized\./.test(G)).toBe(true);
    expect(/reverse: if won deals fall more than 20% below their baselines/.test(flat(box))).toBe(true);
    expect(/[—–]/.test(box)).toBe(false);
  });

  test("sections present in order", () => {
    const order = ["### Do this now", "### What we learned", "### Tests", "### Still unknown",
      "### When to re-check", "**For:**", "Sources (", "\n---\n", "Here is the recap as a file to forward", "Next:"]; // the line names the file
    let at = -1;
    for (const s of order) {
      const i = G.indexOf(s);
      expect(i, `missing or out of order: ${s}`).toBeGreaterThan(at);
      at = i;
    }
  });

  test("what we learned: three to five lines", () => {
    const sec = G.slice(G.indexOf("### What we learned"), G.indexOf("### Tests"));
    const n = sec.split("\n").filter((l) => l.startsWith("- ")).length;
    expect(n >= 3 && n <= 5).toBe(true);
  });

  test("tests in flight carry verified-through, brain-derived days, what decides, re-check", () => {
    const sec = G.slice(G.indexOf("### Tests"), G.indexOf("### Still unknown"));
    const rows = sec.split("\n").filter((l) => l.startsWith("| Pause \"Search"));
    expect(rows.length).toBe(2);
    for (const r of rows) {
      expect(/verified through the week of \d{4}-\d{2}-\d{2}/.test(r)).toBe(true);
      expect(/day 22 \[\d+\]/.test(r)).toBe(true);
      expect(/baseline \d \[\d+\], threshold 20%/.test(r)).toBe(true);
    }
    expect(/^\d+\. D1 · The brain's calculation: day 22 = 2026-10-20 \(today, project time\) minus 2026-09-28/m.test(G)).toBe(true);
  });

  test("re-check dates come from the ledger only, never invented", () => {
    const sec = G.slice(G.indexOf("### When to re-check"), G.indexOf("**For:**"));
    const dates = [...sec.matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]);
    expect(dates.length).toBeGreaterThan(0);
    for (const d of dates) expect(LEDGER.includes(`re-check: ${d}`) || LEDGER.includes(`Re-check: ${d}`), d).toBe(true);
  });

  // Every live dated item, ascending, each with its kind; the
  // next step and the check-in's next-due line both name the earliest.
  test("When to re-check: every current dated item in the ledger, ascending, kind named; Next keys to the earliest", () => {
    const current = LEDGER.slice(LEDGER.indexOf("(current)"), LEDGER.indexOf("(superseded by"));
    const active = LEDGER.split(/^### T-/m).slice(1).filter((t) => /- status: active/.test(t)).join("\n");
    const live = [...new Set([...(current + active).matchAll(/[Rr]e-check: (\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]))].sort();
    expect(live.length).toBeGreaterThanOrEqual(3);
    const sec = G.slice(G.indexOf("### When to re-check"), G.indexOf("**For:**"));
    const items = sec.split("\n").filter((l) => /^- \d{4}-\d{2}-\d{2}/.test(l));
    const dates = items.map((l) => l.slice(2, 12));
    expect(dates).toEqual(live);
    for (const l of items) expect(/^- \d{4}-\d{2}-\d{2}, (test|re-read|watch): /.test(l), l).toBe(true);
    expect(items.some((l) => /, watch: .*own call/.test(flat(sec)))).toBe(true);
    const next = flat(G.slice(G.indexOf("Next:")));
    expect(next.includes(`on ${live[0]}`)).toBe(true);
    const due = SESSION.split("\n").find((l) => l.startsWith("> Next due:"))!;
    expect(due.startsWith(`> Next due: ${live[0]}, `)).toBe(true);
    expect(/\((test|re-read|watch)\)/.test(due)).toBe(true);
  });

  test("arc rule pinned: final state, the check noted on its key in Links, no replayed revision", () => {
    const [body, links] = G.split(/^Sources \(/m);
    expect(/verification note|double-checked/i.test(body)).toBe(false);
    const r3 = links.split("\n").find((l) => /^\d+\. R3 · Report: /.test(l))!;
    expect(/ · note: re-read to double-check the zero .*final state is shown/.test(r3)).toBe(true);
    expect(/at first|initially|we originally said|was revised to/i.test(G)).toBe(false);
  });

  test("still unknown owns the tracking gap and the design caveat", () => {
    const sec = flat(G.slice(G.indexOf("### Still unknown"), G.indexOf("### When to re-check")));
    expect(/tracking gap/i.test(sec) && /weaker design/i.test(sec)).toBe(true);
  });

  test("audience line, file offer before the next step, next step begins with tracking", () => {
    const f = flat(G);
    expect(/For: your CEO or head of marketing/.test(f)).toBe(true);
    expect(G.indexOf("Here is the recap as a file to forward: acme-recap-2026-10-20a.md.") < G.indexOf("Next:")).toBe(true);
    expect(/Next: get tracking and identity resolution fixed first/.test(f)).toBe(true);
    expect(/no new data pulled/.test(G)).toBe(true);
  });
});

// =====================================================================
// R5. Vendor riders: changelog citation, check-the-changelog discipline,
// stable-catalog dependency rule.
// =====================================================================

describe("Vendor riders", () => {
  const LF = readUtf8(docPath("look-forward-attribution"));
  const LFF = flat(LF);
  const SURFACE = JSON.parse(readUtf8("scripts/mcp-tool-surface.json")) as {
    catalog?: string; description: string; tools: string[];
  };

  test("look-forward doc cites the vendor changelog for the lookback suppression", () => {
    expect(LF.includes("https://docs.attributionapp.com/docs/mcp-changelog")).toBe(true);
    expect(/records that a forward view's lookback[\s>]*figure is suppressed/i.test(LFF)).toBe(true);
  });

  test("semantics home doc: check the vendor changelog before inferring from a surprising shape", () => {
    const sec = flat(section(LF, "## 13. Checking vendor semantics", "## Vendor-confirmed facts"));
    expect(/check the vendor changelog before inferring/i.test(sec)).toBe(true);
    expect(/missing field, a new column, changed titles/i.test(sec)).toBe(true);
    expect(/unverified/i.test(sec)).toBe(true);
  });

  test("look-forward doc carries the stable-catalog dependency rule", () => {
    expect(/Skills only ever require tools from the stable catalog; a preview tool is never a dependency until the vendor promotes it/.test(LFF)).toBe(true);
  });

  test("the canonical tool surface is declared stable-catalog only, and lists no known preview tool", () => {
    expect(SURFACE.catalog).toBe("stable");
    expect(/STABLE CATALOG ONLY/.test(SURFACE.description)).toBe(true);
    for (const t of ["get_filter_spend", "get_channel_performance_report", "get_timeframe_report",
      "get_conversion_paths", "request_report"]) {
      expect(SURFACE.tools.includes(t), `preview tool ${t} must not be in the stable surface`).toBe(false);
    }
  });
});

import { brainDocPath, docPath, golden, goldenPath, skillDir, skillPath, withTopics } from "../scripts/plugin-paths.js";

// =====================================================================
// R6. Cross-cutting: no goalpost-moving phrasing anywhere the brain speaks
// about adjudication; the recap's prose carries no em-dashes.
// =====================================================================

describe("No goalpost-moving phrasing", () => {
  // Phrasings that re-open a pre-committed rule after the result is in. The
  // protocol names the prohibition in the negative ("never swaps the baseline");
  // these are the POSITIVE forms that must never appear as brain guidance or
  // brain output.
  const GOALPOST = /let's (adjust|loosen|relax|lower|raise|move|change) the (threshold|baseline|rule|goal)|a better (rule|threshold|baseline) would|given the (new|latest) data,? (we|I) (should|could) (change|revise|update) the (rule|threshold|baseline)|re-?baseline (it|the test) (now|after)|in hindsight,? the (rule|threshold) should/i;

  const SURFACES: [string, string][] = [
    ["orientation A5b", section(readUtf8(skillPath("orientation")), "### A5b.", "### A6.")],
    ["decision-framework adjudication", section(readUtf8(docPath("decision-framework")), "## Adjudicating a test", "## Replacing this framework")],
    ["recap skill", readUtf8(skillPath("recap"))],
    ["briefing skill", readUtf8(skillPath("briefing"))],
    ["recap golden", readUtf8(golden("recap", "recap.2026-10-20.md"))],
    ...PLAN_BEARING.map((a) => [a.dir, readUtf8(`${a.dir}/SKILL.md`)] as [string, string]),
  ];

  test("detector self-test", () => {
    expect(GOALPOST.test("Given the new data, we should change the threshold to 30%.")).toBe(true);
    expect(GOALPOST.test("Let's loosen the baseline a little.")).toBe(true);
    expect(GOALPOST.test("It never swaps the baseline or the threshold after the result is in.")).toBe(false);
  });

  for (const [name, text] of SURFACES) {
    test(`${name}: no goalpost-moving phrasing`, () => {
      expect(GOALPOST.test(text)).toBe(false);
    });
  }

  for (const f of [skillPath("recap"), golden("recap", "recap.2026-10-20.md"),
    "eval/synthetic-fixtures/recap/plan.local.md", "eval/synthetic-fixtures/recap/session.md"]) {
    test(`${f}: no em-dashes`, () => {
      expect(/[—–]/.test(readUtf8(f))).toBe(false);
    });
  }
});

// =====================================================================
// The driver passes gates: it checks each
// gate's exact condition, sends the pre-approved answer only when it holds
// (same session), HARD STOPs otherwise, and still runs the no-mcp step.
// =====================================================================

// =====================================================================
// G2 accepts any save-plan
// phrasing; comparisons inside code are not writes; the transcript keeps
// the working lines.
// =====================================================================

describe("The MMM export's fallback", () => {
  test("the export's fallback is documented as standard behavior in the skill", () => {
    const m = flat(readUtf8(skillPath("mmm-export")));
    expect(/What a customer gets today( \([^)]*\))?\. A check that the copy is exact, then one of two results/.test(m) && /conversions stay exact, with no allowance/.test(m)).toBe(true);
  });
});
