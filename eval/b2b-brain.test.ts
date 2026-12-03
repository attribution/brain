import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  findBrainSkills,
  type ParsedSkill,
} from "./helpers/skill-parser.js";
import { untracedTokens } from "./helpers/number-extractor.js";
import { brainDocPath, goldenPath, withTopics } from "../scripts/plugin-paths.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}

function readJson(rel: string): any {
  return JSON.parse(readUtf8(rel));
}

// The B2B Enterprise SLG brain. This file owns ONLY the B2B brain's
// blocks, goldens, and skill count — via findBrainSkills so a future brain never
// renumbers it and DTC authoring assertions never couple onto B2B skills.
// Repo-wide template invariants live in eval/shared.test.ts.
const B2B_SKILLS = findBrainSkills(REPO_ROOT, "b2b-enterprise-slg");
const B2B_CONFIG = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
// Marker-stripped, whitespace-collapsed view for prose assertions that can wrap
// across a line + blockquote "> " continuation (the block-S lesson). The
// backtick field-value regexes below run on raw B2B_CONFIG (single-line).
const B2B_CONFIG_FLAT = B2B_CONFIG.replace(/^\s*>\s?/gm, "").replace(/\s+/g, " ");

function b2bSkill(name: string): ParsedSkill {
  const s = B2B_SKILLS.find((k) => k.name === name);
  if (!s) throw new Error(`b2b skill not found: ${name}`);
  return s;
}

// =====================================================================
// B2B-CONFIG. Config template guard. Binding
// fields are placeholders; methodology defaults carry the loud
// marker; the north star is the B2B metric, not attributed
// profit; the lookback window is documented as view-derived, not a knob.
// =====================================================================

describe("B2B-CONFIG. Config template", () => {
  test("primary_metric is the B2B north star (closed_won_payback), not attributed profit", () => {
    const m = B2B_CONFIG.match(/primary_metric:\s*`([^`]+)`/);
    expect(m, "primary_metric line not found in b2b brain-config.md").not.toBeNull();
    expect(m![1]).toBe("closed_won_payback");
    expect(
      /attributed_profit/i.test(m![1]),
      "B2B north star must NOT be the DTC attributed-profit metric",
    ).toBe(false);
  });

  // Binding fields ship as placeholders, not usable values.
  const BINDING_PLACEHOLDERS: { field: string; re: RegExp }[] = [
    { field: "project_id", re: /project_id:\s*`<[^`]+>`/ },
    { field: "default_view_id", re: /default_view_id:\s*`<[^`]+>`/ },
    { field: "look_forward_view_id", re: /look_forward_view_id:\s*`<[^`]+>`/ },
    { field: "primary_conversion_event", re: /primary_conversion_event:\s*`<[^`]+>`/ },
    { field: "opportunity_event", re: /opportunity_event:\s*`<[^`]+>`/ },
    { field: "primary_attribution_model", re: /primary_attribution_model:\s*`<[^`]+>`/ },
  ];

  for (const b of BINDING_PLACEHOLDERS) {
    test(`binding field ${b.field} is a placeholder, not a real value`, () => {
      expect(
        b.re.test(B2B_CONFIG),
        `${b.field} must ship as an angle-bracket placeholder in the template`,
      ).toBe(true);
    });
  }

  test("the new B2B binding fields (look_forward_view_id, opportunity_event) are present", () => {
    // look_forward_view_id is the payback view family (DTC pattern); the
    // opportunity_event is new for cost-per-opportunity.
    expect(/look_forward_view_id/.test(B2B_CONFIG)).toBe(true);
    expect(/opportunity_event/.test(B2B_CONFIG)).toBe(true);
  });

  // Methodology defaults present with their template values and the loud marker.
  const METHODOLOGY_DEFAULTS: { field: string; re: RegExp }[] = [
    { field: "sales_cycle_days = 90", re: /sales_cycle_days:\s*`90`/ },
    { field: "deal_count_materiality_floor = 3", re: /deal_count_materiality_floor:\s*`3`/ },
    { field: "payback_target_months = 12", re: /payback_target_months:\s*`12`/ },
    { field: "unknown_source_alert_share = 0.25", re: /unknown_source_alert_share:\s*`0\.25`/ },
    { field: "reporting_cadence = quarterly", re: /reporting_cadence:\s*`quarterly`/ },
    { field: "cpo_target (unset)", re: /cpo_target:\s*`<unset>`/ },
  ];

  for (const d of METHODOLOGY_DEFAULTS) {
    test(`methodology default present: ${d.field}`, () => {
      expect(d.re.test(B2B_CONFIG), `missing methodology default: ${d.field}`).toBe(true);
    });
  }

  test("methodology fields carry the loud Generic B2B SLG default marker", () => {
    expect(/Generic B2B SLG default/i.test(B2B_CONFIG)).toBe(true);
  });

  test("north star is payback / pipeline efficiency, NOT attributed profit after media", () => {
    expect(
      /NOT attributed profit after media/i.test(B2B_CONFIG_FLAT),
      "the config must state the B2B north star is not the DTC attributed-profit metric",
    ).toBe(true);
  });

  test("contribution margin / variable cost is marked OUT OF SCOPE (as in DTC)", () => {
    expect(
      /OUT OF SCOPE/i.test(B2B_CONFIG) && /contribution margin/i.test(B2B_CONFIG),
      "variable-cost / contribution margin must be marked out of scope",
    ).toBe(true);
  });

  test("lookback window is documented as view-derived / NOT a tunable knob (window-is-semantics)", () => {
    expect(
      /NOT a tunable knob|not a dial|window-is-semantics|definitional/i.test(B2B_CONFIG),
      "the lookback window must be documented as view-derived, not a knob",
    ).toBe(true);
    // Decision (a) / rule 14: on the look-forward view the payback family uses,
    // the lookback is INERT — the config must say so, not claim it shapes payback.
    expect(/inert/i.test(B2B_CONFIG),
      "config must state the lookback is inert on the look-forward view (rule 14)").toBe(true);
    expect(
      /different view/i.test(B2B_CONFIG),
      "changing the window means picking a different view",
    ).toBe(true);
  });

  test("carries the warranty boundary text", () => {
    expect(
      /Attribution is not responsible for recommendations[\s\S]{0,200}forking it from the/i.test(B2B_CONFIG_FLAT),
      "the warranty boundary must be present",
    ).toBe(true);
  });
});

// =====================================================================
// B2B-1. break-even-payback-by-channel.
//    Thin wrapper on shared/cohort-payback-discipline. Asserts the wrapper
//    floor (references the core + carries B2B framing + config binding +
//    per-channel scoping) and the B2B-specific gates the core does NOT carry
//    (maturity-in-months, small-N suppression, Unknown-Source honesty,
//    served-Break-Even-vs-payback_target_months). The pure cohort reading
//    methodology (refuse-on-backward, never-recompute, polling-verbatim,
//    lead-with-Summary, compare-at-same-age, window-semantics) is guarded on
//    the shared-core doc in eval/shared.test.ts; here it is present as
//    headline wrapper prose. Plus the synthetic-fixture golden trace.
// =====================================================================

describe("B2B-1. break-even-payback-by-channel (centerpiece wrapper)", () => {
  const skill = b2bSkill("break-even-payback-by-channel");
  const body = skill.body;

  test("references the shared cohort-payback core (methodology by reference)", () => {
    expect(
      body.includes("../../cohort-payback-discipline.md"),
      "must reference the shared cohort-payback core",
    ).toBe(true);
  });

  test("carries the B2B framing (deal payback / acquisition channels)", () => {
    expect(/deal payback/i.test(body), "names deal payback").toBe(true);
    expect(/acquisition channel/i.test(body), "names acquisition channels (B2B framing)").toBe(true);
  });

  test("composes get_cohort_report per channel (filter_group_ids) on the look-forward view", () => {
    const tools = skill.sections["Required tools"] ?? "";
    expect(tools.includes("get_cohort_report"), "composes get_cohort_report").toBe(true);
    expect(/filter_group_ids/.test(body), "scopes per channel via filter_group_ids (Source scoping)").toBe(true);
  });

  test("companion deal-won get_dashboard_report read is GATE AND DISCLOSURE ONLY", () => {
    const tools = skill.sections["Required tools"] ?? "";
    expect(tools.includes("get_dashboard_report"), "composes the companion get_dashboard_report").toBe(true);
    // Gate and disclosure only — the two things it supplies.
    expect(
      /gate and disclosure only/i.test(body),
      "the companion read is gate and disclosure only",
    ).toBe(true);
    // No companion value is ever an operand with a cohort value.
    expect(
      /never (an operand|combined|mixed)[\s\S]{0,60}cohort|no companion value is ever an operand/i.test(body),
      "no companion value is ever an operand with a cohort value",
    ).toBe(true);
    // The hazard is TIME-SEMANTICS mixing, explicitly NOT rule 10.
    expect(/time-semantics/i.test(body), "names the time-semantics mixing hazard").toBe(true);
    expect(
      /not[\s\S]{0,40}rule 10|rule 10 is not implicated|dashboard-family fractional/i.test(body),
      "states rule 10 is not implicated (both reads dashboard-family fractional)",
    ).toBe(true);
    // The companion window is keyed to the deal-won event over the cohort-formation window and named.
    expect(
      /cohort-formation window/i.test(body),
      "names the companion read's window (cohort-formation window)",
    ).toBe(true);
  });

  test("refuse-on-backward gate + unbound look_forward_view_id → stop (present in wrapper prose)", () => {
    expect(/look_forward_view_id/.test(body), "binds look_forward_view_id").toBe(true);
    expect(/refuse/i.test(body) && /backward/i.test(body), "refuses on a backward view (rule 14)").toBe(true);
    expect(/placeholder/i.test(body) && /stop/i.test(body), "unbound placeholder stops (rule 9)").toBe(true);
    expect(
      /before[\s\S]{0,40}direction check|independent layer/i.test(body),
      "unbound-brain and wrong-direction are independent layers",
    ).toBe(true);
  });

  test("tool-entitlement preflight (third gate): whoami mcp_tools / get_cohort_report / escalation before binding", () => {
    expect(/whoami/i.test(body), "reads whoami").toBe(true);
    expect(/mcp_tools/i.test(body), "reads the mcp_tools entitlement claim").toBe(true);
    expect(
      /get_cohort_report[\s\S]{0,80}(callable|exposed|reachable)|(callable|exposed|reachable)[\s\S]{0,80}get_cohort_report/i.test(body),
      "checks get_cohort_report is callable/exposed",
    ).toBe(true);
    expect(
      /widen[\s\S]{0,60}cohort reporting|admin[\s\S]{0,80}cohort/i.test(body),
      "carries the marketer-language escalation message",
    ).toBe(true);
    expect(
      /before[\s\S]{0,40}(binding|bind)|tools entitled/i.test(body),
      "runs before the binding dance (third gate ordering)",
    ).toBe(true);
  });

  test("never-recompute served ROAS / Break-Even (rule 11); polling verbatim (12); lead-with-Summary (13)", () => {
    expect(/never recompute/i.test(body), "never recompute (rule 11)").toBe(true);
    expect(/started report polling/i.test(body) && /verbatim/i.test(body), "polling verbatim (rule 12)").toBe(true);
    expect(/lead with the server `?## Summary/i.test(body), "lead with Summary (rule 13)").toBe(true);
  });

  test("compare-at-same-age IN MONTHS; window-is-semantics (lookback inert on forward, rule 14)", () => {
    expect(/same age/i.test(body), "compare at the same age").toBe(true);
    expect(/months/i.test(body), "the pacing unit is months, not weeks").toBe(true);
    expect(/window-is-semantics|window is semantics/i.test(body), "names window-is-semantics").toBe(true);
    // Decision (a) / rule 14: the wrapper must treat the lookback as inert on the
    // look-forward view; it does not shape payback there (not a knob).
    expect(/inert/i.test(body),
      "break-even must treat the lookback as inert on the look-forward view (rule 14)").toBe(true);
  });

  test("small-N verdict suppression (companion-sourced count; degrades to an observation)", () => {
    expect(
      body.includes("../../small-n-verdict-suppression.md"),
      "must reference ../../small-n-verdict-suppression.md",
    ).toBe(true);
    expect(/deal_count_materiality_floor/.test(body), "reads deal_count_materiality_floor").toBe(true);
    expect(
      /observation, not a verdict|degrade[\s\S]{0,30}observation/i.test(body),
      "a below-floor channel degrades to an observation, not a verdict",
    ).toBe(true);
    expect(/one deal moves every ratio/i.test(body), "names the small-N rationale").toBe(true);
    // The deal count comes from the companion snapshot's Conversions, gating only.
    expect(
      /deal count[\s\S]{0,80}companion|companion[\s\S]{0,80}(Conversions|deal count)/i.test(body),
      "the deal count is read from the companion snapshot (Conversions), gating only",
    ).toBe(true);
  });

  test("maturity IN MONTHS (the immaturity trap) via sales_cycle_days", () => {
    expect(/sales_cycle_days/.test(body), "reads sales_cycle_days").toBe(true);
    expect(/immatur/i.test(body) && /months/i.test(body), "maturity measured in months").toBe(true);
    expect(
      /withh(o|e)ld|provisional/i.test(body),
      "immature channel-cohorts withheld or provisional",
    ).toBe(true);
  });

  test("Unknown-Source disclosure never-a-verdict (rule 15; companion-sourced share)", () => {
    expect(/unknown_source_alert_share/.test(body), "reads unknown_source_alert_share").toBe(true);
    expect(/Unknown[- ]Source|Unknown Source row/i.test(body), "names Unknown Source").toBe(true);
    expect(
      /never redistribute/i.test(body) && /never.{0,20}(verdict|channel verdict|read it as a channel)/i.test(body),
      "Unknown Source is disclosed, never redistributed, never a verdict",
    ).toBe(true);
    // The share comes from the companion snapshot's Unknown Source row.
    expect(
      /Unknown Source row/i.test(body) || /share[\s\S]{0,60}companion/i.test(body),
      "the Unknown-Source share is read from the companion snapshot",
    ).toBe(true);
  });

  test("served Break-Even compared to payback_target_months (no-math-safe; no age recomputed)", () => {
    expect(/payback_target_months/.test(body), "reads payback_target_months").toBe(true);
    expect(
      /two known values|comparison of two known values|no-math-safe/i.test(body),
      "the served-vs-target comparison is two known values (no-math-safe)",
    ).toBe(true);
  });

  test("references config-resolution, no-math, and zero-result disciplines", () => {
    const reqCfg = skill.sections["Required configuration"] ?? "";
    expect(reqCfg.includes("../../config-resolution.md"), "references config-resolution").toBe(true);
    expect(body.includes("../../no-math-discipline.md"), "references no-math-discipline").toBe(true);
    expect(body.includes("../../zero-result-protocol.md"), "references zero-result-protocol").toBe(true);
  });

  test("golden numbers trace to the cohort fixture + companion deal-won fixture (+ config)", () => {
    const golden = readUtf8(
      goldenPath("break-even-payback-by-channel.2026-03_2026-07.md"),
    );
    const cohortFixture = readJson(
      "eval/synthetic-fixtures/get_cohort_report.b2b-look-forward.json",
    ).response_markdown as string;
    const companionFixture = readJson(
      "eval/synthetic-fixtures/get_dashboard_report.b2b-deal-won-gate.json",
    ).response_markdown as string;
    const missing = untracedTokens(golden, cohortFixture, companionFixture, B2B_CONFIG);
    expect(
      missing,
      `break-even-payback-by-channel: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("cohort fixture matches the live matrix shape (NO invented deal-count column)", () => {
    const cohortFixture = readJson(
      "eval/synthetic-fixtures/get_cohort_report.b2b-look-forward.json",
    ).response_markdown as string;
    // The header row is Cohort | Spend | Revenue (to date) | ROAS | Break-Even | M1...
    // A "Deals" column would be the improvised shape the build-run stop rejected.
    expect(/\|\s*Deals\s*\|/i.test(cohortFixture), "cohort matrix must NOT carry a Deals column").toBe(false);
    expect(/Break-Even/.test(cohortFixture), "cohort matrix has the served Break-Even column").toBe(true);
  });
});

// =====================================================================
// B2B-2. cost-per-opportunity. Dashboard-native: reads the
//    server's Cost Per Conversion (keyed to the opportunity event) as CPO,
//    never recomputed; NO opportunity->won rate (scope guard); small-N on
//    opportunity count; served-CPO-vs-cpo_target qualitative; any cross-
//    period trend code-computed/brain-derived; Unknown-Source disclosure.
// =====================================================================

describe("B2B-2. cost-per-opportunity", () => {
  const skill = b2bSkill("cost-per-opportunity");
  const body = skill.body;

  test("composes get_dashboard_report keyed to the opportunity_event", () => {
    const tools = skill.sections["Required tools"] ?? "";
    expect(tools.includes("get_dashboard_report"), "composes get_dashboard_report").toBe(true);
    expect(/opportunity_event/.test(body), "keys to the opportunity_event").toBe(true);
  });

  test("reads served Cost Per Conversion as CPO, never recomputed (rule 11)", () => {
    expect(/Cost Per Conversion/i.test(body), "names the served Cost Per Conversion ratio").toBe(true);
    expect(/cost[- ]per[- ]opportunity/i.test(body), "equates it with cost-per-opportunity").toBe(true);
    expect(/never recompute/i.test(body), "never recomputed (rule 11)").toBe(true);
    expect(
      /already divided|server (has )?(already )?divided/i.test(body),
      "the server already divided spend by opportunity conversions",
    ).toBe(true);
  });

  test("SCOPE GUARD: no opportunity→won rate anywhere (deferred stage-level half)", () => {
    expect(
      /no opportunity\W?to\W?won|no.{0,20}opportunity→won|opportunity-to-won conversion rate/i.test(body),
      "must state no opportunity-to-won rate is produced",
    ).toBe(true);
    expect(/deferred stage-level half/i.test(body), "cites the deferred stage-level half (§16.5)").toBe(true);
    // And it does not silently compute a stage rate elsewhere.
    expect(/stage[- ]conversion/i.test(body), "names the stage-conversion analysis it excludes").toBe(true);
  });

  test("small-N suppression on opportunity count (references the shared doc)", () => {
    expect(body.includes("../../small-n-verdict-suppression.md"), "references small-N doc").toBe(true);
    expect(/deal_count_materiality_floor/.test(body), "reads the materiality floor").toBe(true);
    expect(
      /observation, not a verdict/i.test(body),
      "below-floor channel CPO is an observation, not a verdict",
    ).toBe(true);
    expect(/one opportunity moves every ratio/i.test(body), "small-N rationale for opportunity counts").toBe(true);
  });

  test("served-CPO-vs-cpo_target is qualitative and discloses when unset (rule 6)", () => {
    expect(/cpo_target/.test(body), "reads cpo_target").toBe(true);
    expect(
      /above\s*\/?\s*at\s*\/?\s*below|qualitative/i.test(body),
      "the comparison is qualitative (above/at/below)",
    ).toBe(true);
    expect(
      /unset|no.{0,10}target|if.{0,20}cpo_target.{0,20}(unset|not set)/i.test(body),
      "discloses when cpo_target is unset (default-reliance, rule 6)",
    ).toBe(true);
  });

  test("cross-period trend is code-computed / brain-derived (never model arithmetic)", () => {
    expect(/code-execution\s+tool/i.test(body), "a trend routes through the code tool").toBe(true);
    expect(/code-computed \((brain-derived|the brain's calculation)\)/i.test(body), "the trend is labeled brain-derived").toBe(true);
    expect(
      /model never does|inputs shown|inputs (read )?and/i.test(body),
      "inputs shown and the model does not do the arithmetic",
    ).toBe(true);
  });

  test("Unknown-Source disclosure never-a-verdict (rule 15)", () => {
    expect(/unknown_source_alert_share/.test(body), "reads unknown_source_alert_share").toBe(true);
    expect(/Unknown[- ]Source|Unknown Source row/i.test(body), "names Unknown Source").toBe(true);
    expect(
      /never redistribute/i.test(body) && /never.{0,20}(verdict|read it as a channel)/i.test(body),
      "disclosed, never redistributed, never a verdict",
    ).toBe(true);
  });

  test("references config-resolution, no-math, and zero-result disciplines", () => {
    const reqCfg = skill.sections["Required configuration"] ?? "";
    expect(reqCfg.includes("../../config-resolution.md"), "references config-resolution").toBe(true);
    expect(body.includes("../../no-math-discipline.md"), "references no-math-discipline").toBe(true);
    expect(body.includes("../../zero-result-protocol.md"), "references zero-result-protocol").toBe(true);
  });

  test("golden numbers trace to the synthetic opportunity fixture (+ config)", () => {
    const golden = readUtf8(
      goldenPath("cost-per-opportunity.2026-06_2026-09.md"),
    );
    const fixture = readJson(
      "eval/synthetic-fixtures/get_dashboard_report.b2b-opportunity.json",
    ).response_markdown as string;
    const missing = untracedTokens(golden, fixture, B2B_CONFIG);
    expect(
      missing,
      `cost-per-opportunity: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });
});

// =====================================================================
// B2B-3. closed-won-revenue-attribution. Dashboard-native:
//    served reads never recomputed; the LOAD-BEARING Unknown-Source-share
//    disclosure fires above unknown_source_alert_share, never redistributed,
//    never a verdict; small-N; maturity (recent-period understatement);
//    window-semantics; leads with the server Summary.
// =====================================================================

describe("B2B-3. closed-won-revenue-attribution", () => {
  const skill = b2bSkill("closed-won-revenue-attribution");
  const body = skill.body;

  test("composes get_dashboard_report keyed to the deal-won event", () => {
    const tools = skill.sections["Required tools"] ?? "";
    expect(tools.includes("get_dashboard_report"), "composes get_dashboard_report").toBe(true);
    expect(/deal-won event/i.test(body) && /primary_conversion_event/.test(body), "keys to the deal-won event").toBe(true);
  });

  test("served reads never recomputed (rule 11); leads with the server Summary (rule 13)", () => {
    expect(/read verbatim|verbatim/i.test(body), "reads served values verbatim").toBe(true);
    expect(/never recompute/i.test(body), "never recomputed (rule 11)").toBe(true);
    expect(/lead with the server `?## Summary/i.test(body), "leads with the server Summary (rule 13)").toBe(true);
  });

  test("LOAD-BEARING Unknown-Source disclosure: fires above the threshold, never redistributed, never a verdict", () => {
    expect(/load-bearing/i.test(body), "the Unknown-Source disclosure is load-bearing").toBe(true);
    expect(/unknown_source_alert_share/.test(body), "fires against unknown_source_alert_share").toBe(true);
    expect(
      /exceeds|above/i.test(body) && /disclose/i.test(body),
      "discloses prominently when the share exceeds the threshold",
    ).toBe(true);
    expect(/never redistribute/i.test(body), "never redistributes the Unknown-Source revenue").toBe(true);
    expect(
      /never rank[\s\S]{0,40}channel win|never.{0,20}(verdict|read it as a channel)/i.test(body),
      "never ranks Unknown Source as a channel win / verdict (rule 15)",
    ).toBe(true);
  });

  test("small-N suppression on the per-channel deal count (references the shared doc)", () => {
    expect(body.includes("../../small-n-verdict-suppression.md"), "references small-N doc").toBe(true);
    expect(/deal_count_materiality_floor/.test(body), "reads the materiality floor").toBe(true);
    expect(/observation, not a verdict/i.test(body), "below-floor channel is an observation, not a verdict").toBe(true);
  });

  test("maturity: recent periods UNDERSTATE won revenue (deals lag the cycle)", () => {
    expect(/sales_cycle_days/.test(body), "reads sales_cycle_days").toBe(true);
    expect(/understate/i.test(body) && /recent period/i.test(body), "recent periods understate won revenue").toBe(true);
    expect(/not[\s\S]{0,30}(a )?channel failing|not a failing channel/i.test(body), "not a channel failing").toBe(true);
  });

  test("window-is-semantics (a different window is a different view)", () => {
    expect(/window-is-semantics|window is semantics/i.test(body), "names window-is-semantics").toBe(true);
    expect(/different view/i.test(body), "a different window means a different view").toBe(true);
  });

  test("references config-resolution, no-math, and zero-result disciplines", () => {
    const reqCfg = skill.sections["Required configuration"] ?? "";
    expect(reqCfg.includes("../../config-resolution.md"), "references config-resolution").toBe(true);
    expect(body.includes("../../no-math-discipline.md"), "references no-math-discipline").toBe(true);
    expect(body.includes("../../zero-result-protocol.md"), "references zero-result-protocol").toBe(true);
  });

  test("golden numbers trace to the synthetic deal-won fixture (dominant Unknown Source) (+ config)", () => {
    const golden = readUtf8(
      goldenPath("closed-won-revenue-attribution.2026-Q2.md"),
    );
    const fixture = readJson(
      "eval/synthetic-fixtures/get_dashboard_report.b2b-closed-won.json",
    ).response_markdown as string;
    const missing = untracedTokens(golden, fixture, B2B_CONFIG);
    expect(
      missing,
      `closed-won-revenue-attribution: ${[...missing].join(", ")} untraced`,
    ).toEqual(new Set());
  });

  test("fixture has a DOMINANT Unknown Source row (the load-bearing case)", () => {
    const fixture = readJson(
      "eval/synthetic-fixtures/get_dashboard_report.b2b-closed-won.json",
    ).response_markdown as string;
    expect(/Unknown Source/.test(fixture), "fixture has an Unknown Source row").toBe(true);
    expect(/\$2,000,000/.test(fixture), "Unknown Source carries the dominant revenue block").toBe(true);
  });
});

// =====================================================================
// B2B-STRUCTURE. The B2B brain owns its own count (3) and asserts that all
// three closed-won skills reference the shared small-N discipline (the
// "every consuming skill references it" half of the small-N precedent;
// all three issue per-channel verdicts on a deal / opportunity count).
// =====================================================================

describe("B2B-STRUCTURE. B2B brain count + shared-discipline references", () => {
  const B2B_NAMES = [
    "break-even-payback-by-channel",
    "cost-per-opportunity",
    "closed-won-revenue-attribution",
  ];

  test("3 B2B skills are discovered", () => {
    expect(B2B_SKILLS.length).toBe(3);
  });

  test("every B2B skill names brain b2b-enterprise-slg", () => {
    for (const s of B2B_SKILLS) expect(s.brain).toBe("b2b-enterprise-slg");
  });

  test("the three closed-won skills are present by name", () => {
    for (const n of B2B_NAMES) {
      expect(B2B_SKILLS.some((s) => s.name === n), `missing B2B skill: ${n}`).toBe(true);
    }
  });

  test("every B2B skill references shared/small-n-verdict-suppression", () => {
    for (const s of B2B_SKILLS) {
      expect(
        s.body.includes("../../small-n-verdict-suppression.md"),
        `${s.name}: must reference ../../small-n-verdict-suppression.md (issues per-channel verdicts on a count)`,
      ).toBe(true);
    }
  });

  test("every B2B skill references shared/zero-result-protocol (report-reader)", () => {
    for (const s of B2B_SKILLS) {
      expect(
        s.body.includes("../../zero-result-protocol.md"),
        `${s.name}: must reference ../../zero-result-protocol.md (SPEC §8 rule 15)`,
      ).toBe(true);
    }
  });

  // The two companion-read skills reference the shared cross-report
  // figure-verification rule, which is inert until a skill references it. One
  // line each, guarded here so it cannot ship inert.
  test("break-even-payback-by-channel references the cross-report figure-verification rule", () => {
    const s = B2B_SKILLS.find((k) => k.name === "break-even-payback-by-channel")!;
    expect(
      /cross-report figure-verification/i.test(s.body) && s.body.includes("../../output-formatting.md"),
      "break-even-payback-by-channel must reference ../../output-formatting.md's cross-report figure-verification rule",
    ).toBe(true);
  });

  test("cost-per-opportunity references the cross-report figure-verification rule", () => {
    const s = B2B_SKILLS.find((k) => k.name === "cost-per-opportunity")!;
    expect(
      /cross-report figure-verification/i.test(s.body) && s.body.includes("../../output-formatting.md"),
      "cost-per-opportunity must reference ../../output-formatting.md's cross-report figure-verification rule",
    ).toBe(true);
  });
});
