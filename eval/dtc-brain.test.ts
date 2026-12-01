import { describe, expect, test } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseSkill,
  findAllSkills,
  findDtcSkills,
  findSharedSkills,
  type ParsedSkill,
} from "./helpers/skill-parser.js";
import {
  extractNumericTokens,
  untracedTokens,
} from "./helpers/number-extractor.js";
import {
  parseDashboardRows,
  bucketLeaks,
  IndentCorruptionError,
} from "./helpers/leaf-walker.js";
import {
  findScaleCandidates,
  passesWinningGate,
} from "./helpers/threshold-gate.js";
import { alwaysOnBlock, brainDocPath, docPath, goldenPath, skillPath, withTopics } from "../scripts/plugin-paths.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}

function readJson(rel: string): any {
  return JSON.parse(readUtf8(rel));
}

const BRAIN_CONFIG_TEMPLATE = readUtf8(
  brainDocPath("dtc-ecommerce", "brain-config.md"),
);

const ALL_SKILLS = findAllSkills(REPO_ROOT);
const DTC_SKILLS = findDtcSkills(REPO_ROOT);
const SHARED_SKILLS = findSharedSkills(REPO_ROOT);

function skillByName(name: string): ParsedSkill {
  const s = ALL_SKILLS.find((k) => k.name === name);
  if (!s) throw new Error(`skill not found: ${name}`);
  return s;
}

// =====================================================================
// A. Skill semantic structure (asserted once; complements the linter)
// =====================================================================

describe("A. DTC skill semantic structure", () => {
  // Per-brain files own only their own count (DTC=8; no global count any new
  // brain must renumber). The repo-wide "every skill has 3-5 trigger phrases"
  // invariant, and the shared-skill count/brain-name, live in eval/shared.test.ts
  // where they iterate findAllSkills and cover every brain at once.
  test("6 DTC skills are discovered", () => {
    expect(DTC_SKILLS.length).toBe(6);
  });

  test("every DTC skill names brain dtc-ecommerce", () => {
    for (const s of DTC_SKILLS) expect(s.brain).toBe("dtc-ecommerce");
  });
});

// =====================================================================
// B. Trigger-phrase coverage + disambiguation (replaces the
//    "live matcher fires the right skill" — Vitest can't exercise the
//    Claude Code runtime, so we check description content properties.)
// =====================================================================

describe("B. Trigger-phrase disambiguation (DTC)", () => {
  // The repo-wide "every description leads with trigger language" invariant lives
  // in eval/shared.test.ts. These two remain here: they are DTC-specific
  // disambiguations between DTC skills.
  test("\"how did ChatGPT do last week\" → ai-referral-tracker (not weekly-pacing-review)", () => {
    const air = skillByName("ai-referral-tracker");
    const wpr = skillByName("weekly-pacing-review");
    const airDesc = air.description.toLowerCase();
    const wprDesc = wpr.description.toLowerCase();

    expect(
      airDesc.includes("chatgpt") || airDesc.includes("ai referral"),
      "ai-referral-tracker description must reference ChatGPT or AI referral",
    ).toBe(true);
    expect(
      wprDesc.includes("chatgpt"),
      "weekly-pacing-review must NOT name ChatGPT in its description (would steal the trigger)",
    ).toBe(false);
  });

  test("\"should I cut Meta\" → budget-reallocation-grounded (not profit-leak-finder)", () => {
    const brg = skillByName("budget-reallocation-grounded");
    const plf = skillByName("profit-leak-finder");
    const brgDesc = brg.description.toLowerCase();
    const plfDesc = plf.description.toLowerCase();

    expect(
      /cut|shift|reallocate|move budget/.test(brgDesc),
      "budget-reallocation-grounded must declare cut/shift/reallocate triggers",
    ).toBe(true);
    expect(
      /cut|shift|reallocate|move budget/.test(plfDesc),
      "profit-leak-finder must NOT claim cut/shift/reallocate (its domain is finding losses, not moving money)",
    ).toBe(false);
  });
});

// =====================================================================
// C. Architecture-assumption tests (guard the rules every skill inherits)
// =====================================================================

describe("C. Architecture assumptions (shared skills)", () => {
  // The two repo-wide invariants that used to live here — no-skill-invokes-skill
  // and no-cache-terminology — moved to eval/shared.test.ts (iterating
  // findAllSkills) so they cover every brain's skills once. What remains is
  // shared-skill-specific.
  test("every shared skill that references another names the reference-pattern rule", () => {
    // Each shared skill explicitly declares it is a reference, not an invocable function.
    // Block C exists to keep runnable skills from hiding in shared/ as unlabeled
    // reference patterns. orientation, mmm-export, and recap
    // are the three DELIBERATELY runnable shared skills, all
    // brain-agnostic by design, so they are exempt; every other shared skill
    // must declare itself a reference.
    // Briefing is the fourth deliberately runnable shared skill.
    // Keyword-leak-report and handoff-list are the fifth and sixth.
    // The three analyses that serve both brains (AI-assistant traffic, journey patterns, the platform check).
    const RUNNABLE_SHARED = new Set(["orientation", "mmm-export", "recap", "briefing", "keyword-leak-report", "handoff-list", "dashboard",
      "ai-referral-tracker", "journey-patterns", "platform-vs-attributed-credit-check"]);
    for (const s of SHARED_SKILLS.filter(
      (k) => !RUNNABLE_SHARED.has(k.name),
    )) {
      expect(
        /reference/i.test(s.body) &&
          /does not invoke one skill from another|consuming skill includes this logic/i.test(
            s.body,
          ),
        `${s.name}: must declare itself a reference pattern and disclaim Claude Code skill-invokes-skill`,
      ).toBe(true);
    }
  });

  test("orientation declares the bias-toward-redundant-call rule", () => {
    const o = skillByName("orientation");
    expect(
      /redundant\s+call/i.test(o.body) &&
        /already.*visible.*conversation|in conversation context/i.test(o.body),
      "orientation must articulate the redundant-call > stale-context bias",
    ).toBe(true);
  });
});

// =====================================================================
// D. No-math regression guard (highest priority per phase-5 scope).
//    For each DTC skill, every numeric token in its golden output must
//    appear either in the source fixture's response markdown OR in the
//    brain-config (legitimate disclosure of a configured threshold).
// =====================================================================

describe("D. No-math regression guard (per skill)", () => {
  const FIXTURE_2024_07_01 = readJson(
    "eval/fixtures/get_dashboard_report.2024-07-01_2024-07-07.json",
  ).response_markdown as string;
  const FIXTURE_2024_06_24 = readJson(
    "eval/fixtures/get_dashboard_report.2024-06-24_2024-06-30.json",
  ).response_markdown as string;
  const COMPARISON_WEEKLY = readJson(
    "eval/synthetic-fixtures/get_dashboard_comparison.weekly.json",
  ).response_markdown as string;

  test("profit-leak-finder: every numeric output traces to source", () => {
    const golden = readUtf8(
      goldenPath("profit-leak-finder.2024-07-01_2024-07-07.md"),
    );
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      BRAIN_CONFIG_TEMPLATE,
    );
    expect(
      missing,
      `profit-leak-finder: ${[...missing].join(", ")} appear in output but not in fixture/config`,
    ).toEqual(new Set());
  });

  test("weekly-pacing-review: every numeric output traces to the fixtures/comparison/config or the brain-derived deltas", () => {
    const golden = readUtf8(
      goldenPath("weekly-pacing-review.2024-07-14.md"),
    );
    // Hybrid topline: Spend/Revenue/Profit deltas are warranted (they appear
    // in the comparison Summary fixture); Visits/Conversions deltas are
    // brain-derived (code tool) — the absolute -203 appears in the comparison
    // ΔConv cell, but the two PERCENT deltas are computed and appear in no
    // fixture, so they are supplied as an allowed brain-derived source,
    // exactly as budget-reallocation supplies its per-scenario sums.
    const brainDerivedDeltas = "-1.97% -37.45%";
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      FIXTURE_2024_06_24,
      COMPARISON_WEEKLY,
      BRAIN_CONFIG_TEMPLATE,
      brainDerivedDeltas,
    );
    expect(
      missing,
      `weekly-pacing-review: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("winning-creative-amplifier: every numeric output traces to source", () => {
    const golden = readUtf8(
      goldenPath("winning-creative-amplifier.2024-07-01_2024-07-07.md"),
    );
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      BRAIN_CONFIG_TEMPLATE,
    );
    expect(
      missing,
      `winning-creative-amplifier: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("platform-vs-attributed-credit-check: numbers trace to Attribution fixture + user-pasted platform values", () => {
    const golden = readUtf8(
      goldenPath("platform-vs-attributed-credit-check.2024-07-01_2024-07-07.md"),
    );
    // Platform values are the user's paste; they're stated in the golden's
    // header context. Build the allowed-sources set from the fixture + the
    // platform numbers the user provided.
    const platformPaste =
      "Meta reports $45,000 revenue, $11,500 spend, 4.06x ROAS for 2024-07-01 to 2024-07-07.";
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      BRAIN_CONFIG_TEMPLATE,
      platformPaste,
    );
    expect(
      missing,
      `platform-vs-attributed: ${[...missing].join(", ")} untraced (must come from fixture or user paste)`,
    ).toEqual(new Set());
  });

  test("budget-reallocation-grounded: every numeric output traces to source (per-leaf reads) or the brain-derived sums", () => {
    const golden = readUtf8(
      goldenPath("budget-reallocation-grounded.2024-07-01_2024-07-07.md"),
    );
    // The per-leaf figures must trace to the fixture/config. The two
    // per-scenario sums (spend-freed, revenue-at-risk) are brain-derived —
    // code-computed over the leaves, NOT present in the raw fixture — so
    // they are supplied as an allowed source, exactly as platform-vs-
    // attributed supplies the user-pasted platform values. (Verified by
    // the code tool: Aggressive Σspend/Σrev, Moderate Σspend/Σrev.)
    const brainDerivedSums =
      "spend-freed $26,438.10 revenue-at-risk $6,521.66 " +
      "spend-freed $10,528.69 revenue-at-risk $1,945.00";
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      BRAIN_CONFIG_TEMPLATE,
      brainDerivedSums,
    );
    expect(
      missing,
      `budget-reallocation: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("ai-referral-tracker: every numeric output traces to source", () => {
    const golden = readUtf8(
      goldenPath("ai-referral-tracker.2024-07-01_2024-07-07.md"),
    );
    const missing = untracedTokens(
      golden,
      FIXTURE_2024_07_01,
      BRAIN_CONFIG_TEMPLATE,
    );
    expect(
      missing,
      `ai-referral-tracker: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });
});

// =====================================================================
// E. Budget-reallocation computed ceiling — the skill now code-computes
//    per-scenario spend-freed + revenue-at-risk sums (brain-derived),
//    frames revenue-at-risk as a CEILING (not a forecast), keeps the two
//    sums separate (no net-benefit number), and preserves per-leaf detail.
//    (profit-leak-finder still ranks and does NOT sum — see block N.)
// =====================================================================

describe("E. budget-reallocation: code-computed spend-freed + revenue-at-risk ceiling", () => {
  const golden = readUtf8(
    goldenPath("budget-reallocation-grounded.2024-07-01_2024-07-07.md"),
  );

  test("computes per-scenario spend-freed and revenue-at-risk, labeled brain-derived, operation shown", () => {
    expect(/spend-freed:?\s*\$[\d,]+\.\d{2}/i.test(golden), "spend-freed sum present").toBe(true);
    expect(/revenue-at-risk:?\s*\$[\d,]+\.\d{2}/i.test(golden), "revenue-at-risk sum present").toBe(true);
    expect(/the brain's calculation/i.test(golden), "sums labeled the brain's calculation").toBe(true);
    expect(/code tool|Σ|sum of/i.test(golden), "the summing operation is shown").toBe(true);
  });

  test("revenue-at-risk is a ceiling with the incrementality caveat, never a point forecast", () => {
    expect(/ceiling/i.test(golden), "revenue-at-risk framed as a ceiling").toBe(true);
    expect(
      /incremental|holdout|media-mix|other touches/i.test(golden),
      "incrementality caveat present",
    ).toBe(true);
    const FORBIDDEN_FORECAST = [/you'?ll lose \$/i, /you will lose \$/i, /you'?ll save \$/i];
    for (const p of FORBIDDEN_FORECAST) {
      expect(p.test(golden), `forbidden point-forecast phrasing: ${p}`).toBe(false);
    }
  });

  test("no single net-benefit number (the two sums stay separate)", () => {
    const FORBIDDEN_NET = [/net\s+(you\s+)?save/i, /net\s+benefit\b/i, /net\s+savings/i, /net\s+gain/i];
    for (const p of FORBIDDEN_NET) {
      expect(p.test(golden), `forbidden net-benefit phrasing: ${p}`).toBe(false);
    }
  });

  test("spend-freed is 'freed', not 'saved'", () => {
    expect(/freed/i.test(golden), "spend-freed must say freed").toBe(true);
  });

  test("revenue-at-risk caveat is bidirectional in the golden (ceiling + floor/understate, upper-funnel)", () => {
    expect(/ceiling/i.test(golden), "ceiling for direct-response").toBe(true);
    expect(/floor|understate/i.test(golden), "floor / understate for upper-funnel").toBe(true);
    expect(/upper-funnel|assist/i.test(golden), "names upper-funnel / assist").toBe(true);
  });

  test("per-leaf detail preserved (at least 17 distinct dollar amounts)", () => {
    const dollarMatches = golden.match(/\$\d[\d,]*\.\d{2}/g) ?? [];
    expect(
      dollarMatches.length,
      `budget-reallocation should keep per-leaf detail; saw ${dollarMatches.length} dollar figures`,
    ).toBeGreaterThanOrEqual(17);
  });
});

// =====================================================================
// F. Synthetic-fixture tests (the three paths real demo data doesn't cover)
// =====================================================================

describe("F. Synthetic fixture branches", () => {
  test("profit-leak-finder: Fix-bucket synthetic leaf classifies as Fix", () => {
    const fx = readJson(
      "eval/synthetic-fixtures/profit-leak-finder.fix-bucket.json",
    );
    const rows = parseDashboardRows(fx.response_markdown);
    const buckets = bucketLeaks(rows, {
      killLossThreshold: -500,
      fixLossThreshold: -100,
      minSpendForVerdict: 200,
    });
    expect(buckets.fix.length).toBe(1);
    expect(buckets.kill.length).toBe(0);
    expect(buckets.watch.length).toBe(0);
    expect(buckets.belowMinSpend.length).toBe(0);
    expect(buckets.fix[0].channelName).toBe("Test Channel");
    expect(buckets.fix[0].profitLoss).toBe("-$250.00");
  });

  test("profit-leak-finder: indent-corrupted fixture raises IndentCorruptionError (loud, not silent)", () => {
    const fx = readJson(
      "eval/synthetic-fixtures/profit-leak-finder.indent-corrupted.json",
    );
    expect(() => parseDashboardRows(fx.response_markdown)).toThrow(
      IndentCorruptionError,
    );
  });

  test("winning-creative-amplifier: three-threshold gate qualifies exactly one of four leaves", () => {
    const fx = readJson(
      "eval/synthetic-fixtures/winning-creative-amplifier.three-threshold-gate.json",
    );
    const rows = parseDashboardRows(fx.response_markdown);
    const candidates = findScaleCandidates(rows, {
      scaleProfitFloor: 500,
      scaleSpendCeiling: 2000,
      scaleMinConversions: 5,
    });
    expect(candidates.length).toBe(1);
    expect(candidates[0].channelName).toBe("Winner");

    // And the three failures are diagnosable
    const named = Object.fromEntries(rows.map((r) => [r.channelName, r]));
    const cfg = {
      scaleProfitFloor: 500,
      scaleSpendCeiling: 2000,
      scaleMinConversions: 5,
    };
    expect(passesWinningGate(named["Winner"], cfg)).toBe(true);
    expect(passesWinningGate(named["FailsProfit"], cfg)).toBe(false);
    expect(passesWinningGate(named["FailsSpend"], cfg)).toBe(false);
    expect(passesWinningGate(named["FailsConv"], cfg)).toBe(false);
  });
});

// =====================================================================
// F2. Header-aware dashboard parser. The server added a ROAS column
//     after the synthetic fixtures were frozen, so column
//     POSITIONS differ between the ROAS-bearing demo fixtures and the
//     legacy (no-ROAS) synthetic fixtures. parseDashboardRows must read
//     by header NAME, not fixed index, so every field stays correct in
//     both shapes (a positional parser would read Revenue as Profit on
//     the ROAS-bearing fixture).
// =====================================================================

describe("F2. Header-aware dashboard parser (ROAS present or absent)", () => {
  test("ROAS-bearing demo fixture: roas populated and later columns not shifted", () => {
    const fx = readJson(
      "eval/fixtures/get_dashboard_report.2024-07-01_2024-07-07.json",
    );
    const rows = parseDashboardRows(fx.response_markdown);
    const google = rows.find((r) => r.channelName === "Google");
    expect(google, "Google row present").toBeTruthy();
    // ROAS column read by name...
    expect(google!.roas).toBe("1.29x");
    // ...and Profit (loss) still maps to Profit, not to the shifted Revenue
    // cell a positional parser would have grabbed.
    expect(google!.spend).toBe("$17,348.77");
    expect(google!.revenue).toBe("$22,301.67");
    expect(google!.profitLoss).toBe("$4,952.90");
  });

  test("legacy no-ROAS synthetic fixture: roas empty, other columns correct", () => {
    const fx = readJson(
      "eval/synthetic-fixtures/profit-leak-finder.fix-bucket.json",
    );
    const rows = parseDashboardRows(fx.response_markdown);
    const leaf = rows.find((r) => r.channelName === "Test Channel");
    expect(leaf, "Test Channel row present").toBeTruthy();
    expect(leaf!.roas).toBe(""); // no ROAS column in this fixture
    expect(leaf!.profitLoss).toBe("-$250.00");
  });
});

// =====================================================================
// G. Tool composition (each DTC skill declares its tool usage explicitly)
// =====================================================================

// The six MVP skills compose get_dashboard_report. The advanced-
// tool skills compose a different report tool each, so the
// get_dashboard_report iteration below is narrowed to the MVP six (a reviewed
// supersede of the former all-DTC iteration) and each advanced skill gets its
// own composition assertion.
const MVP_SIX = [
  "weekly-pacing-review",
  "profit-leak-finder",
  "winning-creative-amplifier",
  "platform-vs-attributed-credit-check",
  "budget-reallocation-grounded",
  "ai-referral-tracker",
];

describe("G. Tool composition", () => {
  test("every MVP skill names get_dashboard_report in its Required tools section", () => {
    for (const name of MVP_SIX) {
      const requiredTools = skillByName(name).sections["Required tools"] ?? "";
      expect(
        requiredTools.includes("get_dashboard_report"),
        `${name}: Required tools section must name get_dashboard_report`,
      ).toBe(true);
    }
  });

  test("cohort-payback-review composes get_cohort_report (not get_dashboard_report)", () => {
    const s = skillByName("cohort-payback-review");
    const tools = s.sections["Required tools"] ?? "";
    expect(tools.includes("get_cohort_report"), "must name get_cohort_report").toBe(true);
    // It deliberately avoids get_dashboard_report (different basis, rule 10).
    expect(
      /does\s+\*\*not\*\*\s+call `get_dashboard_report`|NOT.{0,20}get_dashboard_report/i.test(s.body),
      "must state it does not call get_dashboard_report (basis separation)",
    ).toBe(true);
  });

  test("journey-patterns composes get_paths_report (not get_dashboard_report)", () => {
    const s = skillByName("journey-patterns");
    const tools = s.sections["Required tools"] ?? "";
    expect(tools.includes("get_paths_report"), "must name get_paths_report").toBe(true);
    expect(
      /does\s+\*\*not\*\*\s+call `get_dashboard_report`|NOT.{0,20}get_dashboard_report/i.test(s.body),
      "must state it does not call get_dashboard_report (basis separation)",
    ).toBe(true);
  });

  test("weekly-pacing-review describes TWO get_dashboard_report calls (current + prior windows)", () => {
    const wpr = skillByName("weekly-pacing-review");
    const protocol = wpr.sections["Protocol"] ?? "";
    expect(
      /two|twice/i.test(wpr.sections["What this skill does"] ?? "") ||
        /two|twice/i.test(protocol),
      "weekly-pacing-review must declare it makes two calls",
    ).toBe(true);
    expect(
      /current_window/.test(protocol) && /prior_window/.test(protocol),
      "weekly-pacing-review Protocol must name both windows by config token",
    ).toBe(true);
  });

  test("every DTC skill names primary_conversion_event in Required configuration", () => {
    for (const s of DTC_SKILLS) {
      const reqCfg = s.sections["Required configuration"] ?? "";
      expect(
        reqCfg.includes("primary_conversion_event") ||
          reqCfg.includes("conversion_event_name"),
        `${s.name}: Required configuration must reference the conversion event config field`,
      ).toBe(true);
    }
  });

  test("budget-reallocation-grounded names its action-label + shift config fields", () => {
    const brg = skillByName("budget-reallocation-grounded");
    const reqCfg = brg.sections["Required configuration"] ?? "";
    expect(reqCfg.includes("kill_loss_threshold")).toBe(true);
    expect(reqCfg.includes("fix_loss_threshold")).toBe(true);
    expect(reqCfg.includes("max_spend_shift_per_period")).toBe(true);
    // It is now rank-based: the old min_spend_for_verdict gate is gone
    // entirely (renamed to materiality_floor and read only by
    // profit-leak-finder). The string must not appear at all.
    expect(reqCfg.includes("min_spend_for_verdict")).toBe(false);
  });
});

// =====================================================================
// H. Default-reliance disclosure
// =====================================================================

describe("H. Default-reliance disclosure", () => {
  test("output-formatting README declares the canonical disclosure rule referencing §8 rule 6", () => {
    const outFmt = readUtf8(docPath("output-formatting"));
    expect(
      /default-reliance/i.test(outFmt) && /§8 rule 6|the loud-defaults rule/.test(outFmt),
      "output-formatting must declare the canonical default-reliance rule and tie to SPEC §8 rule 6",
    ).toBe(true);
  });

  test("every DTC skill that reads a default-marked threshold declares a disclosure pattern", () => {
    // Skills that DON'T read any threshold-class config are exempt — they
    // have no defaulted value to disclose. Exempt: platform-vs-attributed
    // (no thresholds, just side-by-side) and ai-referral-tracker (surfacing
    // skill, no verdicts).
    const EXEMPT = new Set([
      "platform-vs-attributed-credit-check",
      "ai-referral-tracker",
      // Advanced-tool skills that read no default-marked threshold: they read
      // and compare served values (cohort) / surface patterns (journey), with
      // no verdict threshold of their own to disclose.
      "cohort-payback-review",
      "journey-patterns",
    ]);
    for (const s of DTC_SKILLS) {
      if (EXEMPT.has(s.name)) continue;
      const allText = s.body.toLowerCase();
      const hasDisclosurePattern =
        /haven'?t customized/.test(allText) ||
        /default-reliance/.test(allText) ||
        /default.*marker/.test(allText);
      expect(
        hasDisclosurePattern,
        `${s.name}: must surface default-reliance per SPEC §8 rule 6`,
      ).toBe(true);
    }
  });
});

// =====================================================================
// I. Config sensitivity (textual — the skills' Protocol sections must
//    explicitly read the config fields by name so a future config rename
//    is caught by lint/test rather than silently mis-defaulting)
// =====================================================================

describe("I. Config sensitivity (textual)", () => {
  test("profit-leak-finder Protocol names kill_loss_threshold and fix_loss_threshold by name", () => {
    const plf = skillByName("profit-leak-finder");
    expect(plf.body.includes("kill_loss_threshold")).toBe(true);
    expect(plf.body.includes("fix_loss_threshold")).toBe(true);
  });

  test("winning-creative-amplifier names all three scale thresholds by name", () => {
    const wca = skillByName("winning-creative-amplifier");
    expect(wca.body.includes("scale_profit_floor")).toBe(true);
    expect(wca.body.includes("scale_spend_ceiling")).toBe(true);
    expect(wca.body.includes("scale_min_conversions")).toBe(true);
  });

  test("pick-conversion-event handles missing primary_conversion_event explicitly", () => {
    const pce = skillByName("pick-conversion-event");
    expect(
      /primary_conversion_event.*missing/i.test(pce.body) ||
        /missing.*primary_conversion_event/i.test(pce.body),
      "pick-conversion-event must surface the gap when primary_conversion_event is missing",
    ).toBe(true);
  });

  test("pick-conversion-event refuses customer-segment questions instead of silently substituting", () => {
    const pce = skillByName("pick-conversion-event");
    expect(
      /stop and explain|not available/i.test(pce.body) &&
        /new-vs-returning-split/.test(pce.body),
      "pick-conversion-event must redirect (V2) instead of silently picking all_orders",
    ).toBe(true);
  });
});

// =====================================================================
// The always-on rules have one home, plugin/attribution-brain/always-on.md.
// Their anchors are the one-home list, scripts/guards/one-home-anchors.json, checked in eval/one-home.test.ts.
// =====================================================================

// =====================================================================
// S2. First-contact gate — improvisable-floor guard.
//    The gate text itself must name all four arc verbs and keep a
//    turn-observable trigger (get_project_context + re-auth, NOT session-
//    state inference), because those are the floor when the first-run skill
//    is not selected. Slices rule 10 of the rules file.
// =====================================================================

describe("S2. First-contact gate names the four verbs + turn-observable trigger", () => {
  const RULES = alwaysOnBlock();
  const start = RULES.indexOf("10. **First-contact gate.");
  const end = RULES.indexOf("11. **Ask-then-write", start + 1);
  const GATE = RULES.slice(start, end).replace(/\s+/g, " ").replace(/[*`]/g, "");

  test("the rules file's gate names all four verbs and a turn-observable trigger", () => {
    for (const verb of ["identity confirm", "entitlement statement", "data-health", "vertical confirm"]) {
      expect(GATE.includes(verb), `gate missing the improvisable-floor verb: ${verb}`).toBe(true);
    }
    expect(/get_project_context/.test(GATE), "gate must name the mandated get_project_context call").toBe(true);
    expect(/re-authenticat/i.test(GATE), "gate must carry the re-auth clause").toBe(true);
    expect(/before answering/i.test(GATE), "gate must fire before answering").toBe(true);
    expect(
      /do not infer it from session state/i.test(GATE),
      "gate trigger must stay turn-observable, not session-state inference",
    ).toBe(true);
    // Arc ordering: no report/data read before the human confirms identity.
    expect(
      /do not call any report or data tool until the human has confirmed the project identity/i.test(GATE),
      "gate must bar any report/data read before identity is confirmed (#33)",
    ).toBe(true);
  });
});

// Block K (config-resolution precedence guard rule 9) is brain-neutral
// — it guards a shared/ doc and a repo-wide every-skill reference. It moved to
// eval/shared.test.ts alongside the other shared-doc presence guards.

// =====================================================================
// L. Contribution-margin relabel guard (no-math integrity).
//    The brain reads the MCP's gross Profit (loss) column; it does NOT
//    compute contribution margin. Locks the north-star label to what the
//    brain measures, and keeps the variable-cost block marked out-of-scope,
//    so a future edit can't quietly reintroduce a margin claim the brain
//    cannot honor. Presence-anchor pattern (siblings: blocks J, K).
// =====================================================================

describe("L. Contribution-margin relabel guard", () => {
  const CONFIG = readUtf8(brainDocPath("dtc-ecommerce", "brain-config.md"));

  test("brain-config names the relabeled north-star metric", () => {
    expect(
      /primary_metric:\s*`attributed_profit_after_media_spend_net_of_refunds`/.test(CONFIG),
      "brain-config must state the north-star as 'attributed profit after media spend, net of refunds'",
    ).toBe(true);
  });

  test("brain-config carries the contribution-margin OUT-OF-SCOPE boundary", () => {
    expect(
      /out of scope[\s\S]{0,80}contribution margin/i.test(CONFIG) ||
        /contribution margin[\s\S]{0,160}(out of scope|not in the returned data|violate (the )?no-math)/i.test(
          CONFIG,
        ),
      "brain-config must mark contribution margin out of scope and tie it to no-math",
    ).toBe(true);
  });

  test("brain-config primary_metric is the relabeled metric, not contribution_margin", () => {
    const m = CONFIG.match(/primary_metric:\s*`([^`]+)`/);
    expect(m, "primary_metric line not found in brain-config.md").not.toBeNull();
    expect(m![1]).not.toBe("contribution_margin");
    expect(
      /attributed_profit/i.test(m![1]),
      `primary_metric should be the relabeled metric, got: ${m?.[1]}`,
    ).toBe(true);
  });

  test("brain-config variable-cost block is marked OUT OF SCOPE / applied by no skill", () => {
    expect(
      /out of scope/i.test(CONFIG) &&
        /no skill applies|applied by no skill/i.test(CONFIG),
      "variable-cost block must carry the out-of-scope / not-applied marker",
    ).toBe(true);
  });
});

// =====================================================================
// M. weekly-pacing-review code-computed delta pilot (no-math staging).
//    The first skill to compute via the code tool. Skill-content
//    assertions (like the golden-trace style): the protocol routes the
//    week-over-week delta through the code-execution tool with inputs
//    shown, labels it brain-derived, keeps the model out of the
//    arithmetic, and carries the look-forward immaturity refusal. Also
//    confirms the staging ledger marks the skill adopted (pilot).
// =====================================================================

describe("M. weekly-pacing-review code-computed delta pilot", () => {
  const body = skillByName("weekly-pacing-review").body;

  test("routes the week-over-week delta through the code-execution tool", () => {
    expect(
      /code-execution tool/i.test(body),
      "weekly-pacing-review must name the code-execution tool",
    ).toBe(true);
    expect(
      /week-over-week delta/i.test(body),
      "weekly-pacing-review must compute the week-over-week delta",
    ).toBe(true);
  });

  test("shows inputs/operation and labels the delta brain-derived", () => {
    expect(
      /inputs (read )?and the operation/i.test(body),
      "must show the inputs and the operation run",
    ).toBe(true);
    expect(
      /brain-derived|the brain's calculation/i.test(body),
      "the computed delta must be labeled brain-derived",
    ).toBe(true);
  });

  test("keeps the model out of the arithmetic", () => {
    expect(
      /the model never does/i.test(body),
      "must state the model never does the arithmetic itself",
    ).toBe(true);
  });

  test("references conversion_settling_days as the forward settling field", () => {
    expect(
      /conversion_settling_days/.test(body),
      "maturity labeling must read conversion_settling_days",
    ).toBe(true);
  });

  test("maturity is a three-state label (incomplete / provisional / settled)", () => {
    // Incomplete → withholds the delta
    expect(
      /incomplete[\s\S]{0,220}(withhold|withheld)/i.test(body) ||
        /(withhold|withheld)[\s\S]{0,220}incomplete/i.test(body),
      "an incomplete window must withhold the delta",
    ).toBe(true);
    // Provisional (complete but settling) → computes AND shows, with the caveat
    expect(
      /provisional/i.test(body) &&
        /still settling|settling/i.test(body) &&
        /show/i.test(body),
      "a provisional window must compute-and-show the delta with the settling caveat",
    ).toBe(true);
    // Settled → clean delta
    expect(
      /clean[\s\S]{0,120}settled|settled[\s\S]{0,120}clean/i.test(body),
      "a settled window must show the clean delta",
    ).toBe(true);
  });

  test("discloses reliance on the default settling horizon", () => {
    expect(
      /conversion_settling_days/.test(body) && /haven'?t customized/i.test(body),
      "must disclose default-reliance on conversion_settling_days when still marked",
    ).toBe(true);
  });

  test("staging ledger marks weekly-pacing-review adopted (pilot)", () => {
    const doc = readUtf8(docPath("no-math-discipline"));
    expect(
      /weekly-pacing-review\s*\|\s*\*\*adopted \(pilot\)\*\*/i.test(doc),
      "staging ledger must mark weekly-pacing-review adopted (pilot)",
    ).toBe(true);
  });

  // -------------------------------------------------------------------
  // Hybrid five-metric topline. The pilot
  // above SURVIVES, scoped to the Visits/Conversions residual; these add
  // the hybrid contract on top. Block G's "TWO get_dashboard_report calls"
  // still holds — the two dashboard reads supply Visits/Conversions.
  // -------------------------------------------------------------------
  test("reads Spend/Revenue/Profit from get_dashboard_comparison's server Summary (warranted)", () => {
    expect(
      /get_dashboard_comparison/.test(body),
      "must call get_dashboard_comparison for the warranted deltas",
    ).toBe(true);
    expect(
      /## Summary/.test(body) && /Spend[\s\S]{0,40}Revenue[\s\S]{0,40}Profit/i.test(body),
      "must read Spend/Revenue/Profit from the comparison Summary",
    ).toBe(true);
    // Warranted deltas are NOT recomputed by the model (rule 11 / rule 13).
    expect(
      /does\s+\*\*not\*\*\s+recompute|not recomputed|never recompute/i.test(body),
      "the warranted Spend/Revenue/Profit deltas must not be recomputed",
    ).toBe(true);
  });

  test("passes explicit A/B windows to BOTH the comparison and the paired dashboards", () => {
    expect(
      /start_a[\s\S]{0,40}end_a[\s\S]{0,60}start_b[\s\S]{0,40}end_b/i.test(body),
      "comparison must be called with explicit A/B windows",
    ).toBe(true);
    expect(
      /same explicit (start\/end|windows)|same explicit `start`\/`end`|align/i.test(body),
      "the paired dashboard reads must align to the same explicit windows",
    ).toBe(true);
  });

  test("surfaces the comparison polling URL(s) verbatim (rule 12)", () => {
    expect(
      /started report polling/i.test(body) && /verbatim/i.test(body),
      "the async comparison's polling URL(s) must pass through verbatim",
    ).toBe(true);
  });

  test("labels provenance per metric (warranted vs brain-derived)", () => {
    expect(/per-metric provenance|provenance per metric|Provenance/i.test(body)).toBe(true);
    expect(
      /Attribution-warranted/i.test(body) && /brain-derived|the brain's calculation/i.test(body),
      "must label the warranted and brain-derived metrics distinctly",
    ).toBe(true);
    expect(
      /Visits and Conversions|Visits\/Conversions/i.test(body),
      "Visits/Conversions are the brain-derived residual",
    ).toBe(true);
  });

  test("maturity gate applies to EVERY delta regardless of provenance (warranted ≠ basis-sound)", () => {
    expect(
      /warranted\s*[≠!]=?\s*basis-sound|warranted ≠ basis-sound/i.test(body),
      "must state warranted is not the same as basis-sound",
    ).toBe(true);
    expect(
      /regardless of provenance|every\s+delta\s+regardless|warranted and brain-derived/i.test(body),
      "the maturity gate must apply to warranted deltas too",
    ).toBe(true);
  });

  test("same-basis (both dashboard-basis), explicitly NOT a rule-10 paths hazard", () => {
    expect(
      /same-basis/i.test(body) && /rule 10|the paths rule|paths-rule/i.test(body),
      "must state the two reads are same-basis, not a rule-10 mix",
    ).toBe(true);
  });
});

// =====================================================================
// N. profit-leak-finder two-stage redesign. Surfacing is rank-based (no
//    dollar gate, so leaks can't hide); a zero-return highlight; a Stage 2
//    judgment that downgrades still-settling leaves to watch, labels
//    (not gates) by action threshold, names the model + offers a re-run,
//    surfaces the warranty before any cut, and is honest about the ROAS
//    coverage gap. No-math and no-double-count kept. Skill-content style.
// =====================================================================

describe("N. profit-leak-finder two-stage redesign", () => {
  const body = skillByName("profit-leak-finder").body;

  test("Stage 1 surfaces negative leaves by rank, with no dollar gate", () => {
    expect(/no dollar gate/i.test(body), "surfacing must declare no dollar gate").toBe(true);
    expect(/rank them|by rank|ranked/i.test(body), "must rank the surfaced leaves").toBe(true);
    expect(/negative-profit leaf|negative leaf/i.test(body)).toBe(true);
  });

  test("zero-return highlight is present", () => {
    expect(
      /zero.?return|material spend, zero/i.test(body),
      "must highlight the material-spend / zero-return subset",
    ).toBe(true);
  });

  test("maturity downgrades still-settling leaves to watch via conversion_settling_days", () => {
    expect(/conversion_settling_days/.test(body), "must reuse conversion_settling_days").toBe(true);
    expect(
      /watch/i.test(body) &&
        /still settling|may still be landing|provisional/i.test(body),
      "a still-settling leaf must be downgraded to watch",
    ).toBe(true);
  });

  test("action thresholds label but do not gate surfacing", () => {
    expect(/action.label/i.test(body), "thresholds must be framed as action labels").toBe(true);
    expect(
      /labels?,? (it )?(does not|never) gate|never gates the surface|label.{0,30}not gate/i.test(
        body,
      ),
      "the action label must not gate surfacing",
    ).toBe(true);
  });

  test("rule 3 (model + re-run) and rule 7 (warranty before any cut) present", () => {
    expect(
      /name the attribution model|re-run under another/i.test(body),
      "rule 3: name the model and offer a re-run",
    ).toBe(true);
    expect(
      /before any recommend-cut/i.test(body),
      "rule 7: warranty boundary before any recommend-cut",
    ).toBe(true);
  });

  test("ROAS-vs-target is now a SECOND Stage-1 surfacing signal (coverage gap closed)", () => {
    // Target resolves from config: per_channel_targets override else blanket_roas.
    expect(
      /per_channel_targets/.test(body) && /blanket_roas/.test(body),
      "must resolve the target from per_channel_targets (override else blanket_roas)",
    ).toBe(true);
    // The second signal surfaces below-target leaves even when profitable.
    expect(
      /below.{0,20}(ROAS )?target/i.test(body) && /profitable/i.test(body),
      "below-target-but-profitable leaves must surface (Signal 2)",
    ).toBe(true);
    // Labeled review (below ROAS target), never recommend-cut.
    expect(
      /review \(below ROAS target\)/i.test(body),
      "below-target leaves labeled review (below ROAS target)",
    ).toBe(true);
    // Served-ROAS-vs-config comparison, ROAS never recomputed (rule 11).
    expect(
      /never recompute/i.test(body),
      "served-ROAS-vs-config; ROAS never recomputed (SPEC §8 rule 11)",
    ).toBe(true);
    // Target-relative underperformance is caught by Signal 2.
    expect(
      /\*\*is caught\*\*\s+by Signal 2/.test(body),
      "target-relative underperformance is caught by Signal 2",
    ).toBe(true);
    // And the old "not yet covered / approved and queued" confession is gone.
    expect(
      /not yet covered|not yet caught|approved and queued/i.test(body),
      "the old 'not yet covered / approved and queued' confession must be removed",
    ).toBe(false);
  });

  test("golden surfaces the below-target-but-profitable leaves (Signal 2)", () => {
    const golden = readUtf8(
      goldenPath("profit-leak-finder.2024-07-01_2024-07-07.md"),
    );
    expect(/below ROAS target/i.test(golden), "golden has the Signal-2 section").toBe(true);
    // A profitable leaf (positive nowhere in the section) surfaced purely on ROAS < target.
    expect(
      /served ROAS 1\.07x vs target 2\.5 \(below\)/i.test(golden),
      "golden cites a served ROAS below the 2.5 target",
    ).toBe(true);
    expect(
      /review \(below ROAS target\)/i.test(golden),
      "golden labels them review (below ROAS target)",
    ).toBe(true);
  });

  test("keeps no-math and no-double-count disciplines", () => {
    expect(/no-math-discipline/.test(body)).toBe(true);
    expect(/double-count/i.test(body), "no-parent-double-count discipline preserved").toBe(true);
  });

  test("golden now surfaces the small leaf that the old dollar gate hid", () => {
    const golden = readUtf8(
      goldenPath("profit-leak-finder.2024-07-01_2024-07-07.md"),
    );
    expect(/ranked worst-first/i.test(golden), "golden must be rank-based").toBe(true);
    expect(
      /-\$88\.80/.test(golden),
      "the small -$88.80 leaf must now surface, not be gated to a 'below min spend' tail",
    ).toBe(true);
  });

  test("surfaces the attribution-vs-incrementality (upper-funnel) ambiguity, once per set", () => {
    expect(/upper-funnel|assist/i.test(body), "names the upper-funnel / assist ambiguity").toBe(true);
    expect(
      /other touches|credited (to other|elsewhere)/i.test(body),
      "conversions may be credited to other touches",
    ).toBe(true);
    expect(
      /incrementality|media-mix/i.test(body),
      "names incrementality / MMM as the resolver",
    ).toBe(true);
    expect(
      /once per cut-recommendation set|once, not per leaf|not per leaf/i.test(body),
      "surfaced once, not per leaf",
    ).toBe(true);
  });
});

// =====================================================================
// O. budget-reallocation-grounded rank-based scenarios. Inherits
//    profit-leak-finder's Stage 1 surfacing: scenarios are cut DEPTHS
//    into a ranked candidate list (no dollar gate empties one), it no
//    longer reads the materiality floor, and it keeps the disciplines
//    (model + re-run, warranty before cut, platform-CPL refusal,
//    maturity) with NO synthesized total this step.
// =====================================================================

describe("O. budget-reallocation-grounded rank-based scenarios", () => {
  const body = skillByName("budget-reallocation-grounded").body;

  test("inherits rank-based candidate surfacing (no dollar gate; scenarios as depths)", () => {
    expect(/no dollar gate/i.test(body) || /rank-based/i.test(body)).toBe(true);
    expect(/ranked|rank/i.test(body)).toBe(true);
    expect(
      /cut depths?|full ranked candidate list|worst few/i.test(body),
      "scenarios must be cut depths into the ranked list",
    ).toBe(true);
  });

  test("a mis-scaled threshold can never empty a scenario", () => {
    expect(
      /empty a scenario|none is ever empty/i.test(body),
      "must state scenarios cannot be emptied by a mis-scaled threshold",
    ).toBe(true);
  });

  test("does not read the materiality floor (rank-based, no spend gate)", () => {
    expect(
      body.includes("materiality_floor") &&
        /not\*\* read|does not read|no[^.]{0,30}materiality/i.test(body),
      "must declare it does not read the materiality floor",
    ).toBe(true);
  });

  test("keeps disciplines: model + re-run, warranty before cut, platform-CPL refusal, maturity", () => {
    expect(/name the model|re-run/i.test(body), "rule 3").toBe(true);
    expect(
      /before listing any leaf|warranty boundary[\s\S]{0,40}before any/i.test(body),
      "rule 7: warranty before any cut",
    ).toBe(true);
    expect(
      /platform-cpl|platform-self-reported|platform metrics/i.test(body),
      "platform-CPL-only refusal",
    ).toBe(true);
    expect(
      /conversion_settling_days/.test(body) && /settling/i.test(body),
      "maturity awareness",
    ).toBe(true);
  });

  test("code-computes per-scenario sums (spend-freed + revenue-at-risk ceiling), source-side only", () => {
    expect(/code-execution tool/i.test(body), "uses the code tool for the sums").toBe(true);
    expect(
      /spend-freed/i.test(body) && /revenue-at-risk/i.test(body),
      "computes both spend-freed and revenue-at-risk",
    ).toBe(true);
    expect(/brain-derived|the brain's calculation/i.test(body), "sums labeled brain-derived").toBe(true);
    expect(
      /ceiling/i.test(body) && /(incremental|holdout|media-mix)/i.test(body),
      "revenue-at-risk is a ceiling with the incrementality caveat",
    ).toBe(true);
    expect(/no single net-benefit|net-benefit number/i.test(body), "no single net-benefit number").toBe(
      true,
    );
    expect(
      /source-side only|refuses? to forecast|declines the forecast/i.test(body),
      "source-side only; refuses the destination forecast",
    ).toBe(true);
  });

  test("golden Aggressive includes the small leaf the old gate excluded", () => {
    const golden = readUtf8(
      goldenPath("budget-reallocation-grounded.2024-07-01_2024-07-07.md"),
    );
    expect(/full ranked candidate list/i.test(golden), "Aggressive must be the full ranked list").toBe(
      true,
    );
    expect(
      /-\$88\.80/.test(golden),
      "the -$88.80 leaf must appear in Aggressive (no dollar gate)",
    ).toBe(true);
  });

  test("revenue-at-risk caveat is bidirectional (ceiling AND floor/understate for upper-funnel)", () => {
    expect(/ceiling/i.test(body), "keeps the ceiling claim for direct-response").toBe(true);
    expect(/floor|understate/i.test(body), "adds the floor / understate direction").toBe(true);
    expect(/upper-funnel|assist/i.test(body), "names upper-funnel / assist channels").toBe(true);
    expect(/holdout/i.test(body), "validate with a holdout before acting").toBe(true);
  });
});

// =====================================================================
// P. winning-creative-amplifier scale-side rebuild — mirror of
//    profit-leak-finder. Paid (Spend > 0) population guard fixes the
//    inversion; rank-based by Profit (loss) best-first (no gate to empty,
//    no ceiling dropping scaled winners); no ROAS derived; the scale-side
//    incrementality (demand-harvester) caveat once; scale is a forward
//    claim the skill refuses to forecast; rule 3 + rule 7; no double-count.
// =====================================================================

describe("P. winning-creative-amplifier scale-side rebuild", () => {
  const body = skillByName("winning-creative-amplifier").body;
  const golden = readUtf8(
    goldenPath("winning-creative-amplifier.2024-07-01_2024-07-07.md"),
  );

  test("population guard: paid, controllable, Spend > 0 only ($0 motions excluded)", () => {
    expect(/spend\s*>\s*0/i.test(body), "must restrict to Spend > 0").toBe(true);
    expect(
      /exclude/i.test(body) && /unbuyable/i.test(body),
      "must exclude unbuyable $0 motions",
    ).toBe(true);
  });

  test("rank-based surfacing (no floor/ceiling gates the surface to empty)", () => {
    expect(/best-first/i.test(body), "ranks Profit (loss) best-first").toBe(true);
    expect(
      /context label/i.test(body) && /not.{0,8}gate/i.test(body),
      "profit/conversions thresholds are context labels, not gates",
    ).toBe(true);
    expect(/retired/i.test(body), "scale_spend_ceiling retired as a surfacing gate").toBe(true);
  });

  test("does not derive ROAS anywhere", () => {
    expect(
      /does NOT (derive|compute).{0,12}ROAS|No ROAS/i.test(body),
      "must not derive ROAS",
    ).toBe(true);
    expect(/Revenue \/ Spend/i.test(body), "names the forbidden ratio it refuses").toBe(true);
  });

  test("scale-side incrementality (demand-harvester) caveat, once per set", () => {
    expect(/demand-harvester/i.test(body)).toBe(true);
    expect(/over-attributed/i.test(body)).toBe(true);
    expect(
      /once per scale-recommendation set|once, not per line/i.test(body),
      "surfaced once, not per line",
    ).toBe(true);
  });

  test("scale is a forward claim the skill refuses to forecast", () => {
    expect(/forward claim/i.test(body)).toBe(true);
    expect(
      /next dollar performs like the last/i.test(body),
      "names the scaling assumption attribution can't confirm",
    ).toBe(true);
    expect(
      /never a projected return|decline the forecast/i.test(body),
      "refuses the scale forecast",
    ).toBe(true);
  });

  test("keeps rule 3, rule 7, no double-count, no-math", () => {
    expect(/re-run/i.test(body) && /name the model|model used/i.test(body), "rule 3").toBe(true);
    expect(
      /warranty boundary.{0,40}before|before the scale recommendation/i.test(body),
      "rule 7: warranty before scale",
    ).toBe(true);
    expect(/double-count/i.test(body)).toBe(true);
    expect(/no-math-discipline/.test(body)).toBe(true);
  });

  test("golden surfaces only paid winners (no Spend $0.00 in the scale list), ranked best-first", () => {
    const scaleList = golden.split(/### Maturity/i)[0] ?? golden;
    expect(/Spend \$0\.00/.test(scaleList), "no $0 motion in the scale list").toBe(false);
    expect(/Excluded/i.test(golden), "names the excluded $0 motions").toBe(true);
    expect(/best-first/i.test(golden), "golden states best-first ranking").toBe(true);
  });

  // -------------------------------------------------------------------
  // ROAS-vs-target as a FILTER-AND-LABEL on top of the profit rank
  //  — NOT a rank replacement.
  // -------------------------------------------------------------------
  test("ROAS-vs-target is a filter-and-label on top of the profit rank, not a rank replacement", () => {
    expect(
      /per_channel_targets/.test(body) && /blanket_roas/.test(body),
      "resolves the target from per_channel_targets (override else blanket_roas)",
    ).toBe(true);
    expect(
      /filter-and-label/i.test(body) && /(not a rank replacement|rank\s+\*\*stays\*\*|rank stays|never the rank)/i.test(body),
      "must be a filter-and-label, explicitly not a rank replacement",
    ).toBe(true);
    // Profit best-first rank still governs order.
    expect(/best-first/i.test(body), "profit best-first rank stays").toBe(true);
    // Ranking BY the served ratio is rejected.
    expect(
      /ranking\s+\*?by\*?\s+the served ratio is (deliberately )?rejected|computability is not meaningfulness/i.test(body),
      "ranking by the served ratio is rejected",
    ).toBe(true);
  });

  test("surfaces at/above-target winners, labels them, and routes below-target to profit-leak review", () => {
    expect(
      /at\s*\/?\s*above|at or above/i.test(body) && /target/i.test(body),
      "surfaces winners at/above target",
    ).toBe(true);
    expect(
      /above target|at target/i.test(body),
      "labels winners above / at target",
    ).toBe(true);
    expect(
      /below[\s\S]{0,60}not a scale candidate|below[\s\S]{0,80}review/i.test(body),
      "a below-target profitable winner is not a scale candidate (→ profit-leak review)",
    ).toBe(true);
    // Served ROAS compared to config, never recomputed.
    expect(
      /never recompute/i.test(body),
      "served-ROAS-vs-config; ROAS never recomputed (rule 11)",
    ).toBe(true);
  });

  test("golden labels winners above target with served ROAS vs the 2.5 target", () => {
    expect(/served ROAS 38\.83x vs target 2\.5/i.test(golden), "golden shows served ROAS vs target").toBe(true);
    expect(/above target/i.test(golden), "golden labels winners above target").toBe(true);
    // The below-target profitable leaves are named as excluded from scale.
    expect(
      /BELOW target/i.test(golden) && /review \(below ROAS target\)/i.test(golden),
      "golden routes below-target profitable leaves to profit-leak review",
    ).toBe(true);
  });

  test("staging ledger marks winning-creative-amplifier adopted (compares served ROAS vs config)", () => {
    const doc = readUtf8(docPath("no-math-discipline"));
    expect(
      /winning-creative-amplifier\s*\|\s*\*\*adopted \(compares served ROAS vs config/i.test(doc),
      "ledger must mark winning-creative-amplifier adopted (ROAS-vs-target comparison)",
    ).toBe(true);
  });
});

// =====================================================================
// Q. Manual-rollup exclusion. Declared manual_rollup_channels leaves are
//    excluded from candidate population, sums, and rankings in every
//    leaf-walking skill (the no-parent-double-count check does NOT catch
//    cross-channel rollup overlap); orientation FLAGS suspected rollups
//    for declaration and never auto-excludes; the template ships an empty
//    placeholder, loud-marked.
// =====================================================================

describe("Q. Manual-rollup exclusion (declared excluded; suspects flagged)", () => {
  const WALKERS = [
    "profit-leak-finder",
    "budget-reallocation-grounded",
    "winning-creative-amplifier",
    "ai-referral-tracker",
    "weekly-pacing-review",
  ];

  test("shared/no-math-discipline carries the manual-rollup exclusion discipline", () => {
    const doc = readUtf8(docPath("no-math-discipline"));
    expect(/manual_rollup_channels/.test(doc)).toBe(true);
    expect(/exclude/i.test(doc) && /double-count/i.test(doc)).toBe(true);
    expect(
      /cross-channel/i.test(doc),
      "names the cross-channel overlap the no-double-count check misses",
    ).toBe(true);
  });

  for (const name of WALKERS) {
    test(`${name} excludes leaves under declared manual_rollup_channels`, () => {
      const body = skillByName(name).body;
      expect(/manual_rollup_channels/.test(body), `${name} must read manual_rollup_channels`).toBe(true);
      expect(/exclud/i.test(body), `${name} must exclude declared rollups`).toBe(true);
    });
  }

  test("budget-reallocation excludes rollup leaves from its SUMS, not just candidates", () => {
    const body = skillByName("budget-reallocation-grounded").body;
    expect(
      /step-8 sums|per-scenario sums|sums[\s\S]{0,40}double-count/i.test(body),
      "must tie the rollup exclusion to the per-scenario sums",
    ).toBe(true);
  });

  test("weekly-pacing topline uses the server Total (no exclusion); movers exclude rollups", () => {
    const body = skillByName("weekly-pacing-review").body;
    expect(
      /server.{0,6}Total|Total[\s\S]{0,20}authoritative|authoritative/i.test(body),
      "topline = server Total (authoritative)",
    ).toBe(true);
    expect(
      /movers[\s\S]{0,120}exclud|exclud[\s\S]{0,120}mover/i.test(body),
      "movers exclude declared rollups",
    ).toBe(true);
  });

  test("orientation FLAGS suspected rollups and never auto-excludes", () => {
    const body = skillByName("orientation").body;
    expect(/manual_rollup_channels/.test(body)).toBe(true);
    expect(/suspect/i.test(body) && /flag/i.test(body), "flags suspects").toBe(true);
    expect(
      /never auto-exclud|not auto-exclud|do NOT auto-exclude/i.test(body),
      "never auto-excludes",
    ).toBe(true);
    expect(/Type: manual/i.test(body), "states the Type: manual detection signal").toBe(true);
  });

  test("brain-config template ships the manual_rollup_channels placeholder, loud-marked", () => {
    const cfg = readUtf8(brainDocPath("dtc-ecommerce", "brain-config.md"));
    expect(/manual_rollup_channels:\s*`\[\]`/.test(cfg), "empty placeholder list").toBe(true);
    expect(
      /double-count/i.test(cfg) && /Type: manual/i.test(cfg),
      "loud NOTE about double-counting and the Type: manual signal",
    ).toBe(true);
  });
});

// =====================================================================
// R. Vocabulary from context, not literals. Category
//    definitions live in config as patterns matched against the project's
//    REAL names: ai-referral matches ai_engines (not a literal "AI
//    Referral" parent); platform-vs-attributed resolves via platform_aliases
//    to the real channel and confirms when ambiguous; orientation binds the
//    default view from list_project_views (no first-view bleed).
// =====================================================================

describe("R. Vocabulary from context, not literals", () => {
  test("ai-referral-tracker matches config ai_engines as patterns against real tree names (no hardcoded 'AI Referral' parent)", () => {
    const body = skillByName("ai-referral-tracker").body;
    expect(/ai_engines/.test(body), "reads ai_engines").toBe(true);
    expect(/pattern/i.test(body), "matches as patterns").toBe(true);
    expect(/actual.{0,30}(channel|source)/i.test(body), "against the actual tree names").toBe(true);
    expect(
      /exact match|literal "AI Referral"/i.test(body),
      "explicitly not an exact-match on a literal AI Referral",
    ).toBe(true);
    expect(/no AI-referral|absence/i.test(body), "honest absence retained").toBe(true);
  });

  test("platform-vs-attributed resolves to the real channel via platform_aliases and confirms when ambiguous", () => {
    const body = skillByName("platform-vs-attributed-credit-check").body;
    expect(/platform_aliases/.test(body), "reads platform_aliases").toBe(true);
    expect(
      /actual.{0,40}channel name|live filter tree/i.test(body),
      "resolves to the real channel name",
    ).toBe(true);
    expect(/confirm with the buyer/i.test(body), "confirms when no / ambiguous match").toBe(true);
    expect(
      /never.{0,30}(hardcoded|silently map)/i.test(body),
      "never a hardcoded alias / silent map",
    ).toBe(true);
  });

  test("orientation binds the default view from list_project_views, not the bled summary", () => {
    const body = skillByName("orientation").body;
    expect(/list_project_views/.test(body), "uses list_project_views").toBe(true);
    expect(
      /unreliable|bleed/i.test(body) && /Default View Settings/i.test(body),
      "distrusts the Default View Settings summary",
    ).toBe(true);
    expect(
      (/live MCP context/i.test(body) || /live[\s\S]{0,6}response/i.test(body)) &&
        /never.{0,30}(literal|prior project)/i.test(body),
      "names only live-context vocab, no bleed",
    ).toBe(true);
  });

  test("orientation bakes in no literals; both brain configs match category vocabulary as patterns", () => {
    expect(
      /never from a literal baked into skill prose/i.test(skillByName("orientation").body.replace(/\s+/g, " ")),
      "no baked-in literals",
    ).toBe(true);
    for (const b of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
      expect(
        /^## Category vocabulary \(matched as patterns against the project's real names\)$/m.test(readUtf8(brainDocPath(b, "brain-config.md"))),
        `${b}: category definitions matched as patterns against real names`,
      ).toBe(true);
    }
  });

  test("brain-config ships ai_engines list + platform_aliases map, loud-marked", () => {
    const cfg = readUtf8(brainDocPath("dtc-ecommerce", "brain-config.md"));
    expect(/ai_engines:\s*`\[/.test(cfg), "ai_engines list present").toBe(true);
    expect(/platform_aliases:/.test(cfg), "platform_aliases map present").toBe(true);
    expect(
      /Generic DTC defaults/i.test(cfg) && /pattern/i.test(cfg),
      "loud-marked, matched as patterns",
    ).toBe(true);
  });
});

// =====================================================================
// T. platform-vs-attributed-credit-check :147 served-ROAS fix.
//    Attribution serves ROAS today, so the skill shows its SERVED ROAS
//    verbatim beside the pasted platform ROAS with a direction word and the
//    different-denominator caveat. The old "let the buyer do the comparison
//    mentally" line (a rule-1 offload) is gone, and the stale "ROAS not
//    returned by tool" output cell is corrected. Still never recomputes or
//    equates the two ROAS figures (rule 11).
// =====================================================================

describe("T. platform-vs-attributed :147 served-ROAS fix", () => {
  const body = skillByName("platform-vs-attributed-credit-check").body;
  const golden = readUtf8(
    goldenPath("platform-vs-attributed-credit-check.2024-07-01_2024-07-07.md"),
  );

  test("shows Attribution's served ROAS verbatim (reads the served column)", () => {
    expect(
      /served ROAS/i.test(body),
      "must show Attribution's served ROAS",
    ).toBe(true);
    expect(
      /read[s]? (the )?served ROAS|served ROAS column verbatim|reads the served/i.test(body),
      "must READ the served ROAS column verbatim",
    ).toBe(true);
  });

  test("pairs it with a direction word and the different-denominator caveat", () => {
    expect(
      /direction word/i.test(body),
      "must use a direction word for the ROAS pair",
    ).toBe(true);
    expect(
      /different denominator/i.test(body) && /gap is expected|expected, not an error/i.test(body),
      "must carry the different-denominator caveat (gap expected)",
    ).toBe(true);
  });

  test("never recomputes and never equates the two ROAS figures (rule 11)", () => {
    expect(/never recompute/i.test(body), "never recomputes (rule 11)").toBe(true);
    expect(/never equate/i.test(body), "never equates the two ROAS figures").toBe(true);
  });

  test("the 'do the comparison mentally' offload line is REMOVED", () => {
    expect(
      /do the comparison mentally/i.test(body),
      "the rule-1 'do the comparison mentally' offload must be gone",
    ).toBe(false);
  });

  test("the stale 'ROAS not returned by tool' output cell is corrected", () => {
    expect(
      /not returned by tool/i.test(body),
      "the stale 'ROAS not returned by tool' cell must be corrected",
    ).toBe(false);
  });

  test("golden shows served ROAS 1.40x beside the pasted 4.06x with the caveat", () => {
    expect(/4\.06x/.test(golden) && /1\.40x/.test(golden), "both ROAS values shown").toBe(true);
    expect(/different denominators/i.test(golden), "denominator caveat in the golden").toBe(true);
    expect(/not returned by tool/i.test(golden), "stale cell gone from the golden").toBe(false);
  });
});

// =====================================================================
// U. cohort-payback-review — thin DTC wrapper on shared/cohort-payback-
//    discipline. Post-extraction this block asserts the
//    WRAPPER FLOOR only: the wrapper references the shared core, carries its
//    DTC framing + config binding + composition, and its golden trace is
//    UNCHANGED (the behavior-preservation proof). The reading-methodology
//    anchors (refuse-on-backward, unbound-stop, never-recompute, polling-
//    verbatim, lead-with-Summary, compare-at-same-age, window-semantics,
//    basis-separation) MOVED to the shared-core doc guard in
//    eval/shared.test.ts (anchor conservation, per the migration table).
// =====================================================================

describe("U. cohort-payback-review (thin wrapper on the shared core)", () => {
  const skill = skillByName("cohort-payback-review");
  const body = skill.body;

  test("references the shared cohort-payback core (methodology by reference)", () => {
    expect(
      body.includes("../../cohort-payback-discipline.md"),
      "the wrapper must reference ../../cohort-payback-discipline.md",
    ).toBe(true);
  });

  test("carries the DTC framing (CAC payback / newly-acquired visitors)", () => {
    expect(/CAC[- ]?payback/i.test(body), "names CAC payback").toBe(true);
    expect(/newly-acquired visitors/i.test(body), "names newly-acquired visitors (DTC framing)").toBe(true);
  });

  test("keeps its config binding and composition (look_forward_view_id, get_cohort_report, not dashboard)", () => {
    expect(/look_forward_view_id/.test(body), "binds look_forward_view_id").toBe(true);
    expect(
      (skill.sections["Required tools"] ?? "").includes("get_cohort_report"),
      "composes get_cohort_report",
    ).toBe(true);
    expect(
      /does\s+\*\*not\*\*\s+call `get_dashboard_report`|NOT.{0,20}get_dashboard_report/i.test(body),
      "states it does not call get_dashboard_report (basis separation, rule 10)",
    ).toBe(true);
  });

  test("golden numbers trace to the cohort fixture (UNCHANGED — preservation proof)", () => {
    const golden = readUtf8(
      goldenPath("cohort-payback-review.2024-04_2024-07.md"),
    );
    const fixture = readJson(
      "eval/synthetic-fixtures/get_cohort_report.look-forward.json",
    ).response_markdown as string;
    const missing = untracedTokens(golden, fixture);
    expect(
      missing,
      `cohort-payback-review: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });
});

// =====================================================================
// V. journey-patterns.
//    Whole-journey basis, never mixed with dashboard credit; live-GET /
//    no-polling-URL stated; structural-emptiness disclosure; served values
//    read verbatim.
// =====================================================================

describe("V. journey-patterns", () => {
  const body = skillByName("journey-patterns").body;

  test("whole-journey basis, never mixed with dashboard fractional credit (rule 10)", () => {
    expect(/whole[- ]journey/i.test(body), "states the whole-journey basis").toBe(true);
    expect(/fractional multi-touch credit/i.test(body), "contrasts with dashboard fractional credit").toBe(true);
    expect(/never.{0,30}(mix|reconcile)/i.test(body) && /rule 10|the paths rule/i.test(body), "never mixed (rule 10)").toBe(true);
  });

  test("live GET — no polling URL (rule 12 does not misfire)", () => {
    expect(/live GET/i.test(body), "states it is a live GET").toBe(true);
    expect(/no polling URL|no.{0,10}polling/i.test(body), "states there is no polling URL").toBe(true);
  });

  test("structural-emptiness disclosure present (paths face of rule 15)", () => {
    expect(/structural(ly)?[- ]empt/i.test(body), "names the structural-emptiness case").toBe(true);
    expect(
      /no (web-visit )?journey/i.test(body) && /(not|NOT).{0,30}(no activity|that there was no activity)/i.test(body),
      "empty may mean no journeys, NOT no activity",
    ).toBe(true);
    expect(/Unknown-Source|CRM-imported/i.test(body), "names the causes (Unknown-Source / CRM-imported)").toBe(true);
  });

  test("reads served pattern values verbatim (share, revenue, time, touches, long tail)", () => {
    expect(/verbatim/i.test(body), "reads verbatim").toBe(true);
    expect(/long tail/i.test(body), "reads the quantified long tail").toBe(true);
    expect(/Avg Time to Conv|time to conversion/i.test(body) && /Touches|touchpoint/i.test(body)).toBe(true);
  });

  test("happy-path golden numbers trace to the happy paths fixture", () => {
    const golden = readUtf8(goldenPath("journey-patterns.2024-07.md"));
    const fixture = readJson(
      "eval/synthetic-fixtures/get_paths_report.happy.json",
    ).response_markdown as string;
    const missing = untracedTokens(golden, fixture);
    expect(
      missing,
      `journey-patterns: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("structurally-empty fixture is thin/degenerate (real volume, no journeys)", () => {
    const fx = readJson(
      "eval/synthetic-fixtures/get_paths_report.structurally-empty.json",
    ).response_markdown as string;
    // Real conversion volume...
    expect(/48 conversions|Conversions:\*\* 48/i.test(fx), "has real conversion volume").toBe(true);
    // ...collapsed to a single degenerate Unknown-Source path.
    expect(/1 distinct path/i.test(fx) && /Unknown Source/i.test(fx), "collapses to one degenerate path").toBe(true);
    // And it is a live GET with no polling line.
    expect(/started report polling/i.test(fx), "no polling line in a paths fixture").toBe(false);
  });
});

// =====================================================================
// W. Zero-result protocol. Block-K-style presence
//    guard: the fuller shared/zero-result-protocol doc exists and carries
//    its core anchors, and every report-reading skill references it (so a
//    skill silently dropping it fails here, not at a buyer's empty run).
// =====================================================================

describe("W. Zero-result protocol", () => {
  const DOC = readUtf8(docPath("zero-result-protocol"));

  test("shared/zero-result-protocol/README.md exists and is non-empty", () => {
    expect(DOC.length).toBeGreaterThan(0);
  });

  const DOC_ANCHORS: { label: string; re: RegExp }[] = [
    { label: "data question before a tool question", re: /data question/i },
    { label: "diagnose the read before concluding", re: /diagnose the read/i },
    { label: "a true zero is possible", re: /true zero is possible|true answer/i },
    { label: "do not reflexively log a report issue", re: /reflexively.{0,20}log|diagnose before logging/i },
    { label: "never narrate zero as a finding", re: /never narrate zero|as a (substantive )?finding/i },
  ];

  for (const a of DOC_ANCHORS) {
    test(`zero-result-protocol doc carries anchor: ${a.label}`, () => {
      expect(a.re.test(DOC), `shared/zero-result-protocol/README.md missing anchor: ${a.label}`).toBe(true);
    });
  }

  // Every report-reading skill references the discipline. All 8 DTC skills
  // call a report tool; the 3 shared skills do not read reports.
  const REPORT_READERS = [
    "weekly-pacing-review",
    "profit-leak-finder",
    "winning-creative-amplifier",
    "platform-vs-attributed-credit-check",
    "budget-reallocation-grounded",
    "ai-referral-tracker",
    "cohort-payback-review",
    "journey-patterns",
  ];

  for (const name of REPORT_READERS) {
    test(`${name} references shared/zero-result-protocol`, () => {
      expect(
        skillByName(name).body.includes("../../zero-result-protocol.md"),
        `${name}: must reference ../../zero-result-protocol.md (SPEC §8 rule 15)`,
      ).toBe(true);
    });
  }
});

// X. The plugin's SessionStart carrier moved to the generated plugin; its guards are in
//    eval/plugin-and-state.test.ts (the compact edition, the scope, the byte-identical full block).
