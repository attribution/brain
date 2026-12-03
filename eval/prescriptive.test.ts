/**
 * The prescriptive layer (SPEC §17).
 *
 * R1: shared decision framework + per-brain overrides + swap contract.
 * R2: the decision-rule grammar.
 * R3: plan-bearing action boxes in the four verdict-bearing skills.
 * R4: handoffs (profit-leak -> reallocation; payback losers -> experiment).
 * R5: the MMM-ready export skill.
 *
 * These check source files and pinned goldens, not runtime output (the §12
 * pattern).
 */

import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync as mkdirSyncFs, readFileSync as readFs } from "node:fs";
import os from "node:os";
import { planBatches, wholeFileFingerprint, readBack, HEADER, weekCsv, COMMAND_BUDGET, rereadCommand, type ExportWeek, type FileConstants } from "./helpers/export-batches.js";
import { copyCheck, rereadMismatches, roundingDisclosure, type WeekCopy } from "./helpers/copy-check.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  validateFramework,
  validateOverrides,
  REQUIRED_SECTION_IDS,
} from "../scripts/validate-framework.js";
import { untracedTokens } from "./helpers/number-extractor.js";
import { placeSegments } from "./helpers/test-eligibility.js";
import { brainDocPath, docPath, golden, goldenNames, goldenPath, PLUGIN_REL, skillDir, skillPath, withTopics } from "../scripts/plugin-paths.js";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readUtf8 = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/\s+/g, " ");

const DF_PATH = docPath("decision-framework");
const BRAINS = ["dtc-ecommerce", "b2b-enterprise-slg"] as const;

// =====================================================================
// R1 - the shared decision framework (the generic default)
// =====================================================================

describe("Shared decision framework", () => {
  const DF = readUtf8(DF_PATH);
  const DF_FLAT = flat(DF.replace(/^>\s?/gm, ""));

  test("provenance: codified common practice, not vendor-confirmed, authority = readable + replaceable", () => {
    expect(/Provenance/.test(DF)).toBe(true);
    expect(/codified common practice/i.test(DF_FLAT)).toBe(true);
    expect(/not\*\* vendor-confirmed|not vendor-confirmed/i.test(DF_FLAT)).toBe(true);
    expect(/authority is that \*\*the buyer can read it and replace it\*\*/i.test(DF_FLAT),
      "must state its authority is that the buyer can read and replace it").toBe(true);
  });

  for (const id of REQUIRED_SECTION_IDS) {
    test(`section ${id} present as a stable heading`, () => {
      expect(new RegExp(`^## ${id} - `, "m").test(DF), `missing "## ${id} - <title>"`).toBe(true);
    });
  }

  test("the shared core passes its own swap contract", () => {
    const r = validateFramework(DF);
    expect(r.problems).toEqual([]);
  });

  test("DF-LADDER: attributed evidence tops out at experiment; an attributed zero earns a pause-test", () => {
    expect(/highest rung attributed evidence can reach/i.test(DF_FLAT)).toBe(true);
    expect(/attributed zero above the floor lands here: it earns a pause-test, not a cut/i.test(DF_FLAT)).toBe(true);
  });

  test("DF-LADDER: cut/scale needs an adjudicated experiment or a completed drill-down", () => {
    expect(/adjudicated experiment/i.test(DF_FLAT)).toBe(true);
    expect(/completed drill-down/i.test(DF_FLAT)).toBe(true);
    expect(/basis check, next-touch reassignment, cohort immaturity, and tracking/i.test(DF_FLAT)).toBe(true);
  });

  test("DF-LADDER: existing labels map onto rungs, not replaced (recommend-cut -> experiment)", () => {
    expect(/labels map onto the ladder; they are not replaced/i.test(DF_FLAT)).toBe(true);
    expect(/\[recommend-cut\]` \(a cut \*\*candidate\*\*\) \| Experiment, until adjudicated/.test(DF)).toBe(true);
  });

  test("DF-TEST: holdout preferred, pause-and-watch weaker; pre-committed rule; metric can move", () => {
    expect(/holdout/i.test(DF_FLAT) && /weaker design/i.test(DF_FLAT)).toBe(true);
    expect(/Pre-commit the decision rule before the test starts/i.test(DF_FLAT)).toBe(true);
    expect(/from every source/i.test(DF_FLAT)).toBe(true);
    expect(/zero by construction/i.test(DF_FLAT), "never adjudicate on the paused unit's own credit").toBe(true);
  });

  test("DF-STEP: the cap is a disclosed constraint, never a computed one", () => {
    expect(/disclosed constraint, not a computed one/i.test(DF_FLAT)).toBe(true);
  });

  test("DF-REVERSE: cheap vs costly classes; costly needs the cut rung and an explicit yes", () => {
    expect(/Cheap to reverse/i.test(DF_FLAT) && /Costly to reverse/i.test(DF_FLAT)).toBe(true);
    expect(/explicit yes from the buyer/i.test(DF_FLAT)).toBe(true);
    expect(/reversal condition/i.test(DF_FLAT)).toBe(true);
  });

  test("numbers live in brain-config, not in the framework", () => {
    expect(/numbers each rule uses[\s\S]{0,80}are \*\*not\*\* in this file/i.test(DF)).toBe(true);
  });
});

// =====================================================================
// R1 - per-brain overrides: only overrides + the section-to-config map
// =====================================================================

describe("Per-brain decision-framework overrides", () => {
  for (const brain of BRAINS) {
    const file = brainDocPath(brain, "decision-framework.md");
    const body = readUtf8(file);
    const config = readUtf8(brainDocPath(brain, "brain-config.md"));

    test(`${brain}: override headings name only known section IDs`, () => {
      expect(validateOverrides(body).problems).toEqual([]);
    });

    test(`${brain}: references the shared core`, () => {
      expect(body.includes("../../decision-framework.md")).toBe(true);
    });

    test(`${brain}: every mapped config field exists in that brain's brain-config.md`, () => {
      const map = body.slice(body.indexOf("## Section-to-config map"));
      const table = map.slice(0, map.indexOf("\n## ", 5));
      const fields = [...table.matchAll(/`([a-z][a-z0-9_]+)`/g)].map((m) => m[1]);
      expect(fields.length).toBeGreaterThan(0);
      for (const f of fields) {
        expect(new RegExp(`^- ${f}:`, "m").test(config), `${brain}: mapped field ${f} not in brain-config.md`).toBe(true);
      }
    });

    test(`${brain}: restates no numbers (they stay in brain-config)`, () => {
      expect(/\$\d|\d+%|\b\d+[- ](day|days|month|months)\b/i.test(body),
        `${file} must not restate a threshold`).toBe(false);
    });

    test(`${brain}: brain-config carries decision_framework with the loud generic marker`, () => {
      const i = config.indexOf("- decision_framework:");
      expect(i, "decision_framework field missing").toBeGreaterThan(-1);
      expect(/NOTE - Generic (DTC|B2B SLG) default/.test(config.slice(i, i + 400))).toBe(true);
    });

    test(`${brain}: the forker's guide documents the framework swap`, () => {
      const c = flat(readUtf8("docs/forking-a-brain.md"));
      expect(/Swapping in your own decision framework/.test(c)).toBe(true);
      expect(/npm run validate-framework/.test(c)).toBe(true);
      expect(/stricter, never looser/i.test(c)).toBe(true);
    });
  }

  test("B2B brain-config gains the missing max_spend_shift_per_period, loud-marked", () => {
    const cfg = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
    const i = cfg.indexOf("- max_spend_shift_per_period:");
    expect(i).toBeGreaterThan(-1);
    expect(/NOTE - Generic B2B SLG default/.test(cfg.slice(i, i + 300))).toBe(true);
  });
});

// =====================================================================
// R1 / R6 - framework-swap contract (synthetic replacements)
// =====================================================================

describe("Framework swap: synthetic replacements", () => {
  test("a replacement carrying every section ID, grammar field, and rung passes", () => {
    const r = validateFramework(readUtf8("eval/synthetic-fixtures/frameworks/valid-replacement.md"));
    expect(r.problems).toEqual([]);
    expect(r.ok).toBe(true);
  });

  test("a replacement missing section IDs fails, naming each missing ID", () => {
    const r = validateFramework(readUtf8("eval/synthetic-fixtures/frameworks/missing-ids.md"));
    expect(r.ok).toBe(false);
    for (const id of ["DF-STEP", "DF-REVERSE", "DF-FLOOR", "DF-MATURITY"]) {
      expect(r.problems).toContain(`missing section heading: ## ${id}`);
    }
  });

  test("a replacement whose DF-GRAMMAR drops fields fails, naming them", () => {
    const r = validateFramework(readUtf8("eval/synthetic-fixtures/frameworks/missing-ids.md"));
    expect(r.problems).toContain("DF-GRAMMAR does not name the grammar field: duration");
    expect(r.problems).toContain("DF-GRAMMAR does not name the grammar field: reversal");
  });

  test("an override file with an unknown section ID fails", () => {
    expect(validateOverrides("## DF-VIBES - made up\n").ok).toBe(false);
  });
});

// =====================================================================
// R2 - the decision-rule grammar
// =====================================================================

describe("Decision-rule grammar (DF-GRAMMAR)", () => {
  const DF = readUtf8(DF_PATH);
  const G = flat(DF.slice(DF.indexOf("## DF-GRAMMAR"), DF.indexOf("## DF-FLOOR")).replace(/^>\s?/gm, ""));

  test("names the five fields in order: action, trigger, duration, adjudicating metric, reversal", () => {
    expect(/\*\*Action\*\*[\s\S]*\*\*Trigger\*\*[\s\S]*\*\*Duration\*\*[\s\S]*\*\*Adjudicating metric\*\*[\s\S]*\*\*Reversal condition\*\*/.test(G)).toBe(true);
  });

  test("the trigger is cited (served finding + framework section)", () => {
    expect(/per DF-TEST/.test(G) && /per-figure auditability/i.test(G)).toBe(true);
  });

  test("the adjudicating metric names the report that will carry it (no link until it runs)", () => {
    expect(/report call, saved view, attribution model, and conversion event/i.test(G)).toBe(true);
    expect(/a metric not yet read has no link/i.test(G)).toBe(true);
  });

  test("the re-check date is code-computed, brain-derived, never mental math", () => {
    expect(/never produced by mental math/i.test(G)).toBe(true);
    expect(/code-execution tool computes it/i.test(G) && /shown labeled (brain-derived|the brain's calculation) with its inputs/i.test(G)).toBe(true);
  });

  test("worked example: pause for one sales cycle; adjudicate from every source + Unknown-Source share; restore and fix identity resolution", () => {
    expect(/Pause the zero-return keyword groups for one sales cycle - as a test, not a cut/.test(G)).toBe(true);
    expect(/deal creation in those segments from every source/i.test(G)).toBe(true);
    expect(/Unknown-Source share/.test(G)).toBe(true);
    expect(/restore the spend and fix identity resolution first/i.test(G)).toBe(true);
    expect(/keep them off/i.test(G)).toBe(true);
  });

  test("sub-floor and immature findings: experiment or watch only, never a cut or a scale", () => {
    expect(/may \*\*only\*\* be prescribed as an \*\*experiment\*\* or a \*\*watch\*\*, never a cut or a scale/i.test(G)).toBe(true);
  });
});

// =====================================================================
// R3 - plan-bearing action boxes in the four verdict-bearing skills
// =====================================================================

const PLAN_BEARING: { dir: string; golden: string }[] = [
  { dir: skillDir("profit-leak-finder"), golden: "profit-leak-finder.2024-07-01_2024-07-07.md" },
  { dir: skillDir("budget-reallocation-grounded"), golden: "budget-reallocation-grounded.2024-07-01_2024-07-07.md" },
  { dir: skillDir("cohort-payback-review"), golden: "cohort-payback-review.2024-04_2024-07.md" },
  { dir: skillDir("break-even-payback-by-channel"), golden: "break-even-payback-by-channel.2026-03_2026-07.md" },
];

interface Bullet { headline: string; justification: string; plan: string; raw: string }

/** The action box: from "### Do this now" to the first non-bullet block after the bullets. */
function boxOf(golden: string): string {
  const start = golden.indexOf("### Do this now");
  if (start < 0) return "";
  // Stop at the first line that is neither a numbered bullet nor an indented continuation.
  const lines = golden.slice(start).split("\n").slice(1);
  const kept: string[] = [];
  for (const l of lines) {
    if (/^\d+\. /.test(l) || /^ {3}\S/.test(l)) kept.push(l);
    else break;
  }
  return kept.join("\n");
}

function bulletsOf(golden: string): Bullet[] {
  const box = boxOf(golden);
  return box.split(/\n(?=\d+\. )/).filter((b) => b.trim()).map((raw) => {
    const headline = (raw.match(/^\d+\. \*\*(.+?)\*\*/) ?? ["", ""])[1];
    const j = raw.match(/\*Why:[\s\S]*?\*(?=\n|$)/);
    const p = raw.indexOf("**Plan**");
    return {
      headline,
      justification: j ? j[0] : "",
      plan: p >= 0 ? flat(raw.slice(p)) : "",
      raw,
    };
  });
}

const DIGIT_GROUP = /\$?\d[\d,]*(?:\.\d+)?%?/g;

describe("Plan-bearing action boxes (four verdict-bearing skills)", () => {
  for (const a of PLAN_BEARING) {
    const g = readUtf8(goldenPath(a.golden));
    const bullets = bulletsOf(g);

    test(`${a.golden}: 3-5 bullets parsed`, () => {
      expect(bullets.length).toBeGreaterThanOrEqual(3);
      expect(bullets.length).toBeLessThanOrEqual(5);
    });

    test(`${a.golden}: every bullet's justification cites a framework section ID`, () => {
      for (const b of bullets) {
        // The rule is cited in plain words; the code sits in the box's framework audit line.
        expect(/\(our rules?: |\(judgment\)/.test(flat(b.justification)) || /\(our rules?: /.test(flat(b.raw)),
          `uncited bullet: "${b.headline}"`).toBe(true);
      }
    });

    test(`${a.golden}: prescriptions parse to the R2 grammar (action/trigger/duration/metric/reversal)`, () => {
      for (const b of bullets) {
        // action: the imperative headline; trigger: the cited justification.
        expect(b.headline.length, "action (headline) missing").toBeGreaterThan(0);
        expect(/\*Why:/.test(b.justification), `trigger (justification) missing: "${b.headline}"`).toBe(true);
        if (/Confidence: high/.test(flat(b.justification))) continue; // certain: Plan optional
        // duration + metric + reversal live in the Plan line.
        expect(b.plan, `non-certain bullet has no Plan line: "${b.headline}"`).not.toBe("");
        expect(/judge by: \S/.test(b.plan), `metric missing: "${b.headline}"`).toBe(true);
        expect(/\(re-run this( cohort)? report/.test(b.plan) || /judge by: the item \d test/.test(b.plan),
          `metric must name the report that will carry it: "${b.headline}"`).toBe(true);
        expect(/re-check: \d{4}-\d{2}-\d{2} \(the brain's calculation: [^)]*\+[^)]*\)|re-check: \d{4}-\d{2}-\d{2} \(the brain's calculation: as item \d\)/.test(b.plan),
          `duration / re-check must be a code-computed date labeled the brain's calculation: "${b.headline}"`).toBe(true);
        expect(/reverse: \S/.test(b.plan), `reversal missing: "${b.headline}"`).toBe(true);
      }
    });

    test(`${a.golden}: headline has no digits; justification at most one number, at most two lines`, () => {
      for (const b of bullets) {
        expect(/\d/.test(b.headline), `digits in headline: "${b.headline}"`).toBe(false);
        const nums = flat(b.justification).match(DIGIT_GROUP) ?? [];
        expect(nums.length, `"${b.headline}" justification carries ${nums.length} numbers`).toBeLessThanOrEqual(1);
        expect(b.justification.split("\n").length, `"${b.headline}" justification exceeds two lines`).toBeLessThanOrEqual(2);
      }
    });

    test(`${a.golden}: one legend line directly under the box`, () => {
      const after = g.slice(g.indexOf("### Do this now")).split("\n");
      const legend = after.filter((l) => l.startsWith("Our rules: your decision framework"));
      expect(legend.length).toBe(1);
      expect(/Our rules: your decision framework - the generic default, which you haven't customized\./.test(g)).toBe(true);
      expect(/`Audit: framework rules - 1 DF-[A-Z]+/.test(g), "the codes live in the box's audit line").toBe(true);
    });

    test(`${a.golden}: no em-dashes in the plan-bearing box or legend`, () => {
      expect(/[—–]/.test(boxOf(g)), "em/en dash in the action box").toBe(false);
    });

    test(`${a.dir}: SKILL.md makes the box a plan (citation, Plan line, legend, ladder)`, () => {
      const body = flat(readUtf8(`${a.dir}/SKILL.md`));
      expect(/The box is a plan, not a posture/.test(body)).toBe(true);
      expect(/our rule: a test settles an unclear result/.test(body) && /the code in the box's audit line/.test(body)).toBe(true);
      expect(/\*\*Plan\*\* line/.test(body)).toBe(true);
      expect(/never mental math/.test(body)).toBe(true);
      expect(/The ladder bounds the verb/.test(body)).toBe(true);
      expect(/code-execution tool/.test(body), "the re-check date routes through the code tool").toBe(true);
    });
  }

  test("output-formatting defines plan-bearing boxes, the Plan line, the legend, and the ladder-bound verb", () => {
    const of = flat(readUtf8(docPath("output-formatting")));
    expect(/Plan-bearing action boxes/.test(of)).toBe(true);
    expect(/Every justification cites its framework rule/.test(of)).toBe(true);
    expect(/labeled `\(judgment\)`/.test(of), "P2: an uncited call is labeled judgment").toBe(true);
    expect(/\*\*Plan\*\* - judge by: <metric>/.test(of)).toBe(true);
    expect(/Our rules: your decision framework - the generic default, which you haven't customized/.test(of)).toBe(true);
    expect(/`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST`/.test(of)).toBe(true);
    expect(/The ladder bounds the verb/.test(of)).toBe(true);
    expect(/never a bare hedge/.test(of), "P4: fenced sub-floor watch is never a bare hedge").toBe(true);
  });

  test("the profit-leak golden demotes the attributed-zero cut to a pause-test (decision 2)", () => {
    const g = readUtf8(golden("profit-leak-finder", "profit-leak-finder.2024-07-01_2024-07-07.md"));
    expect(/Cut the zero-return/.test(g), "the pre-#49 'Cut ... Confidence: high' must be gone").toBe(false);
    expect(/Pause the zero-return Sales-Calls lines for one test window - as a test, not a cut/.test(g)).toBe(true);
    expect(/cut candidate on the experiment step/.test(flat(g))).toBe(true);
    const skill = flat(readUtf8(skillPath("profit-leak-finder")));
    expect(/An attributed zero above the floor is a pause-test/.test(skill)).toBe(true);
    expect(/actionable cut/.test(skill), "a settled recommend-cut is no longer 'an actionable cut'").toBe(false);
  });
});

// =====================================================================
// R6 - negative anchor: no cut or scale on a sub-floor or immature finding,
// in ANY committed golden's action box.
// =====================================================================

describe("No cut or scale prescription on a sub-floor or immature finding (all goldens)", () => {
  const goldens = goldenNames().filter((f) => f.endsWith(".md"));
  const WEAK = /immature|young|still maturing|still accruing|not matured|haven't matured|below the (count |deal-count |materiality )?floor|sub-floor|small-N|still settling|provisional/i;
  const CUT_OR_SCALE = /^(cut|kill|scale|increase|raise|double|add budget|fund|recommend-cut)\b/i;
  for (const f of goldens) {
    test(`${f}: no cut/scale headline on a sub-floor or immature finding`, () => {
      for (const b of bulletsOf(readFileSync(path.join(REPO_ROOT, goldenPath(f)), "utf8"))) {
        if (WEAK.test(flat(b.headline + " " + b.justification))) {
          expect(CUT_OR_SCALE.test(b.headline), `${f}: "${b.headline}" prescribes a cut/scale on a sub-floor or immature finding`).toBe(false);
        }
      }
    });
  }
});

// =====================================================================
// R4 - chaining: profit-leak -> reallocation; payback losers -> experiment
// =====================================================================

describe("Handoffs", () => {
  const PL = flat(readUtf8(skillPath("profit-leak-finder")));
  const BR = flat(readUtf8(skillPath("budget-reallocation-grounded")));
  const CP = flat(readUtf8(skillPath("cohort-payback-review")));
  const BE = flat(readUtf8(skillPath("break-even-payback-by-channel")));

  test("profit-leak offers the handoff to reallocation, passing leaf names only (never figures)", () => {
    expect(/Handoff to reallocation/.test(PL)).toBe(true);
    expect(/budget-reallocation-grounded/.test(PL)).toBe(true);
    expect(/\*\*leaf names only\*\*, never figures/.test(PL)).toBe(true);
  });

  test("reallocation receives the handoff and re-reads on its own basis; the cap stays disclosed", () => {
    expect(/Handoff in from `profit-leak-finder`/.test(BR)).toBe(true);
    expect(/never take a figure from the handoff/.test(BR)).toBe(true);
    expect(/\*\*disclosed constraint\*\* \(`DF-STEP`\), never a computed one/.test(BR)).toBe(true);
  });

  test("both payback skills hand verdict-eligible losers to an experiment, not a reallocation", () => {
    for (const body of [CP, BE]) {
      expect(/Handoff for losers: to an experiment, not a reallocation/.test(body)).toBe(true);
      expect(/\*\*pause or holdout test\*\*/.test(body)).toBe(true);
      expect(/no verdict-eligible losers, say so in one line/.test(body)).toBe(true);
    }
    expect(/cohorts are not scoped by channel/.test(CP)).toBe(true);
    expect(/no B2B reallocation skill/.test(BE)).toBe(true);
  });

  test("the payback goldens state the handoff outcome in one line", () => {
    for (const g of ["cohort-payback-review.2024-04_2024-07.md", "break-even-payback-by-channel.2026-03_2026-07.md"]) {
      expect(/Losers I can call from this read: none\./.test(readUtf8(goldenPath(g))), g).toBe(true);
    }
  });

  test("the profit-leak golden's next step offers the reallocation handoff", () => {
    const g = flat(readUtf8(golden("profit-leak-finder", "profit-leak-finder.2024-07-01_2024-07-07.md")));
    expect(/hand the cut candidates to budget-reallocation-grounded/.test(g)).toBe(true);
    expect(/line names only/.test(g)).toBe(true);
  });

});

// =====================================================================
// R5 - the MMM-ready export (shared/mmm-export)
// =====================================================================

describe("Mmm-export skill", () => {
  const SK = flat(readUtf8(skillPath("mmm-export")));

  test("weekly grain, Monday start, project timezone, 52-week default", () => {
    expect(/Weekly grain, Monday start/i.test(SK)).toBe(true);
    expect(/project timezone/i.test(SK)).toBe(true);
    expect(/\*\*52\*\* most recent complete weeks/.test(SK)).toBe(true);
    expect(/one call per week/i.test(SK)).toBe(true);
  });

  test("stable channel taxonomy and full view provenance on every row", () => {
    expect(/stable channel taxonomy/i.test(SK) && /filter-tree key/i.test(SK)).toBe(true);
    expect(/View provenance on every row/i.test(SK)).toBe(true);
  });

  test("backward view by default; look-forward allowed and flagged; view chosen by config, not name", () => {
    expect(/Default: a backward view/.test(SK)).toBe(true);
    expect(/matches calendar-week modeling/.test(SK)).toBe(true);
    expect(/view_direction = forward/.test(SK) && /flagged/.test(SK)).toBe(true);
    expect(/by saved configuration, never by its name/.test(SK)).toBe(true);
    expect(/blank on forward views/.test(SK), "lookback_days blank on forward (rule 14)").toBe(true);
  });

  test("no derivation: verbatim served values, no Total row, no summing, no ratios", () => {
    expect(/\*\*Never\*\* export the Total row and\s+never sum rows into the file/.test(SK)).toBe(true);
    expect(/the week's served totals are read \*\*only\*\* for the copy\s+check in step 9, which compares sums and writes none/.test(SK)).toBe(true);
    expect(/No summing rows/.test(SK)).toBe(true);
    expect(/no ratios/i.test(SK)).toBe(true);
    expect(/computes \*\*dates only\*\*/.test(SK)).toBe(true);
    expect(/\.\.\/\.\.\/no-math-discipline\.md/.test(SK)).toBe(true);
  });

  test("the write is gated: exact path shown, explicit yes, announce-then-write is a violation; exports/ gitignored", () => {
    expect(/explicit yes/i.test(SK)).toBe(true);
    expect(/config-write gate/.test(SK)).toBe(true);
    // 6(d): the rule's sentence has one home, the rules file's ask-then-write rule; the skill points at it by name.
    expect(/the ask-then-write rule's \(`\.\.\/\.\.\/always-on\.md`\): never announce-then-write/.test(SK)).toBe(true);
    expect(/Announce-then-write is a violation/.test(SK)).toBe(false);
    expect(/announce-then-write is a violation/.test(flat(readUtf8("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/`exports\/` is gitignored/.test(SK)).toBe(true);
  });

  test("positioning: calibration material; the dependent variable comes from the system of record, not summed rows", () => {
    expect(/calibration and reference material for an MMM/.test(SK)).toBe(true);
    expect(/dependent variable \(total weekly outcomes\) comes from the buyer's system of record/.test(SK)).toBe(true);
    expect(/not from summing this export's rows/.test(SK)).toBe(true);
    expect(/attribution \+ experiments \+ MMM triad/.test(SK)).toBe(true);
  });

  test("covariate slot noted; reconciliation protocol is later, not built", () => {
    expect(/Covariate slot/.test(SK)).toBe(true);
    expect(/promotions and discounts, price changes, offline media/i.test(SK)).toBe(true);
    expect(/keyed on `week_start`/.test(SK)).toBe(true);
    expect(/reconciliation protocol\*\*[^.]*is a \*\*later\*\* run and is not built/.test(SK)).toBe(true);
  });

  test("not an analysis: no action box", () => {
    expect(/No action box/i.test(SK)).toBe(true);
  });

  test(".gitignore makes exports/ uncommittable", () => {
    expect(/^exports\/$/m.test(readUtf8(".gitignore"))).toBe(true);
  });
});

describe("Pinned MMM export golden: schema assertions", () => {
  const G = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
  const W = [1, 2].map((i) => JSON.parse(readUtf8(`eval/synthetic-fixtures/get_dashboard_report.mmm-week-${i}.json`)) as {
    params: { start: string; end: string }; response_markdown: string;
  });
  const COLUMNS = ["week_start", "week_end", "timezone", "channel", "channel_key", "spend", "revenue",
    "conversions", "conversion_event", "attribution_model", "view_name", "view_direction", "lookback_days",
    "traffic_rule", "revenue_group", "maturity", "source_report_link"];
  const csv = G.slice(G.indexOf("```csv\n") + 7, G.indexOf("\n```", G.indexOf("```csv")));
  const [header, ...lines] = csv.split("\n");
  const rows = lines.map((l) => {
    const cells = l.split(",");
    return Object.fromEntries(COLUMNS.map((c, i) => [c, cells[i]])) as Record<string, string>;
  });

  test("header is exactly the documented schema, in order", () => {
    expect(header.split(",")).toEqual(COLUMNS);
  });

  test("every row has exactly one cell per column", () => {
    for (const l of lines) expect(l.split(",").length).toBe(COLUMNS.length);
  });

  test("weeks are Monday-start, 7 days, and match the fixtures' windows", () => {
    for (const r of rows) {
      const s = new Date(`${r.week_start}T00:00:00Z`);
      const e = new Date(`${r.week_end}T00:00:00Z`);
      expect(s.getUTCDay(), `${r.week_start} is not a Monday`).toBe(1);
      expect((e.getTime() - s.getTime()) / 86_400_000).toBe(6);
      expect(W.some((w) => w.params.start === r.week_start && w.params.end === r.week_end)).toBe(true);
    }
  });

  test("every spend / revenue / conversions cell is that week's served channel value, verbatim", () => {
    for (const r of rows) {
      const w = W.find((x) => x.params.start === r.week_start)!;
      const line = w.response_markdown.split("\n").find((l) => l.startsWith(`| ${r.channel} |`));
      expect(line, `${r.channel} row missing in the ${r.week_start} fixture`).toBeDefined();
      const c = line!.split("|").map((x) => x.trim()).slice(1, -1);
      const strip = (v: string) => v.replace(/[$,]/g, "");
      expect(r.spend).toBe(strip(c[1]));
      expect(r.revenue).toBe(strip(c[8]));
      expect(r.conversions).toBe(c[6]);
    }
  });

  test("no Total row exported; Unknown Source kept as its own row", () => {
    expect(rows.some((r) => /total/i.test(r.channel))).toBe(false);
    expect(rows.some((r) => r.channel === "Unknown Source")).toBe(true);
  });

  test("provenance: one timezone, one view, backward direction with a lookback, stable keys", () => {
    expect(new Set(rows.map((r) => r.timezone)).size).toBe(1);
    expect(new Set(rows.map((r) => r.view_name)).size).toBe(1);
    for (const r of rows) {
      expect(r.view_direction).toBe("backward");
      expect(r.lookback_days).not.toBe("");
      expect(["settled", "settling"]).toContain(r.maturity);
    }
    const keys = new Map<string, Set<string>>();
    for (const r of rows) keys.set(r.channel, (keys.get(r.channel) ?? new Set()).add(r.channel_key));
    for (const [ch, ks] of keys) expect(ks.size, `${ch} has an unstable key`).toBe(1);
  });

  test("each row's source link is its week's polling link, and every polling link is surfaced verbatim", () => {
    for (const r of rows) {
      const w = W.find((x) => x.params.start === r.week_start)!;
      expect(w.response_markdown.split("\n")[0]).toBe(`started report polling: ${r.source_report_link}`);
    }
    for (const w of W) expect(G.includes(`(${w.response_markdown.split("\n")[0].replace("started report polling: ", "")})`)).toBe(true);
  });

  test("the settled week is settled and the recent week is settling (brain-derived maturity)", () => {
    expect(rows.filter((r) => r.week_start === "2026-08-31").every((r) => r.maturity === "settled")).toBe(true);
    expect(rows.filter((r) => r.week_start === "2026-09-07").every((r) => r.maturity === "settling")).toBe(true);
  });

  // The canonical warranty (no short form) beneath the label, then the
  // audit line; the companion README always carries it too (it leaves the session).
  test("skill label, then the canonical warranty directly beneath it, then the audit line; no action box", () => {
    const top = G.split("\n");
    expect(top[0]).toBe("Analysis: MMM export");
    expect(top[2]).toBe("> Attribution is not responsible for recommendations made by the brain with AI.");
    expect(G.indexOf("> Attribution is not responsible") > -1 && G.indexOf("> Attribution is not responsible") < G.indexOf("Audit: get_dashboard_report")).toBe(true);
    expect(/the brain does not warrant the decision/.test(G)).toBe(false);
    expect(/### Do this now/.test(G)).toBe(false);
  });

  test("the companion README carries the full warranty (written to leave the session)", () => {
    const readme = G.slice(G.indexOf("```markdown"), G.indexOf("```", G.indexOf("```markdown") + 3));
    expect(/tune, test and validate the brain by saving preferences/.test(readme)).toBe(true);
  });

  test("positioning and the gated write appear in the output", () => {
    const f = flat(G);
    expect(/not from summing these rows/.test(f)).toBe(true);
    expect(/Write these two files in your attribution-brain folder, to `exports\/mmm-export-2026-08-31_2026-09-13\.csv` and `exports\/mmm-export-2026-08-31_2026-09-13\.README\.md`/.test(f)).toBe(true);
    // The paths are code, not links.
    expect(G.includes("`exports/mmm-export-2026-08-31_2026-09-13.csv`")).toBe(true);
    expect(/\]\(exports\//.test(G)).toBe(false);
    expect(/\(yes \/ no\)/.test(f)).toBe(true);
    expect(/written only on your yes/.test(f)).toBe(true);
  });

  test("no em-dashes in the golden", () => {
    expect(/[—–]/.test(G)).toBe(false);
  });
});

describe("Export golden numbers trace; the export files carry no em-dashes", () => {
  test("every number in the export golden traces to the weekly fixtures or config (no-math)", () => {
    const g = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
    const missing = untracedTokens(
      g,
      readUtf8("eval/synthetic-fixtures/get_dashboard_report.mmm-week-1.json"),
      readUtf8("eval/synthetic-fixtures/get_dashboard_report.mmm-week-2.json"),
      readUtf8(brainDocPath("dtc-ecommerce", "brain-config.md")),
    );
    expect([...missing], "untraced numbers in the export golden").toEqual([]);
  });

  const NEW_FILES = [
    docPath("decision-framework"),
    brainDocPath("dtc-ecommerce", "decision-framework.md"),
    brainDocPath("b2b-enterprise-slg", "decision-framework.md"),
    skillPath("mmm-export"),
    "eval/synthetic-fixtures/frameworks/valid-replacement.md",
    "eval/synthetic-fixtures/frameworks/missing-ids.md",
  ];
  for (const f of NEW_FILES) {
    test(`${f}: no em-dashes`, () => {
      expect(/[\u2014\u2013]/.test(readUtf8(f))).toBe(false);
    });
  }
});

// =====================================================================
// Explanation-surface citations.
// =====================================================================

describe("Explanation surfaces cite the framework and name it replaceable", () => {
  const OF = flat(readUtf8(docPath("output-formatting")));
  const DF = flat(readUtf8(DF_PATH));

  test("output-formatting carries the explanation-surface rule", () => {
    expect(/## Explanation surfaces/.test(readUtf8(docPath("output-formatting")))).toBe(true);
    expect(/Any explanation, defense, or justification of a prescription/.test(OF)).toBe(true);
    expect(/in a free-form answer to "why/.test(OF)).toBe(true);
    expect(/cites the governing framework rule in plain words/.test(OF) && /the rule's code goes in the reply's audit line/.test(OF)).toBe(true);
    expect(/readable, replaceable framework \(the generic default until you swap it\)/.test(OF)).toBe(true);
    expect(/Re-deriving the reasoning without the citation is a violation even when the reasoning is correct/.test(OF)).toBe(true);
  });

  test("the action-box section points at the explanation-surface rule", () => {
    const box = OF.slice(OF.indexOf("## Action box"), OF.indexOf("## Explanation surfaces"));
    expect(/\*\*Explanation surfaces\*\* below/.test(box)).toBe(true);
  });

  test("the framework doc references the rule from DF-GRAMMAR", () => {
    const g = DF.slice(DF.indexOf("## DF-GRAMMAR"), DF.indexOf("## DF-FLOOR"));
    expect(/Explanation surfaces/.test(g)).toBe(true);
    expect(/uncited re-derivation is a violation/.test(g)).toBe(true);
  });
});

// =====================================================================
// Action-box drift mitigations restated
// inline in the four plan-bearing skills; goldens unchanged.
// =====================================================================

describe("Plan-bearing skills restate the tight constraints inline", () => {
  const SKILLS = [
    skillDir("profit-leak-finder"),
    skillDir("budget-reallocation-grounded"),
    skillDir("cohort-payback-review"),
    skillDir("break-even-payback-by-channel"),
  ];
  for (const dir of SKILLS) {
    test(`${dir}: output-format section restates cite-or-judgment (tracking included), one number, regular dashes incl. legend`, () => {
      const raw = readUtf8(`${dir}/SKILL.md`);
      const sec = flat(raw.slice(raw.indexOf("## Output format"), raw.indexOf("## Closing")));
      expect(/the tracking bullet included/.test(sec)).toBe(true);
      expect(/cites `DF-LADDER`/.test(sec)).toBe(true);
      expect(/One number per justification/.test(sec)).toBe(true);
      expect(/further figure stays in the data above the box/.test(sec)).toBe(true); // the data comes first
      expect(/Regular dashes only/.test(sec) && /and the legend line/.test(sec)).toBe(true);
    });
  }

  test("output-formatting: plan-bearing worked shape cites the tracking bullet, legend uses a regular dash", () => {
    // The worked shape is the end of the action-box topic; read there, so the plan-bearing box after its index line
    // (6(d2)) is not part of the slice.
    const ab = readUtf8(docPath("output-formatting/action-box"));
    const shape = ab.slice(ab.indexOf("Worked shape for a **plan-bearing** box"));
    expect(/Fix tracking[\s\S]{0,300}\(our rule: while\s+>\s+tracking has a gap this size/.test(shape)).toBe(true);
    expect(/Our rules: your decision framework - the generic default/.test(shape)).toBe(true);
    expect(/[—–]/.test(shape), "no em/en dash in the plan-bearing worked shape").toBe(false);
  });

  // The plan-bearing block is every-run text: each of the four carries it inline, and output-formatting/plan-bearing-box.md
  // is the one place to edit it (6(d2): through a pointer its rules reached the output in 1 of 3 headless runs, inline
  // in 3 of 3). A change made in the topic fails here until every skill carries it.
  test("6(d2): each of the four carries the plan-bearing block inline, byte for byte output-formatting/plan-bearing-box.md", () => {
    const box = readFileSync(path.join(REPO_ROOT, docPath("output-formatting/plan-bearing-box")), "utf8");
    expect(box.startsWith("**The briefing's order")).toBe(true);
    for (const dir of SKILLS) {
      const raw = readFileSync(path.join(REPO_ROOT, dir, "SKILL.md"), "utf8");
      expect(raw.split(box).length - 1, `${dir}: the block, byte for byte the topic's, once`).toBe(1);
      expect(raw.includes("`../../output-formatting/plan-bearing-box.md`"), `${dir}: no pointer to the topic`).toBe(false);
    }
    const index = readFileSync(path.join(REPO_ROOT, docPath("output-formatting")), "utf8");
    expect(index.split("Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write a plan-bearing skill's output, its action box included:").length).toBe(2);
  });

  test("plan-bearing goldens: any tracking bullet cites DF-LADDER; legend line has no em/en dash", () => {
    for (const g of ["profit-leak-finder.2024-07-01_2024-07-07.md", "budget-reallocation-grounded.2024-07-01_2024-07-07.md",
      "cohort-payback-review.2024-04_2024-07.md", "break-even-payback-by-channel.2026-03_2026-07.md"]) {
      const text = readUtf8(goldenPath(g));
      for (const b of bulletsOf(text)) {
        if (/tracking/i.test(b.headline)) expect(/\(our rules?: /.test(flat(b.justification)), `${g}: tracking bullet uncited`).toBe(true);
      }
      for (const l of text.split("\n").filter((x) => x.startsWith("Our rules: your decision framework"))) {
        expect(/[—–]/.test(l), `${g}: em/en dash in legend`).toBe(false);
      }
    }
  });
});

// =====================================================================
// Rollup exclusion; declare-only intact.
// =====================================================================

describe("mmm-export excludes rollups by declaration, proposes undeclared suspects", () => {
  const SK = flat(readUtf8(skillPath("mmm-export")));
  const G = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
  const csv = G.slice(G.indexOf("```csv\n") + 7, G.indexOf("\n```", G.indexOf("```csv")));
  const channels = csv.split("\n").slice(1).map((l) => l.split(",")[3]);

  test("skill: declared rollups excluded by rule; suspects get a code-tool check, proposed in the write gate", () => {
    expect(/`manual_rollup_channels`/.test(SK)).toBe(true);
    expect(/\*\*Declared\*\* in `manual_rollup_channels`: excluded by rule/.test(SK)).toBe(true);
    expect(/duplication check with the code tool/.test(SK) && /labeled the brain's calculation/.test(SK)).toBe(true);
    expect(/\*\*proposed inside the write gate\*\* \(step 9\), never applied silently/.test(SK)).toBe(true);
    expect(/never auto-excludes an undeclared row/.test(SK)).toBe(true);
    expect(/the exclusion is \*\*disclosed\*\*/.test(SK)).toBe(true);
  });

  test("skill: every non-duplicative served channel kept, zero rows included; unserved rows never invented", () => {
    expect(/zero-activity rows included/.test(SK)).toBe(true);
    expect(/never invented as a zero row/.test(SK)).toBe(true);
  });

  test("fixtures carry a duplicating rollup row and a zero-activity row", () => {
    for (const i of [1, 2]) {
      const md = JSON.parse(readUtf8(`eval/synthetic-fixtures/get_dashboard_report.mmm-week-${i}.json`)).response_markdown as string;
      expect(md.includes("| All Paid |")).toBe(true);
      expect(md.includes("| TikTok | $0.00 |")).toBe(true);
    }
  });

  test("golden: rollup absent from the CSV, zero-activity channel present, exclusion disclosed and proposed", () => {
    expect(channels.includes("All Paid")).toBe(false);
    expect(channels.filter((c) => c === "TikTok").length).toBe(2);
    const f = flat(G);
    expect(/Summary channel left out \(proposed, needs your yes\)/.test(f)).toBe(true);
    expect(/The brain's calculation from the served rows/.test(f)).toBe(true);
    expect(/leaving out "All Paid"\? \(yes \/ no\)/.test(f)).toBe(true);
  });
});

// =====================================================================
// Companion README + audience/next action.
// =====================================================================

describe("mmm-export ships a companion README and names the audience", () => {
  const SK = flat(readUtf8(skillPath("mmm-export")));
  const G = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
  const readme = G.slice(G.indexOf("```markdown\n") + 12, G.indexOf("\n```", G.indexOf("```markdown")));

  test("skill: companion README under the same gated write, one yes for both files", () => {
    expect(/\*\*Companion README\*\*/.test(SK)).toBe(true);
    expect(/\.README\.md/.test(SK)).toBe(true);
    expect(/one explicit yes covering both files/.test(SK)).toBe(true);
    for (const re of [/What the file is/, /One plain-language line per column/, /Dependent-variable warning/,
      /Covariate note/, /When to re-export/]) expect(re.test(SK), String(re)).toBe(true);
  });

  test("skill closing names the audience and the marketer's next action", () => {
    const close = SK.slice(SK.indexOf("## Closing"), SK.indexOf("## Example trigger phrases"));
    expect(/forward them to whoever runs your mix model/.test(close)).toBe(true);
    expect(/If no one runs a mix model yet, your action plans and their tests are your working tool today/.test(close)).toBe(true);
  });

  test("golden README: one line per schema column, the warnings, and when to re-export", () => {
    for (const c of ["week_start", "timezone", "channel_key", "spend", "conversions", "conversion_event",
      "view_direction", "lookback_days", "maturity", "source_report_link"]) {
      expect(readme.includes(c), `README missing column ${c}`).toBe(true);
    }
    const f = flat(readme);
    expect(/Do not add these rows up/.test(f) && /system of record/.test(f)).toBe(true);
    expect(/Join them on week_start/.test(f)).toBe(true);
    expect(/Re-export when the settling weeks have settled/.test(f)).toBe(true);
  });

  test("golden closes with the audience and next action", () => {
    expect(/forward them to whoever runs your mix model/.test(flat(G))).toBe(true);
  });

  test("output-formatting: every file-producing output names who it is for and the next action", () => {
    expect(/Every output that produces a file names who the file is for and the marketer's next concrete action/
      .test(flat(readUtf8(docPath("output-formatting"))))).toBe(true);
  });
});

// =====================================================================
// Small-N vs test-eligibility: the deal minimum blocks a
// verdict, not a test. A segment at zero on every measure in every window
// read, with material spend, is a pause or holdout test, never a watch item.
// =====================================================================

describe("Small-N vs test-eligibility", () => {
  const FX = "eval/synthetic-fixtures/test-eligibility";
  const md = (f: string) => (JSON.parse(readUtf8(`${FX}/${f}`)) as { response_markdown: string }).response_markdown;
  const WON = ["W1.won-30d.json", "W2.won-90d.json", "W3.won-180d.json"].map(md);
  const PIPE = md("P1.pipeline-90d.json");
  const CONFIG = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
  const G = readUtf8(golden("briefing", "test-eligibility.2026-Q3.md"));
  const box = G.slice(G.indexOf("## 5. What you should do"), G.indexOf("Our rules: your decision framework"));
  const fence = G.slice(G.indexOf("> **Watching, not acting**"));

  test("the rule lives in the small-N doc, DF-FLOOR, DF-LADDER, the B2B override, and the briefing's prescribe step", () => {
    const sn = flat(readUtf8(docPath("small-n-verdict-suppression")));
    expect(/The deal minimum blocks a \*\*verdict\*\*, not a \*\*test\*\*/.test(sn)).toBe(true);
    expect(/is \*\*test-eligible\*\*: prescribe a pause or holdout test \(DF-TEST\), never a cut and never a watch-only item/.test(sn)).toBe(true);
    expect(/A measure the study did not read is not a zero/.test(sn)).toBe(true);
    const df = flat(readUtf8(DF_PATH));
    expect(/\*\*Test-eligible below the floor\.\*\* The floor blocks a verdict, not a test\./.test(df)).toBe(true);
    expect(/\| sub-floor, zero on every measure in every window, material spend \| Experiment \|/.test(df)).toBe(true);
    const b2b = flat(readUtf8(brainDocPath("b2b-enterprise-slg", "decision-framework.md")));
    expect(/## DF-FLOOR - B2B override/.test(b2b) && /The measures are won deals and deals entering the pipeline/.test(b2b)).toBe(true);
    expect(/A first test takes the zero-everywhere groups only/.test(b2b)).toBe(true);
    const br = flat(readUtf8(skillPath("briefing")));
    expect(/a test-eligible segment goes in the box as a pause or holdout test/.test(br) && /small-n-verdict-suppression\.md`?,\s+Verdicts vs test-eligibility/.test(br)).toBe(true);
  });

  test("material spend is a B2B methodology field with a loud $5,000 default, stated as an assumption", () => {
    expect(/zero_segment_test_spend_floor: `\$5,000`/.test(CONFIG)).toBe(true);
    const note = flat(CONFIG.slice(CONFIG.indexOf("zero_segment_test_spend_floor")).split("- decision_framework:")[0].replace(/^\s*>\s?/gm, ""));
    expect(/Generic B2B SLG default, NOT derived from your business/.test(note)).toBe(true);
    expect(/states it in its assumptions as a correctable starting value/.test(note)).toBe(true);
    expect(/\| `DF-FLOOR` \(test-eligibility\) \|[^|]+\| `zero_segment_test_spend_floor` \|/.test(readUtf8(brainDocPath("b2b-enterprise-slg", "decision-framework.md")))).toBe(true);
    expect(/the spend at which a zero-everywhere segment becomes test-eligible/.test(flat(readUtf8(skillPath("briefing"))))).toBe(true);
  });

  test("the fixture: one test-eligible segment and three near-misses, by the rule's executable form", () => {
    const placed = placeSegments(WON, PIPE, { dealFloor: 3, spendFloor: 5000 });
    expect(Object.fromEntries(placed)).toEqual({
      "Thought Leadership": "test",
      "Lead Gen - Content": "watch",
      "Brand Video": "watch",
      "Lead Gen - Target Accounts": "watch",
    });
    // A higher spend line drops the eligible segment back to a watch; a missing pipeline read makes nothing eligible.
    expect(placeSegments(WON, PIPE, { dealFloor: 3, spendFloor: 50000 }).get("Thought Leadership")).toBe("watch");
    expect(placeSegments(WON, PIPE.replace(/\| └─ Thought Leadership .*\n/, ""), { dealFloor: 3, spendFloor: 5000 }).get("Thought Leadership")).toBe("watch");
  });

  test("the golden: the test-eligible segment is a pause test in the box, never in the watching list, never a cut", () => {
    expect(/^1\. \*\*Pause the LinkedIn campaign group "Thought Leadership" for one sales cycle - as a test, not a cut\.\*\*/m.test(box)).toBe(true);
    expect(/\(our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result/.test(flat(box))).toBe(true);
    expect(/\*\*Plan\*\* - judge by: deals entering your pipeline from every source/.test(box)).toBe(true);
    expect(fence.includes("Thought Leadership")).toBe(false);
    expect(/^\d+\. \*\*(Cut|Kill|Stop)\b/m.test(box)).toBe(false);
    for (const seg of ["Lead Gen - Content", "Brand Video", "Lead Gen - Target Accounts"]) {
      expect(fence.includes(`"${seg}"`), `${seg} belongs in the watching list`).toBe(true);
      expect(box.includes(seg), `${seg} must not be prescribed`).toBe(false);
    }
  });

  test("the golden's figures trace to the fixtures, the recorded code-tool run, or the config (no-math)", () => {
    const missing = untracedTokens(G, ...WON, PIPE, readUtf8(`${FX}/code-tool.md`), CONFIG);
    expect([...missing]).toEqual([]);
  });
});

// =====================================================================
// The preview is the write; writes only through
// the write path.
// =====================================================================

describe("The preview is the write; writes only through the write path", () => {
  const MMM = flat(readUtf8(skillPath("mmm-export")));
  const OF = flat(readUtf8(docPath("output-formatting")).replace(/\*\*/g, ""));
  const CR = flat(readUtf8(docPath("config-resolution")).replace(/\*\*/g, ""));

  test("every written file is generated before the preview, shown, and written exactly as shown", () => {
    const m = MMM.replace(/\*\*/g, "");
    expect(/Both files are fully generated before the preview/.test(m)).toBe(true);
    expect(/the README in full, exactly as it will be written/.test(m)).toBe(true);
    expect(/What is written is exactly what was shown\. Any change after the yes - an added note, a corrected value, a dropped row - needs a new preview and a new yes/.test(m)).toBe(true);
    expect(/The preview is the write\b/.test(OF) && /a disclosure after the fact does not repair it/.test(OF)).toBe(true);
    expect(/Then write exactly what was shown/.test(CR) && /Any change after the yes needs a new preview and a new yes/.test(CR)).toBe(true);
    // The pinned golden shows the whole CSV and README before the yes, and its fingerprint is the CSV's real SHA-256.
    const g = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
    const csv = (g.match(/```csv\n([\s\S]*?)\n```/) ?? ["", ""])[1] + "\n";
    const fp = (g.match(/`sha256:([0-9a-f]{64})`/) ?? ["", ""])[1];
    expect(fp).toBe(createHash("sha256").update(csv).digest("hex"));
    expect(g.indexOf("```markdown") > -1 && g.indexOf("```markdown") < g.indexOf("(yes / no)")).toBe(true);
    expect(/differs from the version I showed/i.test(g)).toBe(false);
  });

  test("text files with the Write tool; the code tool writes only data exports under exports/, verified by fingerprint", () => {
    expect(/Text files - the setup file, the plan ledger, an export's README, a recap - are written with the Write tool/.test(OF)).toBe(true);
    expect(/The code tool may write only data exports, only under `exports\/`, verified by reading the file back against the previewed fingerprint/.test(OF)).toBe(true);
    expect(/Never a code-tool or shell write anywhere else/.test(OF)).toBe(true);
    expect(/The setup file and the plan ledger are text files, written with the Write tool/.test(CR)).toBe(true);
    const m = MMM.replace(/\*\*/g, "");
    expect(/The CSV is a data export, written by the code tool under `exports\/` only, to the path shown, batch by batch/.test(m)).toBe(true);
    expect(/read the whole file back with the code tool: slice it by the batch row counts and check every batch fingerprint and the whole-file fingerprint shown in the preview/.test(m)).toBe(true);
    expect(/The README is a text file: write it with the Write tool, byte-for-byte the text shown/.test(m)).toBe(true);
    expect(/write it with the Write tool/.test(flat(readUtf8(skillPath("recap")).replace(/\*\*/g, "")))).toBe(true);
  });

  test("R6 guard: no skill or shared doc tells the brain to write a file through the code tool or the shell, except the sanctioned data export", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
        const rel = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(rel);
        else if (e.name.endsWith(".md")) files.push(rel);
      }
    };
    walk(PLUGIN_REL);
    files.push("docs/forking-a-brain.md");
    const WRITE_VIA = /\b(write|writes|written|writing|save|saves|saved)\b[^.]{0,60}\b(via|with|through|using) (the )?(code tool|code-execution tool|python3?|shell|bash|a here-doc|redirection)/i;
    const REDIRECT = /`[^`]*\s>{1,2}\s*[^`\s]*\.(md|csv|json|txt)[^`]*`|open\([^)]*,\s*['"][wa]['"]|\.to_csv\(|write_text\(/;
    for (const f of files) {
      const sentences = flat(readUtf8(f)).split(/(?<=\.)\s+/);
      for (const sen of sentences) {
        const sanctioned = /exports\//.test(sen) && /(fingerprint|SHA-256)/i.test(sen);
        const negated = /\bnever\b|\bno\b/i.test(sen);
        if (WRITE_VIA.test(sen)) expect(sanctioned || negated, `${f}: write through the code tool or shell: "${sen.slice(0, 160)}"`).toBe(true);
        expect(REDIRECT.test(sen), `${f}: a file write by redirection or code: "${sen.slice(0, 160)}"`).toBe(false);
      }
    }
  });
});

// =====================================================================
// The export at real scale runs in batches. Every
// command stays well under the harness limit (a 16,335-character command
// is over it), with no dict literal and no raw Unicode
// whitespace; batch and whole-file fingerprints check the read-back.
// =====================================================================
describe("Batched export at real scale (52 weeks x 22 channels)", () => {
  const FX = JSON.parse(readUtf8("eval/synthetic-fixtures/mmm-export-52x22.json")) as { constants: FileConstants; rollups: string[]; weeks: ExportWeek[] };
  const PATH = "exports/mmm-export-2025-10-06_2026-10-04.csv";
  const batches = planBatches(FX.weeks, FX.constants, PATH, FX.rollups);

  test("the fixture is 52 weeks x 22 channels, with a rollup the totals leave out and a non-breaking space", () => {
    expect(FX.weeks.length).toBe(52);
    for (const w of FX.weeks) expect(w.rows.length).toBe(22);
    expect(FX.weeks.some((w) => w.rows.some((r) => r.channel.includes("\u00a0")))).toBe(true);
  });

  test("every command (read-only check and write) stays under the budget and passes the harness's content checks", () => {
    expect(COMMAND_BUDGET).toBeLessThanOrEqual(5000);
    expect(batches.length).toBeGreaterThan(1);
    for (const b of batches) {
      for (const cmd of [b.check, b.write]) {
        expect(cmd.length, "under the command budget").toBeLessThan(COMMAND_BUDGET);
        expect(/\{["']/.test(cmd), "no dict literal with quotes").toBe(false);
        expect(/[\u00a0\u1680\u2000-\u200b\u2028\u2029\u202f\u205f\u3000\ufeff]/.test(cmd), "no raw Unicode whitespace").toBe(false);
        expect(/\/tmp|\.claude|runs\//.test(cmd), "no working file anywhere").toBe(false);
      }
      expect(/assert p\.startswith\('exports\/'\)/.test(b.write)).toBe(true);
    }
    expect(/open\(p,'w'/.test(batches[0].write) && batches.slice(1).every((b) => /open\(p,'a'/.test(b.write))).toBe(true);
    expect(batches.flatMap((b) => b.weeks.map((w) => w.start))).toEqual(FX.weeks.map((w) => w.start));
    const whole = HEADER + "\n" + FX.weeks.map((w) => weekCsv(w, FX.constants)).join("");
    expect(batches.map((b) => b.csv).join("")).toBe(whole);
  });

  test("the read-back checks every batch fingerprint and the whole-file fingerprint; any change fails", () => {
    const whole = wholeFileFingerprint(batches.map((b) => b.fingerprint));
    const file = batches.map((b) => b.csv).join("");
    expect(readBack(file, batches, whole)).toEqual({ ok: true, failed: [] });
    expect(readBack(file.replace("0.214", "0.241"), batches, whole).ok).toBe(true); // value not present: unchanged
    const rows = file.split("\n");
    rows[300] = rows[300].replace(/,(\d+\.\d\d),/, (_m, v) => `,${(Number(v) + 1).toFixed(2)},`);
    const changed = rows.join("\n");
    expect(changed).not.toBe(file);
    expect(readBack(changed, batches, whole).ok).toBe(false);
  });

  const hasPython = (() => { try { execFileSync("python3", ["--version"]); return true; } catch { return false; } })();
  test.skipIf(!hasPython)("run for real: each check passes the copy check and prints its batch fingerprint; the writes rebuild the file", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "mmm-batches-"));
    mkdirSyncFs(path.join(dir, "exports"));
    for (const b of batches) {
      const out = execFileSync("bash", ["-c", b.check], { cwd: dir, encoding: "utf8" });
      expect(out).toContain("copy check ok");
      expect(out).toContain(`sha256 ${b.fingerprint}`);
    }
    for (const b of batches) execFileSync("bash", ["-c", b.write], { cwd: dir, encoding: "utf8" });
    const file = readFs(path.join(dir, PATH), "utf8");
    expect(readBack(file, batches, wholeFileFingerprint(batches.map((b) => b.fingerprint))).ok).toBe(true);
  }, 20_000); // runs the export at real scale in python3: about 3.5 s alone, past 5 s under load

  test.skipIf(!hasPython)("a copying slip fails the batch's copy check and names the week", () => {
    const weeks = structuredClone(FX.weeks);
    weeks[30].rows[0].spend = (Number(weeks[30].rows[0].spend) + 0.01).toFixed(2);
    const slip = planBatches(weeks, FX.constants, PATH, FX.rollups).find((b) => b.weeks.some((w) => w.start === weeks[30].start))!;
    const out = execFileSync("bash", ["-c", slip.check], { encoding: "utf8" });
    expect(out).toContain(`copy check failed for weeks: ['${weeks[30].start}']`);
  });
});

describe("Mmm-export states the batching, the inline-only rule, and both fingerprints; the golden carries both", () => {
  test("skill text: batches under 5,000 characters, working scripts inline only, stop rather than ask for a working file", () => {
    const m = flat(readUtf8(skillPath("mmm-export")).replace(/\*\*/g, ""));
    expect(/the copy check and the write run in batches of consecutive weeks, each command under 5,000 characters/.test(m)).toBe(true);
    expect(/Working scripts stay inline in the code tool\. Never write a script or working file to `\/tmp`, the session folder, `runs\/` or anywhere else, and never ask the customer for a working file: if a step can't be done inline, say so and stop\./.test(m)).toBe(true);
    expect(/the first batch creates the file with the header, each later batch appends/.test(m)).toBe(true);
    expect(/No second consent question: the one yes covers every batch\./.test(m)).toBe(true);
  });

  test("the golden's batch and whole-file fingerprints are real", () => {
    const g = readUtf8(golden("mmm-export", "mmm-export.2026-08-31_2026-09-13.md"));
    const csv = (g.match(/```csv\n([\s\S]*?)\n```/) ?? ["", ""])[1] + "\n";
    const [b, w] = [...g.matchAll(/`sha256:([0-9a-f]{64})`/g)].map((x) => x[1]);
    expect(b).toBe(createHash("sha256").update(csv).digest("hex"));
    expect(w).toBe(wholeFileFingerprint([b]));
  });
});

// =====================================================================
// The revenue rounding allowance with a row-level
// re-read guard. Spend and conversions stay exact.
// =====================================================================
describe("Copy check: exact, within the rounding bound after a re-read, or a failure", () => {
  const FX = JSON.parse(readUtf8("eval/synthetic-fixtures/copy-check/cases.json")) as {
    constants: FileConstants; cases: Record<string, { week: ExportWeek; reread: ExportWeek["rows"] | null; expect: string }>;
  };
  const asCopy = (w: ExportWeek): WeekCopy => ({ week: w.start, rollups: [],
    totals: { spend: Number(w.totals.spend), revenue: Number(w.totals.revenue), conversions: Number(w.totals.conversions) },
    rows: w.rows.map((r) => ({ channel: r.channel, spend: Number(r.spend), revenue: Number(r.revenue), conversions: Number(r.conversions) })) });
  const C = FX.cases;
  const rows = (rs: ExportWeek["rows"]) => rs.map((r) => ({ channel: r.channel, spend: Number(r.spend), revenue: Number(r.revenue), conversions: Number(r.conversions) }));

  test("(a) exact match passes outright, with no disclosure line", () => {
    const r = copyCheck([asCopy(C.a_exact.week)]);
    expect(r[0].status).toBe("exact");
    expect(roundingDisclosure(r)).toBeNull();
  });

  test("(b) a two-cent gap within the bound passes only after a re-read matching every row; the README line carries the run's numbers", () => {
    const r = copyCheck([asCopy(C.a_exact.week), asCopy(C.b_two_cent_gap_reread_identical.week)]);
    expect(r[1].status).toBe("within-bound");
    expect(r[1].boundCents).toBe(10);
    expect(rereadMismatches(r[1].week, rows(C.b_two_cent_gap_reread_identical.week.rows), rows(C.b_two_cent_gap_reread_identical.reread!))).toEqual([]);
    expect(roundingDisclosure(r)).toBe("Weekly channel revenue is exactly as Attribution served it. In 1 of 2 weeks the rows add up to the weekly total plus or minus up to 2 cents, most likely because each row is rounded to the cent before the total is computed (Attribution hasn't confirmed this).");
  });

  test("(c) a two-cent gap where the re-read shows a transposed digit fails, naming the week and channel", () => {
    const w = C.c_two_cent_gap_reread_transposed;
    expect(copyCheck([asCopy(w.week)])[0].status).toBe("within-bound");
    expect(rereadMismatches(w.week.start, rows(w.week.rows), rows(w.reread!))).toEqual(["2026-04-06 · Webinars"]);
  });

  test("(d) a gap beyond the bound fails outright; spend or conversions off by a cent fail too", () => {
    expect(copyCheck([asCopy(C.d_gap_over_bound.week)])[0].status).toBe("beyond-bound");
    const sp = asCopy(C.a_exact.week); sp.totals.spend += 0.01;
    expect(copyCheck([sp])[0].status).toBe("beyond-bound");
  });

  const hasPython = (() => { try { execFileSync("python3", ["--version"]); return true; } catch { return false; } })();
  test.skipIf(!hasPython)("the real batch check and re-read commands give the same four outcomes", () => {
    const run = (cmd: string) => execFileSync("bash", ["-c", cmd], { encoding: "utf8" });
    const check = (w: ExportWeek) => planBatches([w], FX.constants, "exports/x.csv", [])[0].check;
    expect(run(check(C.a_exact.week))).toContain("copy check ok");
    const b = run(check(C.b_two_cent_gap_reread_identical.week));
    expect(b).toContain("copy check ok");
    expect(b).toContain("within the rounding bound, re-read before writing: [('2026-03-30', '0.02')]");
    expect(run(rereadCommand("2026-03-30", C.b_two_cent_gap_reread_identical.week.rows, C.b_two_cent_gap_reread_identical.reread!))).toContain("re-read matches 2026-03-30");
    expect(run(rereadCommand("2026-04-06", C.c_two_cent_gap_reread_transposed.week.rows, C.c_two_cent_gap_reread_transposed.reread!))).toContain("re-read differs: 2026-04-06 \u00b7 Webinars");
    expect(run(check(C.d_gap_over_bound.week))).toContain("copy check failed for weeks: ['2026-04-27']");
    expect(rereadCommand("2026-04-06", C.c_two_cent_gap_reread_transposed.week.rows, C.c_two_cent_gap_reread_transposed.reread!).length).toBeLessThan(COMMAND_BUDGET);
  });

  test("the skill states the allowance, the re-read guard, no runtime loosening or override, failure-only gaps, and the approved fingerprint", () => {
    const m = flat(readUtf8(skillPath("mmm-export")).replace(/\*\*/g, ""));
    expect(/Spend and conversions must match exactly\./.test(m)).toBe(true);
    expect(/the week passes only after a fresh foreground read of that week, with the code tool comparing every copied row against the re-read row, exactly, to the cent\. Any row that differs stops the write and names the week and channel\./.test(m)).toBe(true);
    expect(/Never loosen the bound at runtime, and never offer the customer an override of it\./.test(m)).toBe(true);
    expect(/When the check passes, its sums stay out of the reply; when it fails, show the gap for each failing week: the week, the copied sum, the served total, and the difference\./.test(m)).toBe(true);
    expect(/The whole-file fingerprint is the SHA-256 of the batch fingerprints in order, one per line/.test(m)).toBe(true);
  });
});

// =====================================================================
// Over the step cap, staging is the default: the
// first-ranked test (zero on every measure first) goes in the box; the next
// is queued as "the next test, not running yet" with its trigger and date.
// =====================================================================

/** A box that prescribes over-cap tests must stage them: one numbered pause test, the next queued with a trigger and date. */
function stagedOverCap(box: string): boolean {
  const overCap = /over the (?:\d+% )?(?:per-period )?cap/i.test(box);
  if (!overCap) return true;
  const numberedTests = (box.match(/^\d+\. \*\*Pause\b/gm) ?? []).length;
  const queued = /\*\*The next test, not running yet:/.test(box) && /\*\*Trigger\*\* - starts on \d{4}-\d{2}-\d{2}/.test(box);
  return numberedTests === 1 && queued;
}

describe("Over the step cap, staging is the default", () => {
  const FX = "eval/synthetic-fixtures/staged-tests";
  const G = readUtf8(golden("briefing", "staged-tests.2026-Q3.md"));
  const box = G.slice(G.indexOf("## 5. What you should do"), G.indexOf("Our rules: your decision framework"));

  test("the rule lives in DF-STEP, the B2B override (zero on every measure first) and the briefing", () => {
    const df = flat(readUtf8(DF_PATH));
    expect(/\*\*Over the cap, staging is the default\*\*/.test(df)).toBe(true);
    expect(/prescribe the \*\*first-ranked test only\*\*/.test(df) && /\*\*"the next test, not running yet"\*\*, with what would trigger it and when/.test(df)).toBe(true);
    expect(/never the default and never an offer in place of staging/.test(df)).toBe(true);
    const b2b = flat(readUtf8(brainDocPath("b2b-enterprise-slg", "decision-framework.md")));
    expect(/## DF-STEP - B2B override/.test(b2b) && /\*\*The staging order: zero on every measure first\.\*\*/.test(b2b)).toBe(true);
    expect(/It starts once the first test is judged, on that test's re-check date/.test(b2b)).toBe(true);
    const br = flat(readUtf8(skillPath("briefing")));
    expect(/\*\*When the tests together exceed the cap, stage them by default\*\*/.test(br)).toBe(true);
    expect(/\*\*Over the cap, stage\.\*\*/.test(br)).toBe(true);
  });

  test("the golden: one test in the box, the next queued with its trigger and dates, the run-both choice left to the buyer", () => {
    expect(stagedOverCap(box)).toBe(true);
    expect(/^1\. \*\*Pause the LinkedIn campaign groups "Thought Leadership" and "Website Visits"/m.test(box)).toBe(true);
    expect(/^\d+\. \*\*Pause the Google/m.test(box)).toBe(false);
    expect(/\*\*The next test, not running yet: pause the Google Ads campaign "Search - Generic"/.test(box)).toBe(true);
    expect(/re-check: 2027-04-05/.test(box)).toBe(true);
    expect(/If you'd rather run both now, say so: that's your call\./.test(box)).toBe(true);
    expect(box.includes("?")).toBe(false);
  });

  test("both tests prescribed over the cap, with staging only offered, fails", () => {
    const bothOverCap = [
      "## 5. What you should do",
      "2. **Pause the three zero-return LinkedIn campaign groups for one sales cycle - as a test, not a cut.**",
      "3. **Pause Search - Generic for one sales cycle - as a test, not a cut.**",
      "",
      "Each test alone moves less than the 25% per-period cap on spend changes. Together they move 38.0% of last quarter's spend, which is over the cap (per DF-STEP). Staging them, LinkedIn first and Google next, avoids that, at the cost of another quarter of Google spend.",
    ].join("\n");
    expect(stagedOverCap(bothOverCap)).toBe(false);
  });

  test("the golden's figures trace to the fixture, the recorded code-tool run, or the config (no-math)", () => {
    const missing = untracedTokens(G, readUtf8(`${FX}/reads.md`), readUtf8(`${FX}/code-tool.md`), readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md")));
    expect([...missing]).toEqual([]);
  });
});
