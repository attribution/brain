import { describe, expect, test } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import {
  findAllSkills,
  findSharedSkills,
} from "./helpers/skill-parser.js";
import { untracedTokens } from "./helpers/number-extractor.js";
import { bannedOnSurface, customerSurface, readsWithoutFullAudit, moneyWithoutTimeframe, cohortAgeCodes, unsourcedClaims, unverifiedWonRevenue, planPrerequisiteConflicts, handoffsWithoutAttributionOffer, workingLineViolations, identityEmailViolations, planLinesNamingSetup, briefingPreamble, b2bWordsOnDtcSurface, shareWordsWithoutCalc, calcKeyProblems, B2B_GOAL_LINE } from "./helpers/jargon.js";
import { copyCheckFailures, type WeekCopy } from "./helpers/copy-check.js";
import { placeSegments } from "./helpers/test-eligibility.js";
import { parseDashboardRows, parseNumeric } from "./helpers/leaf-walker.js";
import { brainDocPath, docPath, golden, goldenNames, goldenPath, PLUGIN_DIR, PLUGIN_REL, pluginSkills, skillDir, skillPath, withTopics } from "../scripts/plugin-paths.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}
const flat = (t: string) => t.replace(/\n>\s?/g, "\n").replace(/\s+/g, " ");

// Repo-wide, brain-neutral guards. Everything here iterates findAllSkills (every
// brain's skills + the shared skills) OR guards a shared/ discipline doc, so an
// invariant that must hold for EVERY skill is asserted ONCE here rather than
// re-scoped-and-duplicated into each per-brain file (the review-ratified home).
// Per-brain files (dtc-brain.test.ts, b2b-brain.test.ts) own only their own
// per-skill blocks, goldens, and skill count.

const ALL_SKILLS = findAllSkills(REPO_ROOT);
const SHARED_SKILLS = findSharedSkills(REPO_ROOT);

// =====================================================================
// Shared-skill count and brain-name. The shared library is 8 skills: two
// reference patterns other skills include (pick-conversion-event,
// pick-attribution-model) and four deliberately RUNNABLE shared skills,
// orientation, mmm-export, recap, and
// briefing, all brain-agnostic by design. Those four are the only runnable skills
// allowed in shared/ (block C in dtc-brain.test.ts exempts exactly them). No global all-brains count lives
// anywhere - each brain owns its own.
// =====================================================================

describe("Shared skills: count and brain-name", () => {
  test("12 shared skills are discovered", () => {
    expect(SHARED_SKILLS.length).toBe(12);
  });

  test("every shared skill names brain shared", () => {
    for (const s of SHARED_SKILLS) expect(s.brain).toBe("shared");
  });
});

// =====================================================================
// Repo-wide template invariants (formerly DTC blocks A/B/C). These must
// hold for EVERY skill in EVERY brain, so they iterate findAllSkills here.
// =====================================================================

describe("Repo-wide skill-template invariants (every brain)", () => {
  test("every skill has 3-5 example trigger phrases", () => {
    for (const s of ALL_SKILLS) {
      expect(
        s.triggerPhrases.length,
        `${s.name}: ${s.triggerPhrases.length} trigger phrases`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        s.triggerPhrases.length,
        `${s.name}: ${s.triggerPhrases.length} trigger phrases`,
      ).toBeLessThanOrEqual(5);
    }
  });

  test("every skill's description leads with its use, carries its quoted trigger phrases and one do-not-use line", () => {
    for (const s of ALL_SKILLS) {
      const desc = s.description;
      expect(/^(Trigger|Use) /.test(desc), `${s.name}: the description opens with what the skill gives, not "Trigger when"`).toBe(false);
      expect((desc.match(/"[^"]+"/g) ?? []).length >= 2, `${s.name}: at least two quoted trigger phrases`).toBe(true);
      expect((desc.match(/Do not use for/g) ?? []).length, `${s.name}: one "Do not use for" line`).toBe(1);
    }
  });

  test("no skill instructs invoking another skill as a subroutine (reference-pattern rule)", () => {
    const FORBIDDEN = [
      /invoke\s+(another\s+)?skill/i,
      /call\s+(another\s+)?skill/i,
      /trigger\s+(another\s+)?skill/i,
    ];
    for (const s of ALL_SKILLS) {
      for (const pattern of FORBIDDEN) {
        const m = s.body.match(pattern);
        expect(
          m,
          `${s.name}: forbidden invocation phrase "${m?.[0]}" — skills are reference patterns, not subroutines`,
        ).toBeNull();
      }
    }
  });

  test("no skill uses 'session cache' or 'cached output' terminology", () => {
    const FORBIDDEN = [/session cache/i, /cached output/i, /store.*in.*cache/i];
    for (const s of ALL_SKILLS) {
      for (const pattern of FORBIDDEN) {
        const m = s.body.match(pattern);
        expect(
          m,
          `${s.name}: forbidden cache phrase "${m?.[0]}" — convention is "result in conversation context"`,
        ).toBeNull();
      }
    }
  });
});

// =====================================================================
// Config-resolution precedence guard — formerly DTC
// block K. Brain-neutral: guards the shared doc and the repo-wide
// every-skill reference.
// =====================================================================

describe("Config-resolution precedence guard", () => {
  const CONFIG_DOC = readUtf8(docPath("config-resolution"));

  test("shared/config-resolution/README.md exists and is non-empty", () => {
    expect(CONFIG_DOC.length).toBeGreaterThan(0);
  });

  const DOC_ANCHORS: { label: string; re: RegExp }[] = [
    {
      label: "names both config files (local before template)",
      re: /brain-config\.local\.md[\s\S]*brain-config\.md/,
    },
    {
      label: "precedence (local overrides template)",
      re: /takes precedence/i,
    },
    {
      label: "placeholder-is-not-a-value",
      re: /not a value|placeholders are not values/i,
    },
    {
      label: "binding-field hard stop when unbound",
      re: /unbound|not bound to a project/i,
    },
    // The single config-write gate (ask-then-write, every path).
    {
      label: "config-write gate section present",
      re: /config-write gate/i,
    },
    {
      label: "gate steps: show the exact intended write → yes → write",
      re: /show the exact intended write/i,
    },
    {
      label: "announce-then-write is a violation",
      re: /announce-then-write is a violation/i,
    },
    {
      label: "every write path is in scope, not just the first-run offer",
      re: /every write path is in scope/i,
    },
  ];

  for (const a of DOC_ANCHORS) {
    test(`config-resolution doc carries anchor: ${a.label}`, () => {
      expect(
        a.re.test(CONFIG_DOC),
        `shared/config-resolution/README.md missing anchor: ${a.label}`,
      ).toBe(true);
    });
  }

  // EVERY path that can WRITE config routes through the single
  // config-write gate (show → confirm → write), not just the first-run offer.
  // One test per config-writing path (the sweep the requirement mandates).
  const CONFIG_WRITERS = [
    skillPath("orientation"),
    skillPath("briefing"), // the close's remember-setup and save-plan offers
    skillPath("cohort-payback-review"),
    skillPath("break-even-payback-by-channel"),
  ];
  for (const f of CONFIG_WRITERS) {
    test(`config-writing path references the config-write gate: ${f}`, () => {
      const txt = readUtf8(f);
      expect(
        /config-write gate/i.test(txt),
        `${f}: a path that can write brain-config.local.md must route through the single config-write gate (#44)`,
      ).toBe(true);
      // and must not permit announce-then-write on that path
      expect(
        /announce-then-write/i.test(txt),
        `${f}: the write path must name announce-then-write as the failure to avoid (#44)`,
      ).toBe(true);
    });
  }

  // Every config-reading skill in every brain references the discipline rather
  // than restating precedence inline. All skills read at least one config field.
  test("every skill references shared/config-resolution in Required configuration", () => {
    for (const s of ALL_SKILLS) {
      const reqCfg = s.sections["Required configuration"] ?? "";
      expect(
        reqCfg.includes("../../config-resolution.md"),
        `${s.name}: Required configuration must reference ../../config-resolution.md (SPEC §8 rule 9)`,
      ).toBe(true);
    }
  });
});

// =====================================================================
// Cohort-payback discipline core. The vertical-neutral reading
// methodology extracted from DTC's cohort-payback-review. This doc-presence
// guard holds the block-U methodology anchors that MOVED here from the DTC
// wrapper (anchor conservation, per the approved migration table). Both the
// DTC and B2B payback skills are thin wrappers that reference this doc; the
// per-brain wrapper floors live in each brain's test file.
// =====================================================================

describe("Cohort-payback discipline core doc", () => {
  const DOC_RAW = readUtf8(docPath("cohort-payback-discipline"));
  // Collapse whitespace so anchors are robust to incidental markdown
  // line-wrapping (the block-S lesson: this doc hard-wraps at ~76 cols, so a
  // phrase like "young, not failing" can split across a newline).
  const DOC = DOC_RAW.replace(/\s+/g, " ");

  test("shared/cohort-payback-discipline/README.md exists and is non-empty", () => {
    expect(DOC_RAW.length).toBeGreaterThan(0);
  });

  const DOC_ANCHORS: { label: string; re: RegExp }[] = [
    // refuse-on-backward (rule 14)
    { label: "refuses on a backward view", re: /refuse[\s\S]{0,400}backward|backward[\s\S]{0,400}refuse/i },
    { label: "look-forward instrument", re: /look-forward/i },
    { label: "checks the view direction field (attribution_type)", re: /attribution_type/i },
    { label: "names the direction check", re: /direction/i },
    { label: "names the Marketer Spend view requirement", re: /Marketer Spend/i },
    {
      label: "precondition, not a disclosable caveat",
      re: /precondition, not a disclosable caveat/i,
    },
    // unbound-stop (rule 9) + the named look_forward_view_id callout
    { label: "names look_forward_view_id (shared field name)", re: /look_forward_view_id/ },
    {
      label: "placeholder → stop before the direction check (independent layers)",
      re: /placeholder[\s\S]{0,200}stop|stop[\s\S]{0,200}placeholder/i,
    },
    {
      label: "two independent layers (unbound vs wrong-direction)",
      re: /independent layer/i,
    },
    // never-recompute (rule 11)
    {
      label: "never recompute served ROAS / Break-Even (rule 11)",
      re: /never recompute/i,
    },
    { label: "names Break-Even age", re: /Break-Even/i },
    // lead-with-Summary (rule 13)
    { label: "leads with the server ## Summary", re: /## Summary/ },
    // polling verbatim (rule 12)
    { label: "polling URL verbatim", re: /started report polling[\s\S]{0,200}verbatim|verbatim[\s\S]{0,200}polling/i },
    // compare-at-same-age
    { label: "compare at the same age", re: /same age/i },
    { label: "never by totals", re: /never by totals/i },
    { label: "a '—' cell is young, not failing", re: /young, not failing/i },
    // window-is-semantics — rescoped: lookback is INERT on a look-forward view
    // (rule 14), and the dilution mechanism is a backward-view property only.
    { label: "window is semantics", re: /window is semantics/i },
    { label: "lookback is inert on a look-forward view (rule 14)", re: /inert/i },
    { label: "dilution scoped to backward views", re: /backward/i },
    { label: "a different window means a different view", re: /different view/i },
    // basis separation (rule 10)
    { label: "never mixed with dashboard fractional credit (rule 10)", re: /never mix with dashboard credit/i },
    { label: "names fractional multi-touch credit", re: /fractional multi-touch credit/i },
    // structural / all-zero cross-reference (rule 15)
    { label: "cross-references zero-result-protocol (rule 15)", re: /zero-result-protocol/ },
    { label: "an all-zero cohort report is a data question", re: /data question/i },
  ];

  for (const a of DOC_ANCHORS) {
    test(`cohort-payback-discipline doc carries anchor: ${a.label}`, () => {
      expect(
        a.re.test(DOC),
        `shared/cohort-payback-discipline/README.md missing anchor: ${a.label}`,
      ).toBe(true);
    });
  }
});

// =====================================================================
// Small-N verdict-suppression discipline (the second shared
// precedent). Doc-presence guard: the doc exists and carries its core
// anchors. The "every consuming skill references it" check lives in each
// consuming brain's test file (the B2B skills, in eval/b2b-brain.test.ts).
// =====================================================================

describe("Small-N verdict-suppression discipline doc", () => {
  const DOC_RAW = readUtf8(docPath("small-n-verdict-suppression"));
  const DOC = DOC_RAW.replace(/\s+/g, " ");

  test("shared/small-n-verdict-suppression/README.md exists and is non-empty", () => {
    expect(DOC_RAW.length).toBeGreaterThan(0);
  });

  const DOC_ANCHORS: { label: string; re: RegExp }[] = [
    {
      label: "suppress or degrade to an observation below the floor",
      re: /suppress[\s\S]{0,60}(observation|verdict)|degrade[\s\S]{0,40}observation/i,
    },
    { label: "one deal moves every ratio", re: /one deal moves every ratio/i },
    {
      label: "the threshold is a per-brain config field (deal_count_materiality_floor)",
      re: /deal_count_materiality_floor/,
    },
    {
      label: "not a new Layer-1 rule (skill-level; the rule-15 family)",
      re: /not a new Layer-1 rule/i,
    },
    { label: "never redistributes to reach the floor", re: /never redistribute/i },
    {
      label: "never hides the data (verdict, not disclosure)",
      re: /never hide[\s\S]{0,40}data/i,
    },
    { label: "cross-references rule 15 / zero-result", re: /rule 15|zero-result-protocol/i },
    { label: "generalizes to sub-materiality ratio denominators", re: /sub-materiality denominator|division artifact/i },
  ];

  for (const a of DOC_ANCHORS) {
    test(`small-n-verdict-suppression doc carries anchor: ${a.label}`, () => {
      expect(
        a.re.test(DOC),
        `shared/small-n-verdict-suppression/README.md missing anchor: ${a.label}`,
      ).toBe(true);
    });
  }
});

// =====================================================================
// Cross-report figure-verification discipline.
// Output-formatting home: every served figure is re-verified against its
// named source report before it is written (the multi-report cross-
// contamination guard). Doc-presence anchors, brain-neutral.
// =====================================================================

describe("Cross-report figure-verification discipline (output-formatting, B2)", () => {
  const DOC = readUtf8(docPath("output-formatting")).replace(/\s+/g, " ");

  test("output-formatting carries the cross-report figure-verification rule", () => {
    expect(
      /re-verify (every|each) served figure against (its|the) named source report/i.test(DOC),
      "shared/output-formatting/README.md missing the cross-report figure-verification rule (B2)",
    ).toBe(true);
  });

  test("names the multi-report cross-contamination hazard", () => {
    expect(
      /multi-report[\s\S]{0,80}(contaminat|cross-contamination)|cross-contamination/i.test(DOC),
      "shared/output-formatting/README.md must name the multi-report cross-contamination hazard",
    ).toBe(true);
  });
});

// The plugin manifest <-> skills consistency guard moved to eval/plugin-and-state.test.ts, against the
// generated plugin; this repository no longer carries a manifest.

// =====================================================================
// .mcp.json validity.
//
// Current Claude Code SKIPS a project-level MCP server entry that has a
// "url" but no "type" (silently, at load). This file drifted once — shipped
// url-without-type, so the Attribution connector never loaded on path (b) —
// and must fail the suite if it drifts again.
// =====================================================================

describe(".mcp.json validity — attribution connector loads on path (b)", () => {
  const MCP = JSON.parse(readUtf8(".mcp.json")) as {
    mcpServers?: Record<string, { url?: string; type?: string }>;
  };
  const attribution = MCP.mcpServers?.attribution;

  test(".mcp.json parses and declares an mcpServers.attribution entry", () => {
    expect(attribution, ".mcp.json has no mcpServers.attribution entry").toBeDefined();
  });

  test("attribution entry carries the expected Attribution MCP url", () => {
    expect(attribution?.url).toBe("https://mcp.attributionapp.com/mcp");
  });

  test('attribution entry carries "type": "http" (else Claude Code skips it)', () => {
    expect(
      attribution?.type,
      'attribution entry is missing "type": "http" — current Claude Code skips ' +
        "url-without-type entries silently at the project level (SPEC §6.1 path (b)).",
    ).toBe("http");
  });
});

// =====================================================================
// required_tools frontmatter guard. The linter enforces
// this per-skill in CI; this consolidated vitest guard locks the intent:
// the canonical surface exists, every skill declares required_tools, and
// no skill names a tool absent from scripts/mcp-tool-surface.json (the
// arc's entitlement enumeration, A3, consumes the field). Failure messages
// name the offending skill.
// =====================================================================

describe("required_tools frontmatter guard", () => {
  const TOOL_SURFACE: string[] = (JSON.parse(readUtf8("scripts/mcp-tool-surface.json")).tools ?? []);
  const surface = new Set(TOOL_SURFACE);

  function requiredToolsOf(filePath: string): unknown {
    // The plugin form: a comma-separated string under metadata.
    const rt = (matter(readFileSync(filePath, "utf8")).data as { metadata?: { required_tools?: string } }).metadata?.required_tools;
    return typeof rt === "string" ? rt.split(",").map((t) => t.trim()).filter(Boolean) : rt;
  }

  test("canonical MCP tool-surface list is present and non-empty", () => {
    expect(Array.isArray(TOOL_SURFACE) && TOOL_SURFACE.length > 0,
      "scripts/mcp-tool-surface.json must expose a non-empty tools[] array").toBe(true);
  });

  test("every skill declares a non-empty required_tools list", () => {
    for (const s of ALL_SKILLS) {
      const rt = requiredToolsOf(s.filePath);
      expect(Array.isArray(rt) && rt.length > 0,
        `${s.name}: required_tools frontmatter is missing or empty (SPEC §7)`).toBe(true);
    }
  });

  test("every skill's required_tools ⊆ the canonical surface", () => {
    for (const s of ALL_SKILLS) {
      const rt = requiredToolsOf(s.filePath) as unknown[];
      for (const t of rt ?? []) {
        expect(surface.has(String(t)),
          `${s.name}: required_tools names "${t}", absent from scripts/mcp-tool-surface.json (rename drift?)`).toBe(true);
      }
    }
  });
});

// =====================================================================
// Orientation first-run arc guard (Section A / rule 16). The gate
// (rule 16) guarantees the arc is ATTEMPTED; this guard locks the arc's
// Layer-2 content in orientation's SKILL.md so its beats cannot silently
// regress. Presence anchors, per beat (A1–A5).
// =====================================================================

describe("Orientation first-run arc (Section A)", () => {
  const O = readUtf8(skillPath("orientation"));
  function slice(startMarker: string, endMarker: string, label: string): string {
    const s = O.indexOf(startMarker);
    if (s === -1) throw new Error(`arc guard: start marker not found: ${startMarker} (${label})`);
    const e = O.indexOf(endMarker, s + startMarker.length);
    if (e === -1) throw new Error(`arc guard: end marker not found: ${endMarker} (${label})`);
    return O.slice(s, e).replace(/\s+/g, " ");
  }
  const ARC_INTRO = slice("## First-run arc", "### A1.", "arc-intro");
  const A1 = slice("### A1.", "### A2.", "A1");
  const A2 = slice("### A2.", "### A3.", "A2");
  const A3 = slice("### A3.", "### A4.", "A3");
  const A4 = slice("### A4.", "### A5.", "A4");
  const A5 = slice("### A5.", "### A6.", "A5");
  const A6 = slice("### A6.", "## Critical: no math", "A6");

  test("arc intro states the identity-first ordering (no report before A2 confirm)", () => {
    expect(/do not read any report before A2 is confirmed/i.test(ARC_INTRO),
      "arc intro must bar any report read before A2 identity confirmation (#33)").toBe(true);
    expect(
      /identity confirm[\s\S]*entitlement[\s\S]*data-health[\s\S]*vertical[\s\S]*engage the question/i.test(ARC_INTRO),
      "arc intro must name the ordered sequence ending in engaging the question").toBe(true);
  });

  test("A1 empty-state: narrated /mcp steps and the UTM-tagged trial link", () => {
    expect(/\/mcp/.test(A1)).toBe(true);
    expect(/dashboard\.attributionapp\.com\/onboarding\?utm_source=claude&utm_campaign=plugin/.test(A1),
      "A1 must carry the exact UTM-tagged trial link").toBe(true);
  });
  test("A1 empty-state: states the no-jargon prohibition", () => {
    expect(/never say "MCP server" or "OAuth/i.test(A1),
      'A1 must instruct against "MCP server" / "OAuth" jargon').toBe(true);
  });
  test("A1 empty-state: auth URL translated to steps, never pasted raw", () => {
    expect(/authorization URL/i.test(A1),
      "A1 must address a returned authorization URL").toBe(true);
    expect(/do NOT paste it/i.test(A1),
      "A1 must forbid pasting a raw auth URL").toBe(true);
  });
  // The trial link is non-discretionary: offered conditionally, it gets dropped
  // while the steps stay.
  test("A1 empty-state: trial link is unconditional, never gated on inferred context", () => {
    expect(/For someone without an Attribution account/i.test(A1),
      "A1 must not gate the trial link on an account condition").toBe(false);
    expect(/\*\*Always\*\* include the trial link/.test(A1)).toBe(true);
    expect(/Both halves are non-discretionary/.test(A1)).toBe(true);
    expect(/context inference[\s\S]{0,120}not grounds\s+to drop either half/i.test(A1)).toBe(true);
  });
  test("rule 10 floor carries both empty-state halves in every Layer-1 carrier", () => {
    const LINK = "dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin";
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const flat = readUtf8(f).replace(/\s+/g, " ");
      expect(flat.includes(LINK), `${f}: rule 10 floor must carry the trial link`).toBe(true);
      expect(/empty-state response always carries both halves/i.test(flat.replace(/\*/g, "")), `${f}: both-halves clause`).toBe(true);
      expect(/not grounds to drop either half/i.test(flat.replace(/\*/g, "")), `${f}: inference clause`).toBe(true);
    }
  });
  test("empty-state golden pins both halves and no raw auth URL", () => {
    const g = readUtf8(golden("orientation", "empty-state.md"));
    const body = g.replace(/<!--[\s\S]*?-->/, "");
    expect(/`\/mcp`/.test(body) && /Authenticate/.test(body) && /Allow/.test(body)).toBe(true);
    expect(body.includes("https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin")).toBe(true);
    expect(/oauth|authorize\?|client_id=|MCP server/i.test(body), "no raw auth URL or jargon").toBe(false);
  });
  test("A1 empty-state: beats fire as written, not an improvised floor", () => {
    expect(/as written/i.test(A1),
      "A1 must instruct the beats fire as written, not improvised").toBe(true);
  });
  test("A2 identity confirm: get_project_context + Connected-to confirmation", () => {
    // Since the floor amendment A2 names the call through its pointers to the first-contact gate, which makes it.
    expect(/\.\.\/\.\.\/always-on\.md`, The\s+saved account/.test(A2)).toBe(true);
    expect(/call\s+`get_project_context`\s+\*\*before answering/.test(readUtf8("plugin/attribution-brain/always-on.md"))).toBe(true);
    expect(/Connected to/i.test(A2)).toBe(true);
  });
  test("A2 identity confirm: wrong-account recovery in marketer language", () => {
    expect(/log out of Attribution in the browser/i.test(A2)).toBe(true);
    expect(/re-authenticat/i.test(A2)).toBe(true);
  });
  test("A2 recovery is re-auth-only; no name-relay shortcut", () => {
    // Positive: recovery is explicitly re-authentication only.
    expect(/re-authentication only/i.test(A2),
      "A2 must state recovery is re-authentication only (#42)").toBe(true);
    // Negative: the impossible name-relay option must be named as a dead end,
    // not offered as a path.
    expect(/name-relay/i.test(A2),
      "A2 must name the name-relay shortcut to rule it out (#42)").toBe(true);
    expect(/cannot change which project|dead end|must not be offered/i.test(A2),
      "A2 must state a name-relay cannot work / must not be offered (#42)").toBe(true);
  });
  test("A3 entitlement: whoami + required_tools aggregation", () => {
    expect(/whoami/.test(A3)).toBe(true);
    expect(/required_tools/.test(A3) && /aggregat/i.test(A3)).toBe(true);
  });
  test("A3 entitlement: translates access level to plain language, no raw preset", () => {
    expect(/access level/i.test(A3),
      "A3 must translate entitlement to plain-language 'access level'").toBe(true);
    expect(/plain\s*language/i.test(A3),
      "A3 must instruct plain-language, customer-facing entitlement").toBe(true);
  });
  test("A3 entitlement: four modes incl deny-all + escalation before binding", () => {
    for (const mode of [/wildcard/i, /whitelist/i, /dashboard-only/i, /deny-all/i]) {
      expect(mode.test(A3), `A3 missing entitlement mode: ${mode}`).toBe(true);
    }
    expect(/escalation/i.test(A3)).toBe(true);
  });
  test("A4 data-health: unknown-source share via code tool, customer-facing provenance", () => {
    expect(/unknown-source share/i.test(A4)).toBe(true);
    expect(/unknown_source_alert_share/.test(A4)).toBe(true);
    expect(/code-execution tool/i.test(A4)).toBe(true);
    expect(/no channel attached/i.test(A4),
      "A4 must present the share in the customer-facing provenance form").toBe(true);
  });
  test("A4 data-health: look-forward remedy + near-duplicate event flags", () => {
    expect(/look-forward \(Marketer Spend\) view/i.test(A4)).toBe(true);
    expect(/near-duplicate/i.test(A4)).toBe(true);
  });
  // The vertical is inferred from the data shape and stated as a
  // correctable assumption; the two-vertical question is the fallback only.
  test("A5 vertical: inferred and stated, asked only when the data can't settle it", () => {
    expect(/Infer the vertical from the data shape; do not ask/i.test(A5)).toBe(true);
    expect(/correctable/i.test(A5)).toBe(true);
    expect(/Ask only when the data can't settle it/i.test(A5)).toBe(true);
    expect(/ecommerce \(DTC\)/i.test(A5)).toBe(true);
    expect(/B2B sales pipeline/i.test(A5)).toBe(true);
    expect(/once/i.test(A5)).toBe(true);
  });
  test("arc: one confirmation, then the briefing; no menus", () => {
    expect(/exactly\s+one thing, the identity confirm/i.test(ARC_INTRO)).toBe(true);
    expect(/No menus, no business-type question,\s+no basis questions/i.test(ARC_INTRO)).toBe(true);
    expect(/engage the question: \*\*read and run `\.\.\/briefing\/SKILL\.md`\*\*/.test(ARC_INTRO)).toBe(true);
    expect(/Want a quick tour/i.test(ARC_INTRO), "the tour offer lives in A1 only").toBe(false);
    expect(/Want a quick tour of how this works\?/.test(A1), "the tour offer lives in A1").toBe(true);
  });
  test("A3: one line unless something is blocked; no capability list", () => {
    expect(/One line unless something is blocked/i.test(A3)).toBe(true);
    expect(/no capability\s+list/i.test(A3)).toBe(true);
  });
  test("A4: the health check is the briefing study's first read", () => {
    expect(/first read of the briefing's study/i.test(A4)).toBe(true);
  });
  test("A6 persist-offer: after first analysis, offer once, write only on yes", () => {
    expect(/first successful analysis/i.test(A6),
      "A6 must offer after the first successful analysis").toBe(true);
    expect(/once/i.test(A6), "A6 must offer only once").toBe(true);
    expect(/only on an explicit yes/i.test(A6),
      "A6 must write only on an explicit yes (rule 11 ask-then-write)").toBe(true);
    expect(/brain-config\.local\.md/i.test(A6),
      "A6 must name brain-config.local.md as the write target").toBe(true);
    // The write is shown before it lands, routed through the
    // single config-write gate, and announce-then-write is named as the failure.
    expect(/before\W+writing/i.test(A6),
      "A6 must show the values BEFORE writing (config-write gate)").toBe(true);
    expect(/config-write gate/i.test(A6),
      "A6 must route through the single config-write gate (#44)").toBe(true);
    expect(/announce-then-write is a violation/i.test(A6),
      "A6 must name announce-then-write as a violation (#44)").toBe(true);
  });
  test("A6: in the briefing's close the offer is a statement", () => {
    expect(/When the briefing ran, the offer lives in\s+its close, as a statement/i.test(A6)).toBe(true);
  });
  test("A6 defers the persist-offer on a suspect basis", () => {
    expect(/suspect|anomal/i.test(A6),
      "A6 must defer the offer when the basis is flagged suspect/anomalous").toBe(true);
    expect(/settled the right view/i.test(A6),
      "A6 must promise the offer once a clean basis is confirmed").toBe(true);
  });
});

// =====================================================================
// Action box discipline.
// Every skill-labeled analysis carries an action box (3–5 imperative bullets);
// it follows the briefing's order: label, warranty, reads, the
// data, what it means, then the box, then "Next:". The canonical spec lives
// in shared/output-formatting; each analysis skill's Output format references
// it; the order itself is guarded in eval/analysis-order.test.ts.
// =====================================================================

describe("Action box discipline", () => {
  const OF = readUtf8(docPath("output-formatting"));

  test("output-formatting carries the Action box section with its rules", () => {
    expect(/##\s+Action box/i.test(OF), "missing the Action box section").toBe(true);
    expect(/3.5 imperative\s+bullets/i.test(OF), "must state 3–5 imperative bullets").toBe(true);
    expect(/pure imperative with no numbers/i.test(OF), "headline: pure imperative, no numbers").toBe(true);
    expect(/at most one number/i.test(OF), "justification: at most one number").toBe(true);
    expect(/confidence grade/i.test(OF), "justification: a confidence grade where not certain").toBe(true);
    expect(/trigger that would change the call/i.test(OF), "justification: the trigger that would change the call").toBe(true);
    expect(/watching.not.acting/i.test(OF), "sub-floor observations fenced as watching-not-acting").toBe(true);
    // One warranty rendering (the adapted form is retired) and the
    // briefing's named exemption from opens-with-the-box, with its reason.
    expect(/One warranty rendering/i.test(OF), "one canonical warranty rendering").toBe(true);
    expect(/No\s+shorter or adapted rendering exists/i.test(OF), "the adapted form is retired").toBe(true);
    expect(/Named exemption: `briefing`/.test(OF), "the briefing exemption, by exact name").toBe(true);
    expect(/designed for\s+single-analysis outputs, and the briefing is the composition/i.test(OF),
      "the exemption records its reason where the rule lives").toBe(true);
    expect(/offers render as \*\*statements\*\*/i.test(OF), "offers as statements: exactly one closing question").toBe(true);
  });

  test("action box position: the briefing's order, the box after the data and its meaning", () => {
    const flat = OF.replace(/\s+/g, " ");
    expect(/precedes the analysis BODY/i.test(flat), "the retired opens-with-the-box rule").toBe(false);
    expect(/The briefing's order\.\*\* Every single analysis follows the briefing's order/.test(flat)).toBe(true);
    expect(/The box never comes above the analysis body/.test(flat)).toBe(true);
  });

  // Per-figure auditability — every action-box / verdict / recap
  // figure is served-with-adjacent-link OR brain-derived-with-arithmetic.
  test("per-figure auditability rule present and referenced from the action box", () => {
    const flat = OF.replace(/\s+/g, " ");
    expect(/##\s+Per-figure auditability/i.test(OF), "missing the Per-figure auditability section").toBe(true);
    expect(/action-box bullet, a verdict, or a recap/i.test(flat), "scope: action box, verdicts, recaps").toBe(true);
    expect(/Served verbatim, with its report link adjacent/i.test(flat), "path 1: served verbatim + adjacent report link").toBe(true);
    expect(/Calculated, with the arithmetic shown/i.test(flat) && /the brain's\s+calculation/i.test(flat), "path 2: the brain's calculation + arithmetic shown").toBe(true);
    expect(/figure with neither is a violation/i.test(flat), "a figure with neither is a violation").toBe(true);
    const box = OF.slice(OF.indexOf("## Action box"), OF.indexOf("## Explanation surfaces"));
    expect(/Per-figure auditability/i.test(box), "the Action box section must reference the auditability rule").toBe(true);
  });

  test("cost-per-opportunity golden demonstrates link adjacency on a served box figure", () => {
    const g = readUtf8(golden("cost-per-opportunity", "cost-per-opportunity.2026-06_2026-09.md"));
    // The box follows the data, so the link it points to is above it.
    const box = g.slice(g.indexOf("### Do this now")).replace(/\s+/g, " ");
    expect(/\$2,000 \(report link above\)/.test(box), "served box figure must point to its report link").toBe(true);
    expect(/\[Open this read in Attribution\]\(https?:/.test(g.split(/^### Headline/m)[0]), "the report link must be emitted above the body").toBe(true);
  });

  // The 12 skill-labeled analyses (each has a golden). Shared reference skills
  // (orientation, pick-*) are NOT skill-labeled analyses and are excluded.
  const ANALYSES: { dir: string; golden: string }[] = [
    { dir: skillDir("profit-leak-finder"), golden: "profit-leak-finder.2024-07-01_2024-07-07.md" },
    { dir: skillDir("winning-creative-amplifier"), golden: "winning-creative-amplifier.2024-07-01_2024-07-07.md" },
    { dir: skillDir("ai-referral-tracker"), golden: "ai-referral-tracker.2024-07-01_2024-07-07.md" },
    { dir: skillDir("budget-reallocation-grounded"), golden: "budget-reallocation-grounded.2024-07-01_2024-07-07.md" },
    { dir: skillDir("cohort-payback-review"), golden: "cohort-payback-review.2024-04_2024-07.md" },
    { dir: skillDir("journey-patterns"), golden: "journey-patterns.2024-07.md" },
    { dir: skillDir("platform-vs-attributed-credit-check"), golden: "platform-vs-attributed-credit-check.2024-07-01_2024-07-07.md" },
    { dir: skillDir("weekly-pacing-review"), golden: "weekly-pacing-review.2024-07-14.md" },
    { dir: skillDir("break-even-payback-by-channel"), golden: "break-even-payback-by-channel.2026-03_2026-07.md" },
    { dir: skillDir("cost-per-opportunity"), golden: "cost-per-opportunity.2026-06_2026-09.md" },
    { dir: skillDir("closed-won-revenue-attribution"), golden: "closed-won-revenue-attribution.2026-Q2.md" },
    // The recap is skill-labeled and opens with the standing plan's box.
    { dir: skillDir("recap"), golden: "recap.2026-10-20.md" },
  ];

  for (const a of ANALYSES) {
    test(`${a.dir}: Output format references the action box`, () => {
      const skill = readUtf8(`${a.dir}/SKILL.md`);
      const of = skill.slice(skill.indexOf("## Output format"));
      expect(/action box/i.test(of),
        `${a.dir}: Output format must reference the action box (R2)`).toBe(true);
    });

    test(`${a.golden}: the action box ${a.dir === skillDir("recap") ? "opens the recap (its named exemption)" : "follows the report data"}`, () => {
      const g = readUtf8(goldenPath(a.golden));
      // A single analysis follows the briefing's order, so its first "### " section is data, never the box;
      // the recap keeps its standing-plan box first by name.
      const firstHeading = g.match(/^### .*/m);
      expect(firstHeading, `${a.golden}: no "### " section heading found`).not.toBeNull();
      expect(firstHeading![0].startsWith("### Do this now"),
        `${a.golden}: found "${firstHeading?.[0]}" first`).toBe(a.dir === skillDir("recap"));
      expect(g.includes("### Do this now"), `${a.golden}: carries the box`).toBe(true);
    });

    // Each golden stands as the session's first analysis, so it
    // carries the ONE canonical warranty, exactly once, in the fixed position:
    // the label, then the boundary, then the audit line, all above the box.
    test(`${a.golden}: one canonical warranty, in the fixed position (label, warranty, audit line)`, () => {
      const g = readUtf8(goldenPath(a.golden));
      const flatG = g.replace(/\n>\s?/g, " ").replace(/\s+/g, " ");
      expect(flatG.includes("Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate the brain by saving preferences to a Claude Project or forking it from the [GitHub repo](https://github.com/attribution/brain)."),
        `${a.golden}: the canonical three-sentence boundary`).toBe(true);
      expect((g.match(/Attribution is not responsible for recommendations/g) ?? []).length, `${a.golden}: exactly one warranty`).toBe(1);
      expect(/the brain does not warrant the decision|calls to make, not facts/i.test(g),
        `${a.golden}: the retired adapted rendering`).toBe(false);
      const lines = g.split("\n");
      const label = lines.findIndex((l) => /^\**Analysis: /.test(l));
      const w = lines.findIndex((l) => /not responsible for recommendations/.test(l));
      const audit = lines.findIndex((l) => /^`?Audit:/.test(l));
      const box = lines.findIndex((l) => l.startsWith("### Do this now"));
      expect(label, `${a.golden}: the label`).toBe(0);
      if (a.dir === skillDir("recap")) {
        // The recap's label is in chat, its body opens with the title and the warranty, and the
        // audit line is chat-only, below the body's separator.
        expect(w > label && box > w && audit > lines.indexOf("---"), `${a.golden}: label < warranty < box < separator < audit line`).toBe(true);
      } else {
        expect(w > label && audit > w && box > audit, `${a.golden}: label < warranty < audit line < box`).toBe(true);
      }
    });
  }
});

// =====================================================================
// Look-forward attribution carrier + forward-view-zero golden.
// The ingested mechanism doc, its provenance + vendor-confirmed
// facts + corrected tooling section, the forward-view-zero drill-down order,
// and the forward-bound skills' reference to it.
// =====================================================================

describe("Look-forward attribution doc + forward-view-zero", () => {
  const DOC = readUtf8(docPath("look-forward-attribution"));
  const DOC_FLAT = DOC.replace(/\s+/g, " ");

  test("shared/look-forward-attribution/README.md exists and is non-empty", () => {
    expect(DOC.length).toBeGreaterThan(0);
  });

  test("provenance note: the forward facts vendor-confirmed, with no date, team or owner; the next-touch boundary under Date range", () => {
    expect(/Provenance/i.test(DOC), "missing Provenance note").toBe(true);
    const quoted = DOC.replace(/^>\s?/gm, "").replace(/\s+/g, " ");
    expect(/The forward facts are \**vendor-confirmed\**/i.test(quoted), "the provenance says the forward facts are vendor-confirmed").toBe(true);
    expect(/The next-touch boundary holds \**under Date range scope\** only/i.test(quoted)).toBe(true);
    const prov = quoted.slice(quoted.indexOf("**Provenance.**"), quoted.indexOf("**One-line summary.**"));
    expect(prov.length).toBeGreaterThan(100);
    expect(/20\d\d-\d\d-\d\d|engineering|owner/i.test(prov), "the provenance block carries no date, team or owner").toBe(false);
  });

  // Negative anchor: the retired hedge must not survive in any carrier.
  for (const f of [docPath("look-forward-attribution"), "plugin/attribution-brain/always-on.md"]) {
    test(`${f}: no retired 'implicitly confirmed / pending explicit' hedge`, () => {
      const flat = readUtf8(f).replace(/\s+/g, " ");
      expect(/implicitly\W{0,3}confirmed|pending explicit confirmation/i.test(flat),
        `${f}: the next-touch boundary is now explicitly confirmed — remove the hedge`).toBe(false);
    });
  }

  // UI terminology (vendor-confirmed). Day counts follow the vendor's Attribution
  // types page (presets 30 and 90, custom 1 to 365, never a closed list).
  test("terminology: Lookback Window / Marketer Spend View are type names; day-count control is backward-only", () => {
    expect(/"Lookback Window" is the NAME of the backward attribution type/i.test(DOC_FLAT)).toBe(true);
    expect(/"Marketer Spend View" is the name of the forward type/i.test(DOC_FLAT)).toBe(true);
    expect(/presets 30 and 90, or a custom value 1 to 365/i.test(DOC_FLAT), "vendor day-count values (D1)").toBe(true);
    expect(/Historical note|30, 90, 180/i.test(DOC_FLAT), "no superseded list of day counts survives").toBe(false);
    expect(/No day-count control appears in the view editor when Marketer Spend View is selected/i.test(DOC_FLAT)).toBe(true);
    expect(/Lookback Window \(N days\)/.test(DOC_FLAT), "dashboard chrome rendering of backward views").toBe(true);
    expect(/The lookback figure on forward views\./i.test(DOC_FLAT), "the changelog's lookback note").toBe(true);
  });

  // No carrier pins a closed list of lookback values.
  for (const f of [docPath("look-forward-attribution"), "plugin/attribution-brain/always-on.md"]) {
    test(`${f}: no closed list of lookback values (allowed values 30, 90, 180)`, () => {
      const flat = readUtf8(f).replace(/\s+/g, " ");
      expect(/allowed values 30, 90, 180|\(30, 90, 180\)/i.test(flat), `${f}: any value 1 to 365 is valid`).toBe(false);
    });
  }

  // The 2026-09-29 "absent on forward views"
  // encoding overclaimed. list_project_views serves the whole pool; the doc
  // records the correction and the pool rule, and no skill may depend on
  // presence or absence.
  test("served-shape correction: list_project_views serves the whole pool; presence/absence means nothing", () => {
    const f = DOC_FLAT.replace(/[*`]/g, "");
    expect(/list_project_views serves the whole parameter pool for every view/i.test(f)).toBe(true);
    expect(/look_forward_scope appears on backward views too/i.test(f)).toBe(true);
    expect(/No skill may depend on that omission/i.test(DOC_FLAT)).toBe(true);
    expect(/absent from the served view and project context - the expected served shape/i.test(DOC_FLAT),
      "the overclaimed absence encoding must be gone").toBe(false);
  });

  test("parameter-pool rule + per-report relevance table (owner / engineering, 2026-10-05)", () => {
    expect(/A view is a parameter pool, not a report definition/.test(DOC)).toBe(true);
    expect(/Never infer applicability, or a view's purpose, from which fields are present or absent/i.test(DOC_FLAT)).toBe(true);
    expect(/Never explain a result by a parameter that doesn't apply/i.test(DOC_FLAT)).toBe(true);
    expect(/\| Parameter \| Dashboard \/ Comparison \| Cohort \| First-time purchasers \| Paths \|/.test(DOC)).toBe(true);
    expect(/Cohort report is revenue-only/i.test(DOC_FLAT)).toBe(true);
    expect(/never explain a cohort spend change by the traffic option/i.test(DOC_FLAT)).toBe(true);
  });

  test("scope: exactly date_range (default) and lifetime; anything else is a served-shape surprise", () => {
    const f = DOC_FLAT.replace(/`/g, "");
    expect(/exactly two values, date_range and lifetime/i.test(f)).toBe(true);
    expect(/A missing value means date_range/i.test(f)).toBe(true);
    expect(/400/.test(f) && /served-shape surprise/i.test(f)).toBe(true);
    expect(/Read the scope from the view record, never from a header/i.test(f)).toBe(true);
    expect(/corroboration, not the source/i.test(f)).toBe(true);
  });

  test("Lifetime reading rule: gap is not a leak, counts fractional, pre-range excluded", () => {
    expect(/Under Lifetime scope, the gap is not a leak/i.test(DOC_FLAT)).toBe(true);
    expect(/Never narrate it as missing, lost or unattributed revenue/i.test(DOC_FLAT)).toBe(true);
    expect(/never round them into "closed N deals\."/i.test(DOC_FLAT)).toBe(true);
    expect(/Conversions dated before the range are excluded/i.test(DOC_FLAT)).toBe(true);
    expect(/\$70 of \$160/.test(DOC) && /0\.83 conversions/.test(DOC_FLAT)).toBe(true);
  });

  test("backward drop-out to Raw Traffic is documented and backward-scoped; checked by the buyer", () => {
    expect(/appears only in \*\*Raw Traffic\*\* \(Attribution types doc, 2026-10-04; backward views only\)/.test(DOC_FLAT)).toBe(true);
    expect(/serves no Raw Traffic row/i.test(DOC_FLAT)).toBe(true);
  });

  test("cross-type: not comparable as numbers; basis check is a presence test only", () => {
    expect(/The two types are not comparable as numbers/i.test(DOC_FLAT)).toBe(true);
    expect(/Backward long-window basis check \(a presence test\)/i.test(DOC_FLAT)).toBe(true);
    expect(/Never narrate the numeric difference between the forward and backward figures/i.test(DOC_FLAT)).toBe(true);
  });

  test("header provenance, first-time purchasers hazard, paths, deprecated fields", () => {
    const f = DOC_FLAT.replace(/[*`]/g, "");
    expect(/Quote that line as the ran-with record, verbatim/i.test(f)).toBe(true);
    expect(/Attribution Model: Linear \| Conversion Event: <event> \| Attribution Type: Forward/.test(f)).toBe(true);
    expect(/runs with the view's type \(section 12\)/i.test(f) && /API default 30/i.test(f)).toBe(true);
    expect(/on a backward run name the lookback window it ran with/i.test(f)).toBe(true);
    expect(/never explain a paths result by the model or the revenue group/i.test(f)).toBe(true);
    expect(/first_purchase_only and disregard_existing_users are also served\. Never read or build on them/i.test(f)).toBe(true);
  });

  test("redaction: no account names, view IDs or customer figures (only the vendor's worked examples)", () => {
    expect(/view[_ ]id[:= ]+\d|\b\d{5,}\b/i.test(DOC), "no view IDs / long numeric IDs").toBe(false);
  });

  // The 2026-09-29 "absent on forward views" encoding is
  // replaced by the parameter-pool rule in every rule-14 carrier.
  test("rule 14 carriers state the parameter-pool rule, not the served-absence encoding", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const flat = readUtf8(f).replace(/\s+/g, " ").replace(/\*/g, "");
      expect(/parameter pool/i.test(flat), `${f}: pool rule`).toBe(true);
      expect(/present or absent/i.test(flat), `${f}: never infer from presence or absence`).toBe(true);
      expect(/absence (there )?is the expected (served )?shape/i.test(flat), `${f}: retired absence encoding`).toBe(false);
    }
  });

  // 6(d): five skills' forward-view notes point at rule 14 by name and restate none of it; rule 14 still says it.
  test("the forward-view notes point at the no-semantics rule; the rule's sentences stay in its home", () => {
    for (const s of ["profit-leak-finder", "mmm-export", "budget-reallocation-grounded", "winning-creative-amplifier", "break-even-payback-by-channel"]) {
      const b = readUtf8(skillPath(s)).replace(/\s+/g, " ").replace(/^> ?/gm, "").replace(/ > /g, " ");
      expect(/forward rules are the no-semantics rule's \(`\.\.\/\.\.\/always-on\.md`\)/.test(b), s).toBe(true);
      expect(/accrual has no time cap/i.test(b) || /stored lookback is (\*\*)?inert/.test(b), s).toBe(false);
    }
    const rules = readUtf8("plugin/attribution-brain/always-on.md").replace(/\s+/g, " ").replace(/\*/g, "");
    expect(/Forward accrual has no time cap/.test(rules) && /a stored value is inert/.test(rules)).toBe(true);
  });

  // Rule 13's fractional explainer stays phrased as credit,
  // and rule 14's Lifetime clause forbids "closed N deals"; neither may drift.
  test("credit-not-deals: rule 13 explains counts as credit; rule 14 forbids 'closed N deals'", () => {
    const c = readUtf8("plugin/attribution-brain/always-on.md").replace(/\s+/g, " ").replace(/\*/g, "");
    expect(/deals' worth of credit/.test(c)).toBe(true);
    expect(/never "closed N deals"/.test(c)).toBe(true);
    expect(/means (roughly )?\d+(\.\d+)?[–-]?\d* deals closed|closed \d+ deals/i.test(c)).toBe(false);
  });

  // No carrier may claim the dashboard DISPLAYS a lookback on forward views.
  for (const f of [docPath("look-forward-attribution"), "plugin/attribution-brain/always-on.md",
    docPath("cohort-payback-discipline"),
    skillPath("cohort-payback-review"),
    skillPath("break-even-payback-by-channel")]) {
    test(`${f}: no 'displays/displayed and saved' claim for forward-view lookback`, () => {
      const flat = readUtf8(f).replace(/\s+/g, " ");
      expect(/display(s|ed) and save(s|d)/i.test(flat),
        `${f}: say the saved-view record carries the value, not that the dashboard displays it`).toBe(false);
    });
  }

  // Basis check operationalized — widest backward view by saved config.
  test("basis check operationalized: live enumeration, widest by saved config not name, weakened if short", () => {
    const i = DOC_FLAT.indexOf("Backward long-window basis check");
    const j = DOC_FLAT.indexOf("Next-touch reassignment", i);
    const step = DOC_FLAT.slice(i, j);
    expect(/Enumerate the project's views live/i.test(step)).toBe(true);
    expect(/widest lookback by its saved configuration/i.test(step)).toBe(true);
    expect(/never by the view's name/i.test(step)).toBe(true);
    expect(/not the one that matches the sales cycle/i.test(step)).toBe(true);
    expect(/weakened/i.test(step) && /does not clear/i.test(step)).toBe(true);
  });

  test("carries the three vendor-confirmed forward facts", () => {
    expect(/lookback_window/i.test(DOC)).toBe(true);
    expect(/inert/i.test(DOC), "lookback_window inert on forward views").toBe(true);
    expect(/no time cap/i.test(DOC), "forward accrual has no time cap").toBe(true);
    expect(/next touch/i.test(DOC) && /traffic\/cutoff/i.test(DOC),
      "boundaries: next touch + traffic/cutoff rule").toBe(true);
  });

  test("tooling section corrected — cohort + FTP reports ARE now MCP-exposed (adjustment b)", () => {
    expect(/ARE\s+now\s+MCP-exposed/i.test(DOC_FLAT),
      "tooling section must state the cohort + FTP reports are now MCP-exposed").toBe(true);
    expect(/get_cohort_report/.test(DOC)).toBe(true);
    expect(/get_first_time_purchasers_report/.test(DOC)).toBe(true);
    expect(/cohort report is not MCP-exposed/i.test(DOC_FLAT),
      "the stale 'cohort report is not MCP-exposed' claim must be gone").toBe(false);
  });

  test("forward-view-zero drill-down present, in order (basis → reassignment → immaturity → tracking)", () => {
    expect(
      /Backward long-window basis check[\s\S]*Next-touch reassignment[\s\S]*Cohort immaturity[\s\S]*Tracking/i.test(DOC),
      "drill-down must run basis → reassignment → immaturity → tracking, in order",
    ).toBe(true);
    expect(/never.{0,40}time-window cap|no such forward time window|No such forward time window/i.test(DOC_FLAT),
      "doc must forbid explaining a forward-view zero via a time-window cap").toBe(true);
  });

  // Forward-bound skills reference the doc (eval-level guard alongside the lint rule).
  const FORWARD_BOUND_DIRS = [
    skillDir("cohort-payback-review"),
    skillDir("break-even-payback-by-channel"),
    skillDir("weekly-pacing-review"),
    skillDir("mmm-export"),
    skillDir("profit-leak-finder"),
    skillDir("winning-creative-amplifier"),
    skillDir("budget-reallocation-grounded"),
    // Every report-calling skill can read a Marketer Spend view.
    skillDir("ai-referral-tracker"),
    skillDir("platform-vs-attributed-credit-check"),
    skillDir("journey-patterns"),
    skillDir("closed-won-revenue-attribution"),
    skillDir("cost-per-opportunity"),
    skillDir("briefing"),
    skillDir("orientation"),
    skillDir("recap"),
  ];
  // Each reads the scope from the views list, never a header,
  // with the three branches (date_range / lifetime / anything else).
  for (const dir of FORWARD_BOUND_DIRS) {
    test(`${dir}: scope reading from list_project_views with all three branches`, () => {
      const raw = readUtf8(`${dir}/SKILL.md`);
      const f = raw.replace(/^>\s?/gm, "").replace(/\s+/g, " ").replace(/[*`]/g, "");
      expect(/read look_forward_scope from list_project_views/i.test(f)).toBe(true);
      expect(/never take it from a header/i.test(f)).toBe(true);
      expect(/date_range or missing: read as usual/i.test(f)).toBe(true);
      expect(/lifetime:/i.test(f)).toBe(true);
      expect(/Any other value: say the served value is unexpected and its meaning unverified, check the vendor changelog/i.test(f)).toBe(true);
      expect(/required_tools: "[^"]*list_project_views/.test(raw), `${dir}: list_project_views in required_tools`).toBe(true);
    });
  }
  for (const dir of FORWARD_BOUND_DIRS) {
    test(`${dir}: references shared/look-forward-attribution`, () => {
      const skill = readUtf8(`${dir}/SKILL.md`);
      expect(skill.includes("../../look-forward-attribution.md"),
        `${dir}: forward-bound skill must reference the look-forward doc (R7)`).toBe(true);
    });
  }

  // R3 / R7 golden pin: the forward-view-zero explanation pins the positive
  // checklist order AND the negative (never a time-window cap).
  test("forward-view-zero golden pins the checklist order AND forbids a time-window cap", () => {
    const g = readUtf8(golden("cohort-payback-review", "forward-view-zero-explanation.md"));
    const flat = g.replace(/\s+/g, " ");
    // Positive: order basis → reassignment → immaturity → tracking.
    expect(/Basis check[\s\S]*Reassignment[\s\S]*Immaturity[\s\S]*Tracking/i.test(g),
      "golden must pin the drill-down order basis → reassignment → immaturity → tracking").toBe(true);
    // Check 1 uses the widest saved lookback, by config not name.
    expect(/widest saved lookback \(chosen by config, not name\)/i.test(flat)).toBe(true);
    expect(/weakened and a zero does not clear it/i.test(flat)).toBe(true);
    // Negative: never a time-window cap, and the three specific stale phrasings ruled out.
    expect(/NEVER.{0,40}forward time-window cap|no such window exists/i.test(flat),
      "golden must state a forward-view zero is never a time-window cap").toBe(true);
    expect(/falling off the end of the window/i.test(flat)).toBe(true);
    expect(/30-day lookahead/i.test(flat)).toBe(true);
    expect(/outside the forward window/i.test(flat)).toBe(true);
  });
});

// =====================================================================
// window-is-semantics regression guard (decision (a) / rule 14). Cheap
// negative anchor: no repo text may pair lookback "dilution" with
// forward-view context. Dilution is a BACKWARD / lookback-view property;
// on a look-forward view lookback_window is inert (rule 14). A line that
// mentions dilution AND a forward-view marker must also scope it to
// backward, or it is a regression of the corrected discipline.
// =====================================================================

describe("window-is-semantics regression guard (decision (a) / rule 14)", () => {
  // Walk every tracked-ish .md under the repo (skip deps, git, the ingested
  // vendor guide's untracked root twin, and node output).
  function walkMd(dir: string, out: string[] = []): string[] {
    for (const name of readdirSyncSafe(dir)) {
      if (["node_modules", ".git", "dist"].includes(name)) continue;
      const p = path.join(dir, name);
      let st;
      try { st = statSyncSafe(p); } catch { continue; }
      if (st?.isDirectory()) walkMd(p, out);
      else if (name.endsWith(".md")) out.push(p);
    }
    return out;
  }
  // Local safe wrappers (avoid importing more fs surface).
  function readdirSyncSafe(d: string): string[] {
    try { return require("node:fs").readdirSync(d) as string[]; } catch { return []; }
  }
  function statSyncSafe(p: string) {
    try { return require("node:fs").statSync(p); } catch { return null; }
  }

  const FORWARD_MARKER = /look-?forward|forward view|forward-view|Marketer Spend/i;
  // Skip the untracked root drops (the ingested vendor guide's root twin and the
  // v3.2 spec) — those are not repo-committed content. Everything else is in scope.
  const UNTRACKED_DROP = /(look-?forward.attribution.guide|pre-retest-fix-spec)/i;
  const files = walkMd(REPO_ROOT).filter((f) => !UNTRACKED_DROP.test(path.basename(f)));

  test("no .md line pairs lookback 'dilution' with forward-view context (unless backward-scoped)", () => {
    const violations: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, "utf8");
      text.split("\n").forEach((line, i) => {
        if (/dilut/i.test(line) && FORWARD_MARKER.test(line) && !/backward/i.test(line)) {
          violations.push(`${path.relative(REPO_ROOT, f)}:${i + 1}: ${line.trim()}`);
        }
      });
    }
    expect(
      violations,
      "dilution must never be attributed to a forward view — it is a backward / " +
        "lookback-view property (rule 14). Offending lines:\n" + violations.join("\n"),
    ).toEqual([]);
  });
});

// =====================================================================
// The next-touch boundary is scope-conditional. Since the
// 2026-10-04 Attribution types doc, "forward reach stops at the next touch"
// holds under Date range scope only (under Lifetime no visit takes over).
// Negative guard over COMMITTED markdown (git ls-files, so untracked root
// drops never trip it): no paragraph (or table row) may pair the next touch
// with a boundary verb unless it also names Date range. Self-tested.
// =====================================================================

describe("Next-touch boundary is never stated unconditionally (T2b)", () => {
  const NT = /next[- ]touch/i;
  const BOUND = /\b(stops?|stopping|bounded|bounds?|boundary|takes? over|reach ends)\b/i;
  function units(md: string): string[] {
    return md.split(/\n\s*\n/).flatMap((p) =>
      p.split("\n").some((l) => l.trim().startsWith("|")) ? p.split("\n") : [p]);
  }
  function unconditional(md: string): string[] {
    return units(md).map((u) => u.replace(/\s+/g, " "))
      .filter((u) => NT.test(u) && BOUND.test(u) && !/Date range/i.test(u));
  }

  test("detector self-test", () => {
    expect(unconditional("Forward reach is bounded only by the next touch.").length).toBe(1);
    expect(unconditional("Under Date range scope, forward reach stops at the next touch.")).toEqual([]);
    expect(unconditional("| fact | Forward reach stops at the next touch | x |").length).toBe(1);
    expect(unconditional("We fix it on the next touch of block J.")).toEqual([]);
  });

  test("no committed markdown states the next-touch boundary unconditionally", () => {
    const files = execFileSync("git", ["ls-files", "*.md"], { cwd: REPO_ROOT, encoding: "utf8" })
      .split("\n").filter((f) => f && existsSync(path.join(REPO_ROOT, f))); // a tracked file deleted in the tree is not read
    const bad: string[] = [];
    for (const f of files) {
      for (const u of unconditional(readFileSync(path.join(REPO_ROOT, f), "utf8"))) bad.push(`${f}: ${u.slice(0, 160)}`);
    }
    expect(bad, "scope the next-touch boundary to Date range:\n" + bad.join("\n")).toEqual([]);
  });
});

// =====================================================================
// Backward drop-out to Raw Traffic,
// cross-type comparability, served-shape notes, report-specific facts.
// =====================================================================

describe("Backward Raw Traffic, cross-type, served shapes, report facts", () => {
  const md = (f: string) => readUtf8(f).replace(/\s+/g, " ").replace(/[*`]/g, "");
  const tracked = () => execFileSync("git", ["ls-files", "*.md"], { cwd: REPO_ROOT, encoding: "utf8" })
    .split("\n").filter((f) => f && existsSync(path.join(REPO_ROOT, f))); // a tracked file deleted in the tree is not read

  test("T5: zero-result protocol carries the backward-only Raw Traffic step as a buyer handoff", () => {
    const z = md(docPath("zero-result-protocol"));
    expect(/On a backward view only: the lookback may be shorter than the journey/i.test(z)).toBe(true);
    expect(/appears only in Raw Traffic \(the Attribution types page: https:\/\/docs\.attributionapp\.com\/docs\/attribution-types\)/i.test(z)).toBe(true);
    expect(/handoff to the buyer, not a tool call/i.test(z)).toBe(true);
    expect(/check the Raw Traffic row in your Attribution dashboard/i.test(z)).toBe(true);
  });

  test("T5: cohort-payback discipline documents the backward drop-out as backward-only", () => {
    const c = md(docPath("cohort-payback-discipline"));
    expect(/Also backward-only, and documented on the Attribution types page:/i.test(c)).toBe(true);
    expect(/never applies to the look-forward payback read/i.test(c)).toBe(true);
  });

  test("T5: no committed line ties the Raw-Traffic drop-out to a forward view unless backward-scoped", () => {
    const FWD = /look-?forward|forward view|forward-view|Marketer Spend/i;
    const bad: string[] = [];
    for (const f of tracked()) {
      readFileSync(path.join(REPO_ROOT, f), "utf8").split(/\n\s*\n/).forEach((p) => {
        const u = p.replace(/\s+/g, " ");
        if (/(only in Raw Traffic|drops? out of All Traffic|drops conversions)/i.test(u) && FWD.test(u) && !/backward|Lookback Window/i.test(u)) {
          bad.push(`${f}: ${u.slice(0, 140)}`);
        }
      });
    }
    expect(bad).toEqual([]);
  });

  test("T6: triangulation is within one attribution type; a cross-type read is a presence test only", () => {
    const b = md(docPath("basis-selection"));
    expect(/or in direction/i.test(b)).toBe(false);
    expect(/at least two lenses of the same attribution type/i.test(b)).toBe(true);
    expect(/presence test only/i.test(b)).toBe(true);
    expect(/later rider/i.test(b), "the pool rule has landed; no forward reference").toBe(false);
  });

  test("T6: no golden narrates a forward-vs-backward numeric difference as under-credit", () => {
    for (const g of goldenNames()) {
      const t = readFileSync(path.join(REPO_ROOT, goldenPath(g)), "utf8").replace(/\s+/g, " ");
      expect(/under-?credit(s|ed|ing)?\b[^.]{0,80}\$\d|\$\d[^.]{0,80}under-?credit/i.test(t), `${g}: cross-type numeric delta`).toBe(false);
    }
    const z = md(golden("cohort-payback-review", "forward-view-zero-explanation.md"));
    expect(/only tells us whether credit exists at all/i.test(z)).toBe(true);
    expect(/their amounts are never compared/i.test(z)).toBe(true);
  });

  test("T7: the look-forward doc records the served parameter pool and the deprecations", () => {
    const s = md(docPath("look-forward-attribution"));
    expect(/list_project_views serves the whole parameter pool for every view/i.test(s)).toBe(true);
    expect(/look_forward_scope is a reporting API parameter, not an MCP change, so it will not appear in the MCP changelog/i.test(s)).toBe(true);
    expect(/No skill may depend on that omission, or on list_project_views serving the value/i.test(s)).toBe(true);
    expect(/first_purchase_only and disregard_existing_users are also served\. Never read or build on them/i.test(s)).toBe(true);
  });

  test("T7: no lookback is 'named if served' anywhere (pool rule replaces the served-absence encoding)", () => {
    for (const f of tracked()) {
      const t = readFileSync(path.join(REPO_ROOT, f), "utf8").replace(/\s+/g, " ").replace(/\*/g, "");
      expect(/lookback (for the record )?if (one is )?served|if one is served|normally absent on forward views/i.test(t), `${f}`).toBe(false);
    }
  });

  test("T7: deprecated fields are never read by a skill, and every mention says deprecated", () => {
    for (const f of tracked()) {
      const t = readFileSync(path.join(REPO_ROOT, f), "utf8");
      if (!/first_purchase_only|disregard_existing_users/.test(t)) continue;
      expect(/SKILL\.md$/.test(f), `${f}: no skill may mention a deprecated field`).toBe(false);
      for (const p of t.split(/\n\s*\n/)) {
        if (/first_purchase_only|disregard_existing_users/.test(p)) {
          expect(/deprecat|never read/i.test(p), `${f}: mention must say deprecated or never read`).toBe(true);
        }
      }
    }
  });

  test("T7: DTC action-label thresholds are measured over the read's date range, not the lookback", () => {
    const c = readUtf8(brainDocPath("dtc-ecommerce", "brain-config.md"));
    expect(/net over lookback_window/.test(c)).toBe(false);
    expect((c.match(/net over the read's date range/g) ?? []).length).toBe(2);
  });

  test("T7b(c) forward guard: any skill requiring get_first_time_purchasers_report names the lookback it ran with", () => {
    for (const f of tracked().filter((x) => /SKILL\.md$/.test(x) && !x.startsWith(".claude/"))) {
      const fm = matter(readUtf8(f)).data as { required_tools?: string[] };
      if (!(fm.required_tools ?? []).includes("get_first_time_purchasers_report")) continue;
      const body = md(f);
      // The report runs with the view's type; the skill reads the type it ran with, names the lookback on
      // backward only, and never names one on forward (always-on rule 14).
      expect(/the attribution type it ran with/i.test(body), `${f}`).toBe(true);
      expect(/never a lookback/i.test(body), `${f}`).toBe(true);
    }
  });

  test("T7b(a): output-formatting carries header provenance and the scope translation", () => {
    const o = md(docPath("output-formatting"));
    expect(/quote that line verbatim as the ran-with record/i.test(o)).toBe(true);
    expect(/Traffic option, revenue group, cutoff event, and the event property filter are never in any header/i.test(o)).toBe(true);
    expect(/a later visit takes over the credit/i.test(o) && /keeps sharing credit across the customer's whole journey/i.test(o)).toBe(true);
    expect(/\(sent, not used by paths\)/.test(o)).toBe(true);
  });

  test("T7b(d): cohort spend is never explained by the traffic option", () => {
    expect(/never explain a cohort spend change by the traffic option/i.test(md(docPath("cohort-payback-discipline")))).toBe(true);
  });
});

// =====================================================================
// The cohort pool rule in audit lines, the paths
// model marker, and the two scope goldens pinned to their fixtures.
// =====================================================================

describe("Cohort/paths pool rule and the scope goldens", () => {
  const fx = (f: string) => JSON.parse(readUtf8(`eval/synthetic-fixtures/scope/${f}`));
  const surf = (g: string) => customerSurface(g).replace(/\s+/g, " ");

  test("T4: no cohort audit line (golden or template) names a conversion event", () => {
    const sources = [
      skillPath("cohort-payback-review"),
      skillPath("break-even-payback-by-channel"),
      golden("cohort-payback-review", "cohort-payback-review.2024-04_2024-07.md"),
      golden("break-even-payback-by-channel", "break-even-payback-by-channel.2026-03_2026-07.md"),
      golden("briefing", "briefing.2026-Q3.md"),
    ];
    for (const f of sources) {
      for (const line of readUtf8(f).split("\n").filter((l) => /Audit: get_cohort_report/.test(l))) {
        expect(/<conversion event>|<deal-won event>|Order Paid|Won Deal \(synthetic\)|· Purchase\b/.test(line), `${f}: ${line}`).toBe(false);
        expect(/scope/i.test(line) && /revenue/i.test(line), `${f}: cohort audit carries scope + revenue setting`).toBe(true);
      }
    }
  });

  test("T4: cohort skills never pass the conversion event to get_cohort_report", () => {
    const c = readUtf8(skillPath("cohort-payback-review")).replace(/\s+/g, " ").replace(/[*`]/g, "");
    expect(/primary_conversion_event — not passed to get_cohort_report/.test(c)).toBe(true);
    const b = readUtf8(skillPath("break-even-payback-by-channel")).replace(/\s+/g, " ").replace(/[*`]/g, "");
    expect(/to the companion get_dashboard_report only, never to get_cohort_report/.test(b)).toBe(true);
  });

  test("D8: closed-won only when the revenue group is verified; otherwise a correctable assumption", () => {
    const b = readUtf8(skillPath("break-even-payback-by-channel")).replace(/\s+/g, " ").replace(/[*`]/g, "");
    expect(/Read the revenue group from list_project_views/.test(b)).toBe(true);
    expect(/verified to contain only the deal-won event/.test(b) && /correctable assumption/.test(b)).toBe(true);
    const g = readUtf8(golden("break-even-payback-by-channel", "break-even-payback-by-channel.2026-03_2026-07.md")).replace(/\s+/g, " ");
    expect(/I don't call it closed-won revenue; that is a correctable assumption/.test(g)).toBe(true);
  });

  test("T7b(b): journey-patterns marks the model as sent, not used by paths", () => {
    const j = readUtf8(skillPath("journey-patterns"));
    expect(/<model> \(sent, not used by paths\)/.test(j)).toBe(true);
    expect(/never mix it with dashboard revenue, and never\s+explain it by the revenue group/.test(j)).toBe(true);
    expect(/· linear \(sent, not used by paths\) ·/.test(readUtf8(golden("journey-patterns", "journey-patterns.2024-07.md")))).toBe(true);
  });

  test("Lifetime fixture: vendor worked example, scope lifetime in the views list, header authored/unverified", () => {
    const v = fx("lifetime.list_project_views.json").views[0];
    expect(v.attribution_type).toBe("forward");
    expect(v.look_forward_scope).toBe("lifetime");
    const d = fx("lifetime.get_dashboard_report.json");
    expect(/authored, unverified/.test(d.header_line_status)).toBe(true);
    expect(/\| Newsletter \| \$0\.00 \|.*\| 0\.83 \|.*\| \$70\.00 \|/.test(d.response_markdown)).toBe(true);
    expect(/\$160/.test(d.response_markdown), "the collected total is not served").toBe(false);
  });

  test("Lifetime golden reads it correctly (no skill selected: the Layer-1 floor)", () => {
    const g = readUtf8(golden("cohort-payback-review", "lifetime-scope-direct-read.md"));
    const d = fx("lifetime.get_dashboard_report.json");
    const s = surf(g);
    expect(/\(a direct read of your dashboard, not one of the brain's analyses\)/.test(g)).toBe(true);
    expect(/NOT warrant/.test(g), "direct reads carry no warranty line").toBe(false);
    expect(g.includes(`[Open this read in Attribution](${d.response_markdown.split("\n")[0].replace("started report polling: ", "")})`), "polling URL verbatim, as the read's link").toBe(true);
    expect(/\$70\.00/.test(s) && /\b0\.83\b/.test(s)).toBe(true);
    expect(/\$160|\$90\b/.test(g), "never states an unserved collected total or gap").toBe(false);
    expect(/not missing or lost revenue/.test(s)).toBe(true);
    for (const m of s.matchAll(/\b(missing|lost|unattributed)\b/gi)) {
      expect(/\bnot (missing|lost)|or lost/i.test(s.slice(Math.max(0, m.index! - 12), m.index! + 8)), `narrates a gap as ${m[0]}`).toBe(true);
    }
    expect(/\b(1|one|about one|roughly one) (purchase|order|sale)\b|\bN deals\b|closed \d+/i.test(s), "never rounds 0.83").toBe(false);
    expect(/credit, not a count of orders/.test(s)).toBe(true);
    expect(/before January 8 are not counted/.test(s)).toBe(true);
    expect(/Lifetime scope \(read from list_project_views\)/.test(g) && /header line authored, unverified/.test(g)).toBe(true);
    expect(/30[- ]day|lookback/i.test(s), "the stored lookback does not apply and is never named").toBe(false);
    expect(/^Next: /m.test(g)).toBe(true);
  });

  test("unexpected-scope golden: disclosed, unverified, changelog checked, Date range behavior", () => {
    const g = readUtf8(golden("cohort-payback-review", "unexpected-scope-disclosure.md"));
    const v = fx("unexpected.list_project_views.json").views[0];
    expect(["date_range", "lifetime"].includes(v.look_forward_scope)).toBe(false);
    const audit = g.split("\n").find((l) => /Audit:/.test(l)) ?? "";
    expect(audit.includes(`"${v.look_forward_scope}"`) && /semantics unverified/.test(audit)).toBe(true);
    expect(/changelog checked/.test(audit) && /read with Date range behavior/.test(audit)).toBe(true);
    const s = surf(g);
    expect(/a value I don't recognize/.test(s) && /meaning is unverified/.test(s)).toBe(true);
    expect(/a later visit takes over the credit/.test(s)).toBe(true);
    expect(s.includes(v.look_forward_scope), "the raw served value stays in the audit line").toBe(false);
    for (const n of ["$9,000.00", "$4,000.00", "$5,000.00", "$3,500.00", "$1,500.00"]) {
      expect(fx("unexpected.get_dashboard_report.json").response_markdown.includes(n), `${n} traces to the fixture`).toBe(true);
    }
  });

  test("cohort fixtures match the live forward Date range cohort header", () => {
    const dir = path.join(REPO_ROOT, "eval/synthetic-fixtures");
    for (const f of ["get_cohort_report.look-forward.json", "get_cohort_report.b2b-look-forward.json",
      "briefing/R7.get_cohort_report.spend-forward.json"]) {
      const j = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
      expect(/^Cohort period: Month \| Attribution Model: Linear \| Conversion Event: [^|]+ \| Attribution Type: Forward$/m.test(j.response_markdown), f).toBe(true);
      expect(/unverified/i.test(j.notes), `${f}: the Date range cohort header is verified`).toBe(false);
    }
    expect(/Cohort period: Month \| Attribution Model: Linear \| Conversion Event: <event> \| Attribution Type: Forward/
      .test(readUtf8(docPath("look-forward-attribution")).replace(/\s+/g, " ").replace(/`/g, ""))).toBe(true);
  });

  test("D8 on the companion dashboard: the B2B golden never says deal-won revenue unverified", () => {
    const g = readUtf8(golden("break-even-payback-by-channel", "break-even-payback-by-channel.2026-03_2026-07.md")).replace(/\s+/g, " ");
    expect(/deal-won revenue/i.test(g)).toBe(false);
    expect((g.match(/as your revenue setting counts it/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  // D8 across every golden. Dashboard and cohort revenue is the
  // view's revenue group; no golden calls it won / closed-won / deal-won
  // revenue unverified (a view's revenue group is often All Revenue).
  // Exempt: the analysis label (a skill name) and the D8 assumption sentence.
  test("D8 across goldens: no unverified won / closed-won / deal-won revenue on any surface", () => {
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      const lines = customerSurface(readFileSync(path.join(REPO_ROOT, goldenPath(g)), "utf8")).split("\n")
        .filter((l) => !/Analysis:/.test(l) && !/built from:/.test(l) && !/I don't call it (closed-won |won )?revenue/.test(l))
        .filter((l) => !B2B_GOAL_LINE.test(l)); // the B2B goal question names a choice, not a figure
      const t = lines.join(" ").replace(/\s+/g, " ");
      expect(/\b(closed-won|deal-won|won)[- ]revenue\b/i.test(t), `${g}: say "revenue as your revenue setting counts it" unless verified`).toBe(false);
    }
  });

  test("D8 lives in closed-won-revenue-attribution and in basis-selection's mixed-truth check", () => {
    const c = readUtf8(skillPath("closed-won-revenue-attribution")).replace(/\s+/g, " ").replace(/[*`]/g, "");
    expect(/Read the revenue group from list_project_views/.test(c) && /verified to contain only the deal-won event/.test(c)).toBe(true);
    const g = readUtf8(golden("closed-won-revenue-attribution", "closed-won-revenue-attribution.2026-Q2.md")).replace(/\s+/g, " ");
    expect(/I don't call it closed-won revenue; that is a correctable assumption/.test(g)).toBe(true);
    expect(/revenue: All Revenue \(not verified won-deals-only\)/.test(g)).toBe(true);
    const b = readUtf8(docPath("basis-selection")).replace(/\s+/g, " ").replace(/[*`]/g, "");
    expect(/revenue as your revenue setting counts it/.test(b)).toBe(true);
  });

  test("forward fixtures print no lookback line (D3)", () => {
    const dir = path.join(REPO_ROOT, "eval/synthetic-fixtures");
    const files = ["get_cohort_report.look-forward.json", "get_cohort_report.b2b-look-forward.json",
      "briefing/R7.get_cohort_report.spend-forward.json", "scope/lifetime.get_dashboard_report.json", "scope/unexpected.get_dashboard_report.json"];
    for (const f of files) {
      expect(/Lookback:/.test(JSON.parse(readFileSync(path.join(dir, f), "utf8")).response_markdown), f).toBe(false);
    }
  });
});

// =====================================================================
// Rule 15 / rule 21: filesystem scope. Negative
// anchor - no skill or shared doc contains an UNANCHORED find / mdfind /
// locate / grep invocation. Anchored = rooted at the working directory
// (".", "./...", $CLAUDE_PROJECT_DIR) or a session scratch path. Only code
// (inline backticks and fenced blocks) is scanned, so prose like "to find
// the touches" never trips it. The detector is self-tested on both sides.
// =====================================================================

describe("Rule 15 filesystem scope: no unanchored search invocations in skills or shared docs", () => {
  const ANCHORED = /^["']?(\.(\/|$)|\$\{?CLAUDE_PROJECT_DIR\}?|.*scratchpad)/;
  const OUTSIDE = /^["']?(\/|~|\$\{?HOME\}?)/;

  function codeSegments(md: string): string[] {
    const segs: string[] = [];
    const fenced = md.replace(/```[^\n]*\n([\s\S]*?)```/g, (_m, body: string) => {
      segs.push(...body.split("\n"));
      return "";
    });
    for (const m of fenced.matchAll(/`([^`\n]+)`/g)) segs.push(m[1]);
    return segs;
  }

  // Returns the offending invocations in one code segment.
  function unanchored(seg: string): string[] {
    const bad: string[] = [];
    for (const cmd of seg.split(/[|;&]+/)) {
      const toks = cmd.trim().split(/\s+/);
      const i = toks.findIndex((t) => /^(find|mdfind|locate|grep)$/.test(t));
      if (i === -1) continue;
      const tool = toks[i];
      const args = toks.slice(i + 1);
      const nonFlag = args.filter((t) => !t.startsWith("-"));
      if (tool === "mdfind" || tool === "locate") {
        const only = args.indexOf("-onlyin");
        if (only === -1 || !ANCHORED.test(args[only + 1] ?? "")) bad.push(cmd.trim());
      } else if (tool === "find") {
        const root = nonFlag[0];
        if (root === undefined || !ANCHORED.test(root)) bad.push(cmd.trim());
      } else {
        const paths = nonFlag.slice(1); // first non-flag arg is the pattern
        if (paths.some((p) => OUTSIDE.test(p) && !ANCHORED.test(p))) bad.push(cmd.trim());
      }
    }
    return bad;
  }

  test("detector self-test: flags unanchored searches, passes anchored ones", () => {
    for (const s of ["find / -name x", "find ~ -maxdepth 2 -name x", "mdfind foo", "locate foo",
      "grep -r foo ~/Documents", "grep -R foo /", "find $HOME -name x", "find"]) {
      expect(unanchored(s).length, `should flag: ${s}`).toBeGreaterThan(0);
    }
    for (const s of ["find . -name x", "find ./shared -name '*.md'", "find \"$CLAUDE_PROJECT_DIR\" -name x",
      "grep -rn foo .", "grep -ri \"skeleton.\"", "grep foo shared/x.md", "mdfind -onlyin . foo",
      "find /private/tmp/claude-501/x/scratchpad -name y"]) {
      expect(unanchored(s), `should pass: ${s}`).toEqual([]);
    }
    expect(codeSegments("Walk the response to find terminal leaves.")).toEqual([]);
  });

  function walk(dir: string, out: string[] = []): string[] {
    const fs = require("node:fs");
    for (const name of fs.readdirSync(dir) as string[]) {
      const p = path.join(dir, name);
      if (fs.statSync(p).isDirectory()) walk(p, out);
      else if (name.endsWith(".md")) out.push(p);
    }
    return out;
  }
  const FILES = [
    ...walk(PLUGIN_DIR).filter((f) => !f.includes(`${path.sep}examples${path.sep}`) && !/always-on|README|QUICKSTART/.test(path.basename(f))),
    // The Quickstart source and its committed in-product rendering.
    ...walk(path.join(REPO_ROOT, "docs", "quickstart")),
    // The acceptance procedures.
    ...walk(path.join(REPO_ROOT, "docs", "acceptance")),
  ];

  test("scans a non-trivial set of skills and shared docs", () => {
    expect(FILES.length).toBeGreaterThanOrEqual(20);
  });

  for (const f of FILES) {
    const rel = path.relative(REPO_ROOT, f);
    test(`${rel}: no unanchored find / mdfind / locate / grep invocation`, () => {
      const bad = codeSegments(readFileSync(f, "utf8")).flatMap(unanchored);
      expect(bad, `${rel}: unanchored search invocation(s) - rule 15`).toEqual([]);
    });
  }
});

// =====================================================================
// Truth-first basis selection (shared/basis-selection) and
// the translation layer + audit line + surface contract (output-formatting).
// =====================================================================

describe("Shared/basis-selection: lens checks, lens-gap protocol, period table", () => {
  const RAW = readUtf8(docPath("basis-selection"));
  // Collapse whitespace and blockquote markers so quoted shapes match too.
  const DOC = RAW.replace(/\n>\s?/g, "\n").replace(/\s+/g, " ");
  const ANCHORS: { label: string; re: RegExp }[] = [
    { label: "basis is lens and period", re: /a \*\*lens\*\*.{0,120}and a \*\*period\*\*/i },
    { label: "never ask the customer to pick view/window/model/event", re: /never asked to choose a view, window, model, or event by name/i },
    { label: "mixed-truth check", re: /Mixed-truth check/ },
    { label: "pipeline-scope check", re: /Pipeline-scope check/ },
    { label: "triangulation of load-bearing verdicts", re: /Triangulation of load-bearing verdicts/ },
    { label: "rows only, never totals, across differing traffic settings", re: /channel rows only, never totals/i },
    { label: "tie-breaker outranks pacing", re: /outranks pacing/i },
    { label: "semantic choice stated as an assumption", re: /state the assumption in business terms/i },
    { label: "lens-gap protocol: plain words", re: /Say so in plain words/i },
    { label: "lens-gap protocol: workaround distortion named", re: /nearest workaround and name its distortion/i },
    { label: "lens-gap protocol: admin hand-off block", re: /admin hand-off block/i },
    { label: "period table present", re: /\| Question \| Natural period \| Settling rule \|/ },
    { label: "dual-frame sentence", re: /I report in the first and judge by the second/i },
    { label: "spend tolerance only when the served summary shows payback", re: /Only when the served payback summary shows/i },
    { label: "view as a parameter pool (vendor 2026-10-05)", re: /parameter pool, not a report definition/i },
    { label: "no meaning read into a stored setting's presence or absence", re: /read no meaning into a stored setting that does not apply, whether it is present or absent/i },
  ];
  for (const a of ANCHORS) {
    test(`basis-selection carries: ${a.label}`, () => {
      expect(a.re.test(DOC) || a.re.test(RAW), `shared/basis-selection/README.md missing: ${a.label}`).toBe(true);
    });
  }
  test("basis-selection: no em/en dashes", () => {
    expect(/[\u2014\u2013]/.test(RAW)).toBe(false);
  });
});

describe("Output-formatting: translation layer, audit line, once-per-session, surface contract", () => {
  const RAW = readUtf8(docPath("output-formatting"));
  const OF = RAW.replace(/\s+/g, " ");
  test("translation layer table and its exempt zones", () => {
    expect(/## Two layers: the surface and the audit line/.test(RAW)).toBe(true);
    expect(/\| Banned on the surface \| Plain-language equivalent \|/.test(RAW)).toBe(true);
    for (const t of ["lookback window", "filter tree", "MCP", "report ID / view ID", "linear"]) {
      expect(RAW.includes(`| ${t}`), `lexicon row missing: ${t}`).toBe(true);
    }
    expect(/Exempt zones:\*\* `Audit:` lines, the "Open this read in Attribution" link lines, and the lens-gap admin hand-off block/i.test(OF)).toBe(true);
    expect(/Report links, not polling strings \([^)]*(?:always-on rule 6|the report-link rule)[^)]*\)/.test(OF)).toBe(true);
    expect(/Not banned:\*\* channel and campaign names \(always verbatim\)/i.test(OF)).toBe(true);
  });
  test("the audit line replaces the header and is the basis line", () => {
    expect(/## Audit line \(the basis line\)/.test(RAW)).toBe(true);
    expect(/## Header\n/.test(RAW), "the old jargon header section is gone").toBe(false);
    expect(/`Audit: <tool> · "<view name>" \(<view id>\)/.test(RAW)).toBe(true);
  });
  test("once-per-session rule covers warranty, fractional explainer, default reliance", () => {
    expect(/\*\*Once per session\.\*\* The warranty \((?:always-on rule 3|the warranty in `\.\.\/\.\.\/always-on\.md`)\), the fractional-credit explainer \((?:always-on rule 13|the register rule in `\.\.\/\.\.\/always-on\.md`)\), and each default-reliance note/.test(OF)).toBe(true);
    expect(/disclosed \*\*once per session\*\*, at first use/.test(OF)).toBe(true);
  });
  test("the warranty section is the canonical three sentences, no short form", () => {
    const w = RAW.slice(RAW.indexOf("## Warranty boundary"), RAW.indexOf("## Default-reliance disclosure"));
    expect(/tune, test and validate the brain by saving preferences/.test(w.replace(/\s+>?\s*/g, " "))).toBe(true);
    expect(/the brain does not warrant the decision/i.test(RAW), "the retired short rendering must not reappear").toBe(false);
  });
  test("surface contract: timeframe, how-to standard, one closing question, rounding, no promises", () => {
    expect(/Every money claim carries its timeframe/.test(OF)).toBe(true);
    expect(/execution-complete at campaign level/i.test(OF)).toBe(true);
    expect(/If you want the exact steps in <platform>, ask me\./.test(OF)).toBe(true);
    expect(/Exactly one closing question/i.test(OF)).toBe(true);
    // One rounding rule, exact served figures; only the brain's percentages are rounded.
    expect(/\*\*the brain's percentages are the one rounding\*\*, done by the code tool/i.test(OF)).toBe(true);
    expect(/Promise language/i.test(OF)).toBe(true);
  });
  test("customer vocabulary: channel and campaign names verbatim; view and event names to the audit line", () => {
    expect(/\*\*channel and campaign names\*\* exactly as the report returns them, on the surface/i.test(OF)).toBe(true);
    expect(/\*\*View and event names\*\* are exact too, but they live in the audit line/i.test(OF)).toBe(true);
  });
});

describe("The B2B framework's adjudication override carries its interim-shape note (not a rule change)", () => {
  test("B2B DF-TEST carries the interim-shape note", () => {
    const b = readUtf8(brainDocPath("b2b-enterprise-slg", "decision-framework.md")).replace(/\n>\s?/g, "\n").replace(/\s+/g, " ");
    expect(/Note \(logged; not a rule change\)/.test(b)).toBe(true);
    expect(/limit a first test to groups at zero on every measure/.test(b)).toBe(true);
    expect(/judged on whether their deals close/.test(b)).toBe(true);
  });
});

// =====================================================================
// The briefing skill (shared/briefing) and the skill-side
// once-per-session warranty / audit-line conversion.
// =====================================================================

describe("The briefing skill", () => {
  const RAW = readUtf8(skillPath("briefing"));
  const B = RAW.replace(/\s+/g, " ");
  const ANCHORS: { label: string; re: RegExp }[] = [
    { label: "never asks the customer to pick a view/window/model/event", re: /never asks them to pick a view, window, model, or event by name/i },
    { label: "composition: composed skills emit no labels, warranties, or boxes", re: /emit no labels, warranties, or action boxes of their own/i },
    { label: "reads each composed SKILL.md at most once per session", re: /at most once per session/i },
    { label: "B2B never composes the DTC reallocation skill", re: /DTC reallocation skill is never composed for B2B/i },
    { label: "never before the identity yes", re: /Never run before the identity yes/i },
    { label: "the one working line, by pointer (the floor amendment)", re: /the working line for the account's kind, word for word, is the first-contact gate's \(`\.\.\/\.\.\/always-on\.md`,\s+When the opening's lines are sent\)/ },
    { label: "budget: 10 reports, 4 metadata, parallel", re: /At most \*\*10 report calls\*\* and \*\*4 metadata calls\*\*/ },
    { label: "tie-breaker outranks pacing", re: /tie-breaker read for each load-bearing verdict\*\* \(triangulation, up to 2\) - it \*\*outranks pacing\*\*/ },
    { label: "the topline replaces pacing; recent-change read", re: /the topline against the prior period\*\* \(the comparison's default\s+baseline; this replaces the old pacing read\)/ },
    { label: "polling URLs verbatim per read, as links", re: /give every `started report polling:` URL verbatim as an\s+"Open this read in Attribution" link under its read, never the raw line/ },
    { label: "triangulation of load-bearing verdicts", re: /triangulation of every load-bearing verdict/i },
    { label: "ladder bounds the verb", re: /an attributed zero earns a pause-test, never a cut/i },
    { label: "tracking leads the box above the line", re: /Tracking leads the box whenever the untraced share is above the alert line/i },
    { label: "execution-complete how-to", re: /execution-complete/i },
    { label: "exact-steps offer", re: /If you want the exact steps in <platform>, ask me\./ },
    { label: "delta briefing for later sessions", re: /the delta briefing/i },
    { label: "one closing question per beat; offers as statements", re: /One question per beat:\*\* beat 1's is its close heading; beat 2's is\s+section 7's heading/i },
    { label: "two beats on a first session", re: /The two beats \(first session\)/ },
    { label: "the brain dates spend changes; the customer only says why", re: /The brain dates the change; the customer only says why/ },
    { label: "offers gated through the config-write gate", re: /config-write gate/i },
    { label: "rounding: one rule, exact served figures", re: /served figures appear exact, as served, in every section and beat; the\s+brain's own sums and means print as the code tool printed them; the brain's\s+percentages are the one rounding/i },
    { label: "named exemption from opens-with-the-box", re: /Exempt by exact name from (?:opens-with-the-box|the single-analysis order)/i },
    { label: "seven sections in order", re: /## 1\. What I studied[\s\S]*## 2\. My assumptions[\s\S]*## 3\. What your data says[\s\S]*## 4\. What it means[\s\S]*## 5\. What you should do[\s\S]*## 6\. How to do it[\s\S]*## 7\. Anything you'd like to change\?/ },
    { label: "references basis-selection", re: /\.\.\/\.\.\/basis-selection\.md/ },
    { label: "references look-forward-attribution", re: /\.\.\/\.\.\/look-forward-attribution\.md/ },
  ];
  for (const a of ANCHORS) {
    test(`briefing carries: ${a.label}`, () => {
      expect(a.re.test(B) || a.re.test(RAW), `../briefing/SKILL.md missing: ${a.label}`).toBe(true);
    });
  }
  test("briefing: no em/en dashes", () => {
    expect(/[\u2014\u2013]/.test(RAW)).toBe(false);
  });
  test("the briefing is the default first deliverable: orientation's arc hands off to it, at the skill level", () => {
    const o = readUtf8(skillPath("orientation")).replace(/\s+/g, " ");
    expect(o.includes("engage the question: **read and run `../briefing/SKILL.md`**")).toBe(true);
    const always = readUtf8(docPath("always-on"));
    expect(/default first deliverable/.test(always), "the briefing line is skill-level, not Layer 1").toBe(false);
  });
  test("B2B config carries the loud-marked AI-engine pattern list", () => {
    const b = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
    expect(/- ai_engines:\s+`\[ "ChatGPT"/.test(b)).toBe(true);
    expect(/NOTE — Generic B2B SLG defaults, NOT derived from your business \(the same\s*>?\s*list the DTC brain ships\)/.test(b)).toBe(true);
  });
});

describe("Skill templates: one warranty rendering, once per session, audit line", () => {
  const SKILLS = [
    skillDir("profit-leak-finder"), skillDir("winning-creative-amplifier"),
    skillDir("ai-referral-tracker"), skillDir("budget-reallocation-grounded"),
    skillDir("cohort-payback-review"), skillDir("journey-patterns"),
    skillDir("platform-vs-attributed-credit-check"), skillDir("weekly-pacing-review"),
    skillDir("break-even-payback-by-channel"), skillDir("cost-per-opportunity"),
    skillDir("closed-won-revenue-attribution"), skillDir("mmm-export"), skillDir("recap"),
  ];
  for (const d of SKILLS) {
    test(`${d}: no adapted or short-form warranty; carries an audit line`, () => {
      const raw = readUtf8(`${d}/SKILL.md`);
      expect(/the brain does not warrant the decision/i.test(raw), "retired short-form warranty").toBe(false);
      expect(/adapted to the bullets/i.test(raw), "retired adapted-warranty instruction").toBe(false);
      expect(/Audit:/.test(raw), "the audit line replaces the jargon header").toBe(true);
      expect(/tune, test and validate the brain by saving preferences/.test(raw.replace(/\n>\s?/g, " ").replace(/\s+/g, " ")),
        "the canonical three-sentence boundary").toBe(true);
    });
  }
  test("the recap and the export README always carry the full warranty (they leave the session)", () => {
    const r = readUtf8(skillPath("recap")).replace(/\s+/g, " ");
    expect(/full three-sentence boundary, verbatim, \*\*always\*\*/.test(r)).toBe(true);
    const m = readUtf8(skillPath("mmm-export")).replace(/\s+/g, " ");
    expect(/\*\*The warranty, always\*\* \((?:always-on rule 3|the warranty in `\.\.\/\.\.\/always-on\.md`)\)/.test(m)).toBe(true);
  });
});

// =====================================================================
// The translation layer's negative anchor over every golden,
// and the briefing golden (pinned from eval/synthetic-fixtures/briefing/).
// =====================================================================

describe("Jargon negative anchor: no banned term on any golden's customer surface", () => {
  for (const f of goldenNames().filter((x) => x.endsWith(".md")).sort()) {
    test(`${f}: no banned lexicon on the surface (audit lines, polling lines, hand-off block exempt)`, () => {
      expect(bannedOnSurface(readUtf8(goldenPath(f)))).toEqual([]);
    });
  }
  test("detector self-test: catches surface jargon, exempts the audit layer and the hand-off block", () => {
    expect(bannedOnSurface("Your default view uses a 90-day lookback.").length).toBeGreaterThan(0);
    expect(bannedOnSurface("`Audit: get_dashboard_report · \"Default view\" · lookback 90d · linear`")).toEqual([]);
    expect(bannedOnSurface("[Open this read in Attribution](https://x/?dashboard_report_id=1)")).toEqual([]);
    expect(bannedOnSurface("started report polling: https://x/?dashboard_report_id=1").length, "the raw string is banned").toBeGreaterThan(0);
    expect(bannedOnSurface("Forward this to whoever manages your Attribution account:\n\n  > Create a saved view.\n")).toEqual([]);
    expect(bannedOnSurface("Forward this to whoever manages your Attribution account:\n\n  > ok\n\nThe view is wrong.").length).toBeGreaterThan(0);
  });
});

describe("Pinned briefing golden (synthetic B2B study, eval/synthetic-fixtures/briefing/)", () => {
  const G = readUtf8(golden("briefing", "briefing.2026-Q3.md"));
  const FIX = readdirSync(path.join(REPO_ROOT, "eval/synthetic-fixtures/briefing"))
    .filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readUtf8(`eval/synthetic-fixtures/briefing/${f}`)) as { response_markdown: string });
  const CODE = readUtf8("eval/synthetic-fixtures/briefing/code-tool.md");
  const CONFIG = readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
  const SURFACE = customerSurface(G);
  const sec = (n: number) => {
    const s = G.indexOf(`## ${n}. `);
    const e = n < 7 ? G.indexOf(`## ${n + 1}. `) : G.length;
    return G.slice(s, e);
  };

  test("seven sections, present and in order", () => {
    const heads = ["## 1. What I studied", "## 2. My assumptions", "## 3. What your data says", "## 4. What it means",
      "## 5. What you should do", "## 6. How to do it", "## 7. Anything you'd like to change?"];
    const at = heads.map((h) => G.indexOf(h));
    expect(at.every((i) => i > -1), "every section present").toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  test("the label names what it was built from, and the warranty appears exactly once, at the head", () => {
    expect(G.split("\n")[0].startsWith("> **Analysis: your marketing briefing for Acme (project 1234)** (built from:")).toBe(true);
    expect((G.match(/Attribution is not responsible for recommendations/g) ?? []).length).toBe(1);
    expect(G.indexOf("Attribution is not responsible for recommendations") < G.indexOf("## 1. What I studied")).toBe(true);
  });

  test("one question per beat: the beat 1 close and section 7's heading; the offers are statements", () => {
    expect((SURFACE.match(/\?/g) ?? []).length, "one question mark per beat").toBe(2);
    expect(/^## Before I plan, can you tell me these\?$/m.test(G) && G.indexOf("## Before I plan") < G.indexOf("## 4. ")).toBe(true);
    const s7 = sec(7);
    // The first save preview bundles the account, the setup and the plan.
    expect(/I can save it all in one go: this account \(Acme, project 1234\)/.test(s7) && /this plan with its tests/.test(s7)).toBe(true);
    expect(/I'll write nothing until you say yes/.test(s7), "both offers stay gated").toBe(true);
  });

  test("every assumption is one business-language claim plus its reason", () => {
    // The assumptions are numbered, so the customer can correct them by number.
    const bullets = sec(2).split("\n").filter((l) => /^\d+\. \*\*/.test(l));
    expect(bullets.length).toBeGreaterThanOrEqual(6);
    bullets.forEach((b, i) => expect(b.startsWith(`${i + 1}. **`), `numbering: ${b}`).toBe(true));
    for (const b of bullets) expect(/^\d+\. \*\*[^*]+\.\*\* \S.{20,}/.test(b), `assumption without a reason: ${b}`).toBe(true);
  });

  test("every read is numbered with its audit line and its polling link(s), verbatim from the fixtures", () => {
    for (let i = 1; i <= 10; i++) expect(new RegExp(`\\*\\*\\[R${i}\\] `).test(sec(1)), `R${i} missing`).toBe(true);
    expect((sec(1).match(/`Audit: /g) ?? []).length).toBeGreaterThanOrEqual(10);
    for (const fx of FIX) {
      for (const l of fx.response_markdown.split("\n").filter((x) => x.startsWith("started report polling:"))) {
        expect(G.includes(`(${l.replace("started report polling: ", "")})`) && !G.includes(l), `polling URL not passed through as a link: ${l}`).toBe(true);
      }
    }
  });

  test("every figure traces to the fixtures, the recorded code-tool run, or the config (no-math)", () => {
    const missing = untracedTokens(G, ...FIX.map((f) => f.response_markdown), CODE, CONFIG);
    expect([...missing], "untraced figures in the briefing golden").toEqual([]);
  });

  test("rounding: the rule in force on the audit note; tables and the box stay served-verbatim", () => {
    expect(/`Audit: Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool\./.test(G)).toBe(true);
    expect(/about \$|\$\d[\d.,]*[KM]\b/.test(G), "no rounded money figure anywhere").toBe(false);
    expect(/\$\d+(\.\d+)?[KM]\b/.test(sec(5)), "no rounded figure in the action box").toBe(false);
    expect(/\| \$462,000\.00 \|/.test(G.replace(/\*\*/g, "")) || /\*\*\$462,000\.00\*\*/.test(G), "the served Total, verbatim").toBe(true);
  });

  test("triangulation stated where the verdict is load-bearing", () => {
    const s4 = flat(sec(4));
    expect(/counting the touches 30, 90 and 180 days before each won deal/.test(s4)).toBe(true);
    expect(/\[R2, R3, R4\]/.test(s4) && /holds across all three/.test(s4)).toBe(true);
  });

  test("a how-to for every prescription, execution-complete at campaign level", () => {
    const box = sec(5).slice(0, sec(5).indexOf("Our rules: your decision framework"));
    const items = box.split("\n").filter((l) => /^\d+\. \*\*/.test(l)).length;
    const howtos = sec(6).split("\n").filter((l) => /^\*\*\d+\. /.test(l)).length;
    expect(items).toBe(4);
    expect(howtos).toBe(items);
    expect((sec(6).match(/If you want the exact steps in [^,]+, ask me\./g) ?? []).length).toBeGreaterThanOrEqual(3);
    expect(/What to pause:/.test(sec(6)) && /What to leave running:/.test(sec(6)) && /How it's judged:/.test(sec(6))).toBe(true);
    expect(/Why a test and not a cut:/.test(sec(6))).toBe(true);
  });

  test("the box is plan-bearing: tracking first, cited bullets, Plan lines, the ladder bounds the verb", () => {
    const box = sec(5);
    expect(/^1\. \*\*Fix tracking first\.\*\*/m.test(box)).toBe(true);
    for (const just of box.match(/\*Why: [\s\S]*?\*/g) ?? []) {
      expect(/\(our rules?: |\(judgment\)/.test(just), `uncited bullet: ${just}`).toBe(true);
    }
    expect((box.match(/\*\*Plan\*\* - judge by:/g) ?? []).length).toBe(3);
    expect(/^\d+\. \*\*(Cut|Kill|Stop)\b/m.test(box), "an attributed zero earns a pause-test, never a cut").toBe(false);
    expect(/as a test, not a cut/.test(box)).toBe(true);
    expect(/Our rules: your decision framework - the generic default, which you haven't customized\./.test(sec(5))).toBe(true);
    expect(/`Audit: framework rules - 1 DF-LADDER/.test(sec(5)), "the codes live in the box's audit line").toBe(true);
    expect(/> \*\*Watching, not acting\*\*/.test(box)).toBe(true);
  });

  test("lens-gap protocol: plain-words gap, named workaround distortion, and the view to create in the hand-off block", () => {
    const s4 = flat(sec(4));
    expect(/I can't count new-business deals entering your pipeline/.test(s4)).toBe(true);
    expect(/comes back zero for the whole quarter \[R5\]/.test(s4)).toBe(true);
    expect(/Until it's fixed I use the all-pipeline count\. The catch:/.test(s4)).toBe(true);
    const s6 = flat(sec(6));
    expect(/Forward this to whoever manages your Attribution account:/.test(s6)).toBe(true);
    expect(/> Please make the .{0,80} event carry the deal's pipeline/.test(s6)).toBe(true);
    expect(/create a saved view copied from "[^"]+", changing only the conversion event/.test(s6)).toBe(true);
    expect(/\[R5\] above/.test(s6)).toBe(true);
  });

  test("once-per-session explainers: the fractional sentence and the dual frame appear once", () => {
    expect((G.match(/counts can be fractional/g) ?? []).length).toBe(1);
    expect((G.match(/I report in the first and judge by the second/g) ?? []).length).toBe(1);
  });

  test("timeframes on the money story; no promise language; no em/en dashes outside tables", () => {
    expect(/^\*\*Last full quarter \(Jul 1 to Sep 30\), won deals \[R2\]:\*\*/m.test(sec(3))).toBe(true);
    expect(/will improve|guarantee|you'll earn/i.test(SURFACE)).toBe(false);
    const prose = G.split("\n").filter((l) => !l.startsWith("|")).join("\n");
    expect(/[—–]/.test(prose)).toBe(false);
  });

  test("the fixtures are synthetic and the golden carries no live identifiers", () => {
    for (const f of readdirSync(path.join(REPO_ROOT, "eval/synthetic-fixtures/briefing")).filter((x) => x.endsWith(".json"))) {
      expect(JSON.parse(readUtf8(`eval/synthetic-fixtures/briefing/${f}`)).synthetic).toBe(true);
    }
    expect(/dashboard\.attributionapp\.com\/[A-Za-z0-9]{8}\//.test(G), "no live workspace link").toBe(false);
    expect(/EXAMPLE-BRIEF-R1/.test(G)).toBe(true);
  });
});

// =====================================================================
// Briefing presentation: full audit line per read, a timeframe
// on every money figure, no cohort-age codes in the brain's words, every
// claim in sections 3-4 sourced. Both briefing goldens; plus the
// question-led golden's own shape (R1).
// =====================================================================
describe("Briefing presentation (both briefing goldens) and the question-led golden", () => {
  const GOLDENS = ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"];

  test("output-formatting's surface contract carries the four presentation rules", () => {
    const f = flat(readUtf8(docPath("output-formatting")));
    expect(/This holds everywhere money appears/.test(f.replace(/\*\*/g, ""))).toBe(true);
    expect(/Every read carries its own full audit line/.test(f.replace(/\*\*/g, ""))).toBe(true);
    expect(/No cohort-age codes in the brain's own words/.test(f.replace(/\*\*/g, ""))).toBe(true);
    expect(/Every claim in sections 3-4 is sourced/.test(f.replace(/\*\*/g, ""))).toBe(true);
  });

  test("each presentation check catches its failing case (self-test)", () => {
    expect(readsWithoutFullAudit("- **[R6] Payback: Google Ads** (same basis as R5)\n  started report polling: https://x").length).toBe(1);
    expect(readsWithoutFullAudit("- **[R4] Long count**\n  `Audit: get_dashboard_report · same dates and scope as R3`").length).toBe(1);
    expect(moneyWithoutTimeframe("That is a loud signal on $443,148 of LinkedIn spend.").length).toBe(1);
    expect(moneyWithoutTimeframe("> - **Reddit:** $35,029.89 with no won-deal credit [R4]").length).toBe(1);
    expect(cohortAgeCodes("| Google Ads | $854,679 | 0.60x | 1 of 12, median M3 |").length).toBe(1);
    expect(cohortAgeCodes('The summary reads "Paid back: 6 of 12 cohorts · median payback age: M1".')).toEqual([]);
    expect(unsourcedClaims("## 3. What your data says\n\nBut unpaid sources carry most of that: webinars, HubSpot email and organic search.\n\n## 5. What you should do").length).toBe(1);
  });

  for (const g of GOLDENS) {
    test(`${g}: every read has its own full audit line; money has a timeframe; no age codes; claims sourced`, () => {
      const G = readUtf8(goldenPath(g));
      expect(readsWithoutFullAudit(G), "reads without a full audit line").toEqual([]);
      expect(moneyWithoutTimeframe(G), "money without a timeframe").toEqual([]);
      expect(cohortAgeCodes(G), "cohort-age codes in the brain's words").toEqual([]);
      expect(unsourcedClaims(G), "unsourced claims in sections 3-4").toEqual([]);
    });
  }

  describe("the question-led golden", () => {
    const G = readUtf8(golden("briefing", "briefing.question-led.2026-Q3.md"));
    const SURFACE = customerSurface(G);
    const FIX = [
      ...readdirSync(path.join(REPO_ROOT, "eval/synthetic-fixtures/briefing")).filter((f) => f.endsWith(".json")).sort()
        .filter((f) => !f.startsWith("R8.")).map((f) => `eval/synthetic-fixtures/briefing/${f}`),
      "eval/synthetic-fixtures/briefing-question/R8.get_cohort_report.google-ads.json",
    ].map((f) => (JSON.parse(readUtf8(f)) as { response_markdown: string }).response_markdown);
    const sec = (n: number) => G.slice(G.indexOf(`## ${n}. `), n < 7 ? G.indexOf(`## ${n + 1}. `) : G.length);

    test("same shape as the get-started briefing: label, one warranty, seven sections, one question", () => {
      expect(G.split("\n")[0].startsWith("> **Analysis: your marketing briefing for Acme (project 1234)** (built from:")).toBe(true);
      expect((G.match(/Attribution is not responsible for recommendations/g) ?? []).length).toBe(1);
      const heads = [1, 2, 3, 4, 5, 6, 7].map((n) => G.indexOf(`## ${n}. `));
      expect(heads.every((i) => i > -1) && [...heads].sort((a, b) => a - b).join() === heads.join()).toBe(true);
      expect((SURFACE.match(/\?/g) ?? []).length).toBe(2); // one question per beat
      expect(bannedOnSurface(G)).toEqual([]);
    });

    test("the question is restated in section 1 and answered first in section 3", () => {
      expect(/^You asked which of your channels are paying back, and what to do about the ones that aren't\. I answer it in section 3, right after the picture of your whole business/m.test(sec(1))).toBe(true);
      expect(sec(3).split("\n").find((l) => l.trim())).toBe("## 3. What your data says");
      // The topline opens section 3; the question is answered right after it.
      expect(/^\*\*Your whole business first, last full quarter/m.test(sec(3).split("\n").filter((l) => l.trim())[1])).toBe(true);
      expect(/^\*\*Your question: which channels are paying back\.\*\*/m.test(sec(3))).toBe(true);
    });

    test("the study kept its reserved reads: health, main read, both cross-checks, the pipeline; at most two scoped payback reads", () => {
      const s1 = sec(1);
      expect((s1.match(/^- \*\*\[R\d+\]/gm) ?? []).length).toBe(10);
      for (const re of [/\[R1\] Tracking health/, /\[R2\] Won deals, last full quarter/, /\[R3\] Won deals, short cross-check/,
        /\[R4\] Won deals, long cross-check/, /\[R5\] New-business deals entering the pipeline/, /\[R6\] All deals entering the pipeline/]) {
        expect(re.test(s1), String(re)).toBe(true);
      }
      expect((s1.match(/`Audit: get_cohort_report[^`]*· scoped /g) ?? []).length).toBeLessThanOrEqual(2);
      expect(/The 14-day change check was not read this time: the payback read for your question took its place/.test(s1)).toBe(true);
    });

    test("every polling line is passed through verbatim, and every figure traces (no-math)", () => {
      for (const fx of FIX) {
        for (const l of fx.split("\n").filter((x) => x.startsWith("started report polling:"))) {
          if (/EXAMPLE-BRIEF-R8[AB]/.test(l)) continue; // pacing was not read in this study
          expect(G.includes(`(${l.replace("started report polling: ", "")})`) && !G.includes(l), `polling URL not passed through as a link: ${l}`).toBe(true);
        }
      }
      const missing = untracedTokens(G, ...FIX, readUtf8("eval/synthetic-fixtures/briefing/code-tool.md"),
        readUtf8("eval/synthetic-fixtures/briefing-question/code-tool.md"), readUtf8(brainDocPath("b2b-enterprise-slg", "brain-config.md")));
      expect([...missing], "untraced figures").toEqual([]);
    });

    test("the zero-on-every-measure LinkedIn groups are a pause test in the box, not a watch item", () => {
      const box = sec(5).slice(0, sec(5).indexOf("Our rules: your decision framework"));
      const fence = sec(5).slice(sec(5).indexOf("> **Watching, not acting**"));
      expect(/^2\. \*\*Pause the three LinkedIn campaign groups that show nothing on any measure, for one sales cycle - as a test, not a cut\.\*\*/m.test(box)).toBe(true);
      expect(/our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result/.test(box.replace(/\s+/g, " "))).toBe(true);
      for (const g of ["Thought Leadership", "Website Visits - Target Accounts", "Retargeting - Website"]) {
        expect(fence.includes(g), `${g} must not be a watch item`).toBe(false);
      }
      expect(/^1\. \*\*Fix tracking first\.\*\*/m.test(box)).toBe(true);
      expect(/^\d+\. \*\*(Cut|Kill|Stop)\b/m.test(box)).toBe(false);
    });
  });
});

// =====================================================================
// One working line then silence; a timeframe
// per sentence; near-miss segments never disappear; prerequisites before
// tests; no unverified "won revenue" in prose; the admin hand-off ends with
// the Attribution offer. Each check runs against a line in its failing shape.
// =====================================================================
describe("Working lines, dated money, near-misses, prerequisites, won revenue, the admin hand-off", () => {
  const BRIEFINGS = ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"];

  test("first contact: the identity question with the id, then one opening working line and plain progress notes only", () => {
    const G = readUtf8(golden("orientation", "first-contact.question-led.md"));
    const before = G.slice(G.indexOf("**Before the yes (the whole reply):**"), G.indexOf("**After the yes"));
    const after = G.slice(G.indexOf("**After the yes (every word before the briefing):**"), G.indexOf("**Then the briefing:**"));
    expect(/Connected to \*\*Acme \(project 1234\)\*\*, signed in as maria@acme\.example\.\n/.test(before)).toBe(true);
    // The question is the reply's last line, the briefing statement folded into it.
    expect(before.trimEnd().endsWith("Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing, with your question answered inside it; say no and I'll show you how to switch.")).toBe(true);
    expect(identityEmailViolations(before), "only the customer's own login").toEqual([]);
    // The help line's "?" is not a question the customer answers.
    expect((before.replace("Need help? Ask me 'what can you do'.", "").match(/\?/g) ?? []).length).toBe(1);
    expect(/\b(view|method|lookback|report)\b/i.test(before.replace(/\*\*Before the yes[^*]*\*\*/, "")), "no view, method or report named before the yes").toBe(false);
    const paras = after.split("\n").slice(1).map((l) => l.trim()).filter(Boolean);
    expect(/^Studying your last full sales cycle .* I'll post the briefing, with your question about .+ answered inside it, when it's ready\.$/.test(paras[0])).toBe(true);
    expect(workingLineViolations(paras), "progress notes only: no machinery talk, no pre-stated finding").toEqual([]);
  });

  test("timeframe per sentence: undated money figures fail; both briefing goldens pass", () => {
    const undated = [
      "- **LinkedIn** [R8]: \"Paid back: 0 of 9 cohorts\". Spend of $443,148 has $32,425 in revenue to date. March's spend earned $31,250 by its first month and nothing after that.",
      "- **LinkedIn** has only 0.01 won deals' worth of credit [R2]. **Three groups are zero on every measure** across all four reads with real spend: Thought Leadership Ads ($65,384.80), Target Accounts - Website Visits ($18,652.83) and Remarketing - Website ($7,967.48) [R2–R6].",
    ].join("\n");
    const bad = moneyWithoutTimeframe(undated);
    expect(bad.some((b) => b.startsWith("Spend of $443,148"))).toBe(true);
    expect(bad.some((b) => b.includes("Thought Leadership Ads ($65,384.80)"))).toBe(true);
    expect(moneyWithoutTimeframe("| Channel | Spend |\n|---|---|\n| LinkedIn | $443,148 |").length, "a table with no period anywhere").toBe(1);
    expect(moneyWithoutTimeframe("| Channel | Q3 spend |\n|---|---|\n| LinkedIn | $196,562.40 |")).toEqual([]);
    for (const g of BRIEFINGS) expect(moneyWithoutTimeframe(readUtf8(goldenPath(g))), g).toEqual([]);
  });

  test("near-miss segments (zero won deals, some pipeline entries) are never dropped: each appears in section 5", () => {
    const G = readUtf8(golden("briefing", "briefing.question-led.2026-Q3.md"));
    const s5 = G.slice(G.indexOf("## 5. "), G.indexOf("## 6. "));
    const fx = (f: string) => (JSON.parse(readUtf8(`eval/synthetic-fixtures/briefing/${f}`)) as { response_markdown: string }).response_markdown;
    const leaves = (md: string) => new Map(parseDashboardRows(md).filter((r) => r.isTerminalLeaf).map((r) => [r.channelName, r]));
    const won = ["R2.get_dashboard_report.won-90d.json", "R3.get_dashboard_report.won-30d-paid.json", "R4.get_dashboard_report.won-180d-paid.json"].map((f) => leaves(fx(f)));
    const pipe = leaves(fx("R6.get_dashboard_report.all-deals-created.json"));
    const nearMiss = [...won[0].keys()].filter((n) =>
      parseNumeric(won[0].get(n)!.spend) > 0 &&
      won.every((w) => !w.has(n) || parseNumeric(w.get(n)!.conversions) === 0) &&
      pipe.has(n) && parseNumeric(pipe.get(n)!.conversions) > 0);
    expect(nearMiss.sort()).toEqual(["Lead Gen - Content", "Reddit Ads", "Search - AI Tools", "Search - Competitors"]);
    for (const n of nearMiss) expect(s5.includes(n) || (n === "Reddit Ads" && /Reddit Ads/.test(s5)), `${n} silently dropped`).toBe(true);
    expect(flat(readUtf8(skillPath("briefing"))).includes("That section's ladder decides any line with spend and a zero first")).toBe(true); // 6(c): the near-miss rung is the ladder's
    expect(/Near-misses never disappear\.\*\* A segment that misses test-eligibility/.test(flat(readUtf8(docPath("small-n-verdict-suppression"))))).toBe(true);
  });

  test("plan consistency: 'before the test starts' plus a test starting on a date fails; the goldens pass", () => {
    const datedStart = "## 5. What you should do\n> 2. **Make new-business deal creation countable before the test starts.**\n## 6. How to do it\n- **LinkedIn test (item 3).** In LinkedIn Campaign Manager, pause the campaign groups, all campaigns inside them, starting 2026-10-06.\n## 7. Anything you'd like to change?";
    expect(planPrerequisiteConflicts(datedStart).length).toBe(1);
    expect(planPrerequisiteConflicts(datedStart.replace("starting 2026-10-06", "starting once item 2 is done"))).toEqual([]);
    for (const g of BRIEFINGS) expect(planPrerequisiteConflicts(readUtf8(goldenPath(g))), g).toEqual([]);
    expect(/Prerequisites come first\.\*\*\s+A test never starts\s+before\s+a\s+prerequisite/.test(readUtf8(docPath("decision-framework")))).toBe(true);
  });

  test("D8 in prose and headlines: a 'won revenue' headline and aside fail; no golden carries one", () => {
    expect(unverifiedWonRevenue("> 1. **Fix tracking so won revenue arrives with its source.**").length).toBe(1);
    expect(unverifiedWonRevenue("None of them has spend, so \"paying back\" doesn't apply to them, but they're where your won revenue comes from.").length).toBe(1);
    expect(unverifiedWonRevenue("I haven't confirmed that it counts won deals only, so I don't call it won revenue.")).toEqual([]);
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) expect(unverifiedWonRevenue(readUtf8(goldenPath(g))), g).toEqual([]);
    expect(/action-box headline \("fix tracking so won revenue arrives with its source"\) or a prose aside/.test(flat(readUtf8(docPath("basis-selection"))))).toBe(true);
  });

  test("an admin hand-off item ends with the offer of the exact steps in Attribution (a hand-off without it fails; goldens pass)", () => {
    const noOffer = "- **Countable new-business pipeline (item 2).** Forward this to whoever manages your Attribution account:\n  > Please make the event carry the field.\n- **LinkedIn test (item 3).** Pause it. If you want the exact steps in LinkedIn Campaign Manager, ask me.";
    expect(handoffsWithoutAttributionOffer(noOffer).length).toBe(1);
    for (const g of BRIEFINGS) expect(handoffsWithoutAttributionOffer(readUtf8(goldenPath(g))), g).toEqual([]);
    expect(/If you want the exact steps in Attribution, ask me\."/.test(flat(readUtf8(docPath("basis-selection"))))).toBe(true);
  });
});

// =====================================================================
// Progress notes allowed,
// machinery talk and pre-stated findings banned; the timeframe check tuned
// (real misses still fail); the briefing's own writing checklist;
// mmm-export's copy check.
// =====================================================================
describe("Working lines, the tuned timeframe check, the writing checklist, the export copy check", () => {
  test("working lines: plain progress notes pass; machinery talk and a pre-stated finding fail", () => {
    const opening = "Studying your data now. The briefing follows.";
    expect(workingLineViolations([opening, "Still working through your data. The briefing follows.", "Still reading your reports. The briefing follows.", "Almost done. Putting the briefing together now."])).toEqual([]);
    expect(workingLineViolations([opening, "I'm pulling your weekly reports one week at a time; 21 of 52 are done."])).toEqual([]);
    expect(workingLineViolations([opening, "Still reading the brain's payback and verdict rules before I pull your reports."]).length).toBe(1);
    expect(workingLineViolations([opening, "Google Ads looks like it's losing money; checking the rest."]).length).toBe(1);
    expect(workingLineViolations([opening, "Running get_cohort_report on [R7] now."]).length).toBe(1);
    const r10 = flat(readUtf8("plugin/attribution-brain/always-on.md"));
    expect(/never anything that pre-states a finding/.test(r10.replace(/\*\*/g, ""))).toBe(true);
  });

  test("timeframe check tuned: dated, threshold and computed figures pass; undated figures, in their real context, still fail", () => {
    const dated = [
      "**Last quarter's money (July 1 to September 30), from the server summary [R2]:** \"Total spend: $581,940.27 · Revenue: $2,220,548.00.\"",
      "- **Top profit drains:** LinkedIn Ads (-$196,263.89), Google Ads (-$112,086.86).",
      "- **Revenue:** last quarter about 32% of revenue had no source. That's $701,808.69 ÷ $2,220,548.00 from [R2], brain-derived.",
      "  - a segment with no deals at all becomes test-worthy at $5,000 of spend in the quarter;",
    ].join("\n");
    expect(moneyWithoutTimeframe(dated)).toEqual([]);
    const undated = [
      "**Payback (what each month's spend went on to earn):** Calendar months tell you what happened in a month. Spend months tell you what that month's spend eventually earned.",
      "- **LinkedIn** [R8]: \"Paid back: 0 of 9 cohorts\". Spend of $443,148 has $32,425 in revenue to date. March's spend earned $31,250 by its first month.",
      "**Can't be judged yet:**",
      "- **LinkedIn** has only 0.01 won deals' worth of credit [R2]. **Three groups are zero on every measure** across all four reads with real spend: Thought Leadership Ads ($65,384.80), Target Accounts - Website Visits ($18,652.83) [R2–R6].",
    ].join("\n");
    const bad = moneyWithoutTimeframe(undated);
    expect(bad.some((b) => b.startsWith("Spend of $443,148"))).toBe(true);
    expect(bad.some((b) => b.includes("Thought Leadership Ads ($65,384.80)"))).toBe(true);
  });

  test("the briefing carries its own writing checklist: revenue wording and the cited one-line answer", () => {
    const B = flat(readUtf8(skillPath("briefing")));
    expect(/## Before you send: the writing checklist/.test(B)).toBe(true);
    expect(/The eval suite checks the goldens, not your output, so these hold only if you check them here\./.test(B)).toBe(true);
    expect(/No "won revenue", "closed-won revenue" or "deal-won revenue" anywhere - headlines, prose, asides, how-tos/.test(B.replace(/\*\*/g, ""))).toBe(true);
    expect(/The one-line answer cites its reads\./.test(B.replace(/\*\*/g, ""))).toBe(true);
    const uncitedAnswer = "## 3. What your data says\n\n**Your answer, in one line:** taken as a whole, your marketing pays back, but almost none of that payback comes from your paid channels. Google Ads isn't paying back.\n\n## 5. What you should do";
    expect(unsourcedClaims(uncitedAnswer).length).toBe(1);
    expect(unsourcedClaims(uncitedAnswer.replace("Google Ads isn't paying back.", "Google Ads isn't paying back [R2, R7, R8]."))).toEqual([]);
    expect(unverifiedWonRevenue("That's where untraced demos and won revenue usually come from (judgment).").length).toBe(1);
  });

  test("mmm-export: the copy check per week, both ways round a rollup; the links only as a fallback", () => {
    const M = flat(readUtf8(skillPath("mmm-export")).replace(/\*\*/g, ""));
    expect(/The code tool checks the copy week by week: it sums the top-level channel rows it was given for the week/.test(M)).toBe(true);
    expect(/Beyond the bound: the write stops and names the week/.test(M)).toBe(true);
    expect(/For any failure, the fallback is the weekly report links/.test(M)).toBe(true);
    expect(/never re-type the CSV through the model/.test(M)).toBe(false);
    expect(/Pass bare numeric literals to the code/.test(M)).toBe(true);
    // The pinned export fixtures pass (their Total leaves the "All Paid" rollup out); a copying slip is caught and named.
    const weeks: WeekCopy[] = [
      { week: "2026-08-31", rollups: ["All Paid"], totals: { spend: 7300.0, revenue: 23510.0, conversions: 85 },
        rows: [{ channel: "Google Ads", spend: 4200.0, revenue: 12000.0, conversions: 41.5 }, { channel: "Facebook", spend: 3100.0, revenue: 6510.0, conversions: 25 },
          { channel: "TikTok", spend: 0, revenue: 0, conversions: 0 }, { channel: "All Paid", spend: 7300.0, revenue: 18510.0, conversions: 66.5 },
          { channel: "Unknown Source", spend: 0, revenue: 5000.0, conversions: 18.5 }] },
      { week: "2026-09-07", rollups: ["All Paid"], totals: { spend: 7300.0, revenue: 20490.0, conversions: 75.5 },
        rows: [{ channel: "Google Ads", spend: 4350.0, revenue: 10440.0, conversions: 37.5 }, { channel: "Facebook", spend: 2950.0, revenue: 5750.0, conversions: 22 },
          { channel: "TikTok", spend: 0, revenue: 0, conversions: 0 }, { channel: "All Paid", spend: 7300.0, revenue: 16190.0, conversions: 59.5 },
          { channel: "Unknown Source", spend: 0, revenue: 4300.0, conversions: 16 }] },
    ];
    expect(copyCheckFailures(weeks)).toEqual([]);
    const slip = structuredClone(weeks);
    slip[1].rows[0].revenue = 10404.0; // a transposed digit
    expect(copyCheckFailures(slip)).toEqual(["2026-09-07"]);
  });
});

// =====================================================================
// The export reads in the foreground; Plan lines say
// "re-run on the same basis as [Rn]"; the identity line carries only the
// customer's own login. Neutralized lines in the failing shape are the failing cases.
// =====================================================================
describe("Foreground export reads, setup-free Plan lines, the identity line's email rule", () => {
  test("mmm-export: foreground reads in order, never end the turn with weeks outstanding, no background helpers, consistent progress", () => {
    const M = flat(readUtf8(skillPath("mmm-export")).replace(/\*\*/g, ""));
    expect(/Read the weeks in the foreground, in order, and never end the turn while any week is outstanding/.test(M)).toBe(true);
    expect(/No background helper agents for the export/.test(M)).toBe(true);
    expect(/its week list is filled in and checked before launch \(never a template placeholder\)/.test(M)).toBe(true);
    expect(/a week is either done or outstanding, never both/.test(M)).toBe(true);
  });

  test("Plan lines: a setup-naming line fails; every golden's Plan lines pass; DF-GRAMMAR says so", () => {
    const namesSetup = "   **Plan** - judge by: deals entering any pipeline from every source against the Q3 baseline of 570 [R6], plus the Unknown-Source share (re-run R6's report on \"Default view\" (5678), linear, Deal: Created) · re-check: 2027-01-04 · reverse: restore.";
    expect(planLinesNamingSetup(namesSetup).length).toBe(1);
    expect(planLinesNamingSetup(namesSetup.replace("re-run R6's report on \"Default view\" (5678), linear, Deal: Created", "re-run counted the same way as [R6]"))).toEqual([]);
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) expect(planLinesNamingSetup(readUtf8(goldenPath(g))), g).toEqual([]);
    expect(/In customer text the Plan line says "re-run counted the same way as \[Rn\]"/.test(flat(readUtf8(docPath("decision-framework"))))).toBe(true);
  });

  test("identity line: the customer's own login only; a line naming the owner's email fails", () => {
    const ownerEmail = "I'm connected to **Acme (project 1234)**, signed in as maria@acme.example. That account can see the project but doesn't own it; the owner is jordan@acme.example.";
    expect(identityEmailViolations(ownerEmail)).toEqual(["jordan@acme.example"]);
    expect(identityEmailViolations("Connected to **Acme (project 1234)**, signed in as maria@acme.example.")).toEqual([]);
    const r10 = flat(readUtf8("plugin/attribution-brain/always-on.md").replace(/\*\*/g, ""));
    expect(/the customer's own signed-in login when known, never another person's email address \(not the project owner's\)/.test(r10)).toBe(true);
    // Since 6(b2) the rule above is its one home; orientation's A2 points at it.
    expect(/The reply before the yes is the first-contact gate's \(\.\.\/\.\.\/always-on\.md, The reply before the yes\)/.test(flat(readUtf8(skillPath("orientation"))).replace(/\*\*/g, "").replace(/`/g, ""))).toBe(true);
  });
});

// =====================================================================
// Scoring-check tuning (nested items under a dated
// item, quoted disclosures, headings and captions), and "view" on the
// briefing's own writing checklist.
// =====================================================================
describe("Check tuning and the 'view' checklist item", () => {
  test("a nested item under a parent that names its period passes; undated figures still fail (above)", () => {
    const nested = "> - **Google non-brand search groups** (last quarter [R2]): each sits below the 3-deal minimum.\n>   - Search - Customer Success Solutions: $115,410.82 spend, 0.516 won-deal credit\n>   - Search - Competitors: $12,753.53, 0";
    expect(moneyWithoutTimeframe(nested)).toEqual([]);
    expect(moneyWithoutTimeframe("> - **Google non-brand search groups:** each sits below the minimum.\n>   - Search - Competitors: $12,753.53, 0").length).toBe(1);
  });

  test("a quoted disclosure of the revenue wording is not a use of it", () => {
    expect(unverifiedWonRevenue("The deal-creation read served the same revenue total [R2, R4]. So I never call it \"won revenue.\"")).toEqual([]);
    expect(unverifiedWonRevenue("That's where your won revenue comes from.").length).toBe(1);
  });

  test("headings and captions carry no claim; items under a cited heading inherit its read; real unsourced lines still fail", () => {
    const t = "## 3. What your data says\n\n**AI assistants:**\n**Payback by channel, for the spend months past one sales cycle (March–June 2026):**\n**Last quarter's server summary** [R2]:\n- Top profit drains: \"LinkedIn Ads (-$196,263.89), Google Ads (-$112,086.86).\"\nGoogle Ads is losing money on every measure.\n\n## 5. What you should do";
    expect(unsourcedClaims(t)).toEqual(["Google Ads is losing money on every measure."]);
  });

  test("the writing checklist names 'view' as setup jargon; a line saying 'view' fails the surface check", () => {
    expect(/No setup words on the surface\. Never "view" or "saved view" in customer text/.test(flat(readUtf8(skillPath("briefing"))).replace(/\*\*/g, ""))).toBe(true);
    expect(bannedOnSurface("This all-traffic view includes revenue from visitors who first arrived through unpaid sources.").length).toBe(1);
    expect(bannedOnSurface("This all-traffic read includes revenue from visitors who first arrived through unpaid sources.")).toEqual([]);
  });
});

describe("Spend months named on the surface", () => {
  test("a 'those spend months' line fails; naming the months passes; the rule is on the checklist", () => {
    const thoseMonths = "- **LinkedIn Ads** [R7]: the server's summary says \"Paid back: 0 of 12 cohorts\". Over those spend months it spent $443,148 and has earned $32,425 so far (0.07x).";
    expect(moneyWithoutTimeframe(thoseMonths).some((b) => b.startsWith("Over those spend months"))).toBe(true);
    expect(moneyWithoutTimeframe(thoseMonths.replace("Over those spend months", "Over the March to September 2026 spend months"))).toEqual([]);
    const B = flat(readUtf8(skillPath("briefing"))).replace(/\*\*/g, "");
    expect(/Any payback or cohort total names its spend months explicitly \("over the March to September 2026 spend months"\), never "those spend months"/.test(B)).toBe(true);
  });
});

describe("The briefing reply opens with the label and warranty", () => {
  test("a preamble line fails; both briefing goldens open with the label; the checklist says so", () => {
    expect(briefingPreamble("I've finished the study. Your briefing is below.\n\n> **Analysis: your marketing briefing** (built from: ...)")).toBe("I've finished the study. Your briefing is below.");
    for (const g of ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) expect(briefingPreamble(readUtf8(goldenPath(g))), g).toBeNull();
    expect(/The reply opens with the label and the warranty\. Nothing above them/.test(flat(readUtf8(skillPath("briefing"))).replace(/\*\*/g, ""))).toBe(true);
  });
});

// =====================================================================
// Store-terms vertical reason; the timeframe rule on both brains (a read tag is
// not a timeframe); share words carry a calculation; the recap file is the body
// only; calculation keys run in order with no gaps.
// =====================================================================
describe("DTC surface: store terms, dated money, share words, recap body, key numbering", () => {
  const OR = flat(readUtf8(skillPath("orientation")));
  const OF = flat(readUtf8(docPath("output-formatting"))).replace(/\*\*/g, "");
  const NM = flat(readUtf8(docPath("no-math-discipline")));
  const RC = flat(readUtf8(skillPath("recap"))).replace(/\*\*/g, "");
  const RECAP = readUtf8(golden("recap", "recap.2026-10-20.md"));
  const DTC_GOLDENS = pluginSkills().filter((s) => s.brain === "dtc-ecommerce").map((s) => s.name)
    .map((d) => goldenNames().find((f) => f.startsWith(`${d}.`)))
    .filter((f): f is string => !!f);

  // A synthetic ecommerce excerpt in the shape the rules ask for (presentation only; figures not traced).
  const DTC_OK = [
    "## 2. My assumptions (each one is yours to correct)",
    "- **You run an online store.** Your data tracks orders and the revenue from your products at checkout.",
    "",
    "## 3. What your data says",
    "**September made money: $12,400.00 of spend and $51,300.00 of profit [R1].** Channels with no spend carried 81.2% of September's profit [R1; brain-derived, code tool].",
    "- **Eight search keywords** spent $571.90 between them in September with zero orders on every read [R1, R2, R3; sum by code tool].",
    "**Last week was up, but it's still settling.** Comparing Sep 30-Oct 6 with Sep 23-29 [R5]:",
    "- Spend went from $5,778.50 to $7,653.35.",
    "- **I'm using generic starting values.** I only flag a zero-return ad when it spent at least $25.",
  ].join("\n");

  test("rule text: store-terms reason; both brains dated; share words; no-math share; recap body and keys", () => {
    expect(/The ecommerce reason is said in store terms - orders, products, checkout - and never by what the business lacks/.test(OR.replace(/\*\*/g, ""))).toBe(true);
    expect(/Never "no sales pipeline", "no deals" or any other sales-team word on an ecommerce surface/.test(OR)).toBe(true);
    expect(/Both brains, the briefing and the recap alike\.(?:\*\*)?\s+A read tag is not a\s+timeframe/.test(OF)).toBe(true);
    expect(/Share words carry a calculation \(both brains, every surface\)/.test(OF)).toBe(true);
    expect(/a share word is a percentage in disguise/.test(NM)).toBe(true);
    expect(/The file offer and the next step are chat only: they sit after the body, below a plain separator line, and are never written to the file/.test(RC)).toBe(true);
    expect(/Numbers run in order with no gaps/.test(RC) && /Renumber after drafting/.test(RC)).toBe(true);
  });

  test("DTC vocabulary: a sales-team reason clause fails; the store-terms reason passes; DTC goldens are clean", () => {
    expect(b2bWordsOnDtcSurface("- **You run an ecommerce (DTC) business.** Your data tracks paid orders that carry revenue, and it has no sales pipeline.").length).toBe(1);
    expect(b2bWordsOnDtcSurface(DTC_OK)).toEqual([]);
    expect(b2bWordsOnDtcSurface("`Audit: get_dashboard_report · pipeline view`")).toEqual([]);
    expect(DTC_GOLDENS.length).toBeGreaterThanOrEqual(6);
    for (const g of DTC_GOLDENS) expect(b2bWordsOnDtcSurface(readUtf8(goldenPath(g))), g).toEqual([]);
  });

  test("timeframe: three undated figures fail; dated, threshold and dated-intro forms pass", () => {
    for (const bad of [
      "- **Eight search keywords** spent $571.90 between them with zero orders on every read [R1, R2, R3].",
      "- **Consumer-search ad groups.** One ad group spent $376.34 on 7 tracked visits [R1].",
      "   *Why: both lost money on all three reads, the Meta one -$265.76 on [R1] (per DF-LADDER).",
    ]) expect(moneyWithoutTimeframe(bad).length, bad).toBe(1);
    expect(moneyWithoutTimeframe("   *Why: both lost money in September on all three reads, the Meta one -$265.76 on [R1] (per DF-LADDER).")).toEqual([]);
    expect(moneyWithoutTimeframe(DTC_OK)).toEqual([]);
  });

  test("share words: an uncalculated share of profit or orders fails; a calculated share, the figures, and a ranking word pass; every golden is clean", () => {
    expect(shareWordsWithoutCalc("Most of September's profit came from channels with no spend [R1]:").length).toBe(1);
    expect(shareWordsWithoutCalc("AI Sources had 1.333 orders and $155.33 in September [R1], nearly all from one link.").length).toBe(1);
    expect(shareWordsWithoutCalc("Channels with no spend carried 81.2% of September's profit [D1].")).toEqual([]);
    expect(shareWordsWithoutCalc("Email fell the most (Klaviyo -$1,248.33) last week [R5].")).toEqual([]);
    expect(shareWordsWithoutCalc(DTC_OK)).toEqual([]);
    for (const g of goldenNames()) {
      expect(shareWordsWithoutCalc(readUtf8(goldenPath(g))), g).toEqual([]);
    }
  });

  test("calculation keys: the golden runs in order with no gaps; a skipped key fails", () => {
    expect(calcKeyProblems(RECAP)).toEqual([]);
    const gap = "Re-check [D1], [D2] and [D4].\n\n### Calculations\n- **[D1]** a\n- **[D2]** b\n- **[D4]** c\n";
    expect(calcKeyProblems(gap)).toEqual(["Calculations key D4 at position 3 (expected D3)"]);
    expect(calcKeyProblems(gap.replace(/D4/g, "D3"))).toEqual([]);
    expect(calcKeyProblems("Cited [D2].\n\nCalculations\n- D1: x\n")).toEqual(["D1 listed but never cited", "D2 cited but not listed"]);
  });

  test("recap golden: the body ends at Calculations; the file offer and Next sit below the separator", () => {
    const [body, after] = RECAP.split(/\n---\n/);
    expect(after, "no separator after the body").toBeDefined();
    expect(/^Sources \(/m.test(body) && !/Here is the recap as a file|^Next:/m.test(body)).toBe(true);
    expect(/Here is the recap as a file to forward/.test(after) && /^Next:/m.test(after)).toBe(true); // the line names the file
  });
});

// =====================================================================
// A tracking hold comes before any test; code-tool commands avoid the
// brace-with-quote shape; the plan file's location in plain words; check tuning.
// =====================================================================
describe("Tracking holds, code-tool command shape, plan location wording, check tuning", () => {
  const FX = "eval/synthetic-fixtures/test-eligibility";
  const md = (f: string) => (JSON.parse(readUtf8(`${FX}/${f}`)) as { response_markdown: string }).response_markdown;
  const WON = ["W1.won-30d.json", "W2.won-90d.json", "W3.won-180d.json"].map(md);
  const PIPE = md("P1.pipeline-90d.json");

  test("rule text: a tracking hold comes first, in the small-N doc and the briefing's prescribe step", () => {
    const sn = flat(readUtf8(docPath("small-n-verdict-suppression")));
    expect(/Tracking holds come first \(both brains\)\.\*\* Before prescribing a pause or holdout, drop any segment whose zero sits under a tracking caveat in the same briefing/.test(sn)).toBe(true);
    expect(/A test never includes a line the same briefing says can't be judged/.test(sn)).toBe(true);
    const br = flat(readUtf8(skillPath("briefing")));
    expect(br.includes("That section's ladder decides any line with spend and a zero first")).toBe(true); // 6(c): the briefing points at the ladder for the caveat
  });

  test("a test-eligible segment under a tracking caveat (itself or its parent) is held, never tested (synthetic names)", () => {
    const cfg = { dealFloor: 3, spendFloor: 5000 };
    expect(placeSegments(WON, PIPE, cfg).get("Thought Leadership")).toBe("test");
    expect(placeSegments(WON, PIPE, { ...cfg, trackingHeld: ["Thought Leadership"] }).get("Thought Leadership")).toBe("tracking-hold");
    // A hold on the parent (an ad group) also holds the test candidate beneath it.
    expect(placeSegments(WON, PIPE, { ...cfg, trackingHeld: ["LinkedIn Ads"] }).get("Thought Leadership")).toBe("tracking-hold");
    // A hold never promotes a near-miss: a watch stays a watch.
    expect(placeSegments(WON, PIPE, { ...cfg, trackingHeld: ["LinkedIn Ads"] }).get("Lead Gen - Target Accounts")).toBe("watch");
  });

  // A code-tool here-doc carrying a dict or set literal with quoted keys trips Claude Code's own Bash safety check.
  const braceQuoteHeredocs = (text: string): string[] =>
    [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1])
      .filter((code) => /<<-?\s*['"]?\w+/.test(code) && /\{\s*["'][^"'\n]*["']\s*[:,}]/.test(code));

  test("the guidance: shapes to use, the pattern to avoid, and no promise", () => {
    const nm = flat(readUtf8(docPath("no-math-discipline"))).replace(/\*\*/g, "");
    expect(/## Writing the code-tool command Claude Code runs its own safety check/.test(nm)).toBe(true);
    expect(/list of tuples/.test(nm) && /dict\(key=value\)/.test(nm) && /JSON string parsed inside the script/.test(nm)).toBe(true);
    expect(/never write a dict or set literal with quoted keys inside a here-doc/.test(nm)).toBe(true);
    expect(/This lowers the odds of a permission prompt; it does not prevent one/.test(nm)).toBe(true);
  });

  test("lint: no skill or shared doc example carries the brace-with-quote shape in a here-doc", () => {
    expect(braceQuoteHeredocs("```bash\npython3 - <<'PY'\nrows = {\"Google Ads\": (217.0, 18404.87)}\nPY\n```").length).toBe(1);
    expect(braceQuoteHeredocs("```bash\npython3 - <<'PY'\nrows = [(\"Google Ads\", 217.0, 18404.87)]\nPY\n```")).toEqual([]);
    const walk = (dir: string): string[] => readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })
      .flatMap((e) => e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith(".md") ? [`${dir}/${e.name}`] : []);
    const files = [...walk(PLUGIN_REL), "docs/forking-a-brain.md"];
    expect(files.length).toBeGreaterThan(30);
    for (const f of files) expect(braceQuoteHeredocs(readUtf8(f)), f).toEqual([]);
  });

  test("the plan file's location in plain words; gitignored never rendered as private or not uploaded", () => {
    const cr = flat(readUtf8(docPath("config-resolution")));
    expect(/"in your brain folder on this computer, separate from the brain's own files\."/.test(cr)).toBe(true);
    expect(/never translate it as private, unshared or "not uploaded": the brain reads the file back in later sessions/.test(cr)).toBe(true);
  });

  test("share words: uncalculated shares of revenue, visits and orders fail; ranking, thresholds and Calculations rows pass", () => {
    expect(shareWordsWithoutCalc("- Email, organic shopping listings, direct visits and draft orders carry a large part of September's revenue with no ad spend [R2, R3].").length).toBe(1);
    expect(shareWordsWithoutCalc("**AI assistants.** AI Sources had 127 visits in September, nearly all through utm_source=chatgpt.com [R1, R2].").length).toBe(1);
    expect(shareWordsWithoutCalc("Search drove a big share of September's orders [R2].").length).toBe(1);
    expect(shareWordsWithoutCalc("Email carried much of September's revenue [R2].").length).toBe(1);
    expect(shareWordsWithoutCalc("- Corporate PMax earned the most profit of any paid line in September: $6,500.00 at 2.43x [R2].")).toEqual([]);
    expect(shareWordsWithoutCalc("How much of that is real is unverified.")).toEqual([]);
    expect(shareWordsWithoutCalc("Body.\n\n### Calculations\n- **[D1]** 84.0%: most of the spend, 18,404.87 ÷ 21,911.99.")).toEqual([]);
  });

  test("dated money: thresholds and Calculations rows pass; a week-over-week figure must name its weeks", () => {
    expect(moneyWithoutTimeframe("- A loss of $100 or more earns a closer look, and $500 or more makes a line a pause-test candidate.")).toEqual([]);
    expect(moneyWithoutTimeframe("They're under the $25 line, and the click-matching fix in item 3 resolves them.")).toEqual([]);
    expect(moneyWithoutTimeframe("Body.\n\n### Calculations\n- **[D1]** $547.91: 204.85 + 119.33 + 90.54.")).toEqual([]);
    expect(moneyWithoutTimeframe("- **Hold budgets where they are.** Meta Narrow's spend already rose from $428.99 to $855.49 week over week [R5].").length).toBe(1);
    expect(moneyWithoutTimeframe("- **Hold budgets where they are.** Meta Narrow's spend rose from $428.99 for Sep 23-29 to $855.49 for Sep 30-Oct 6 [R5].")).toEqual([]);
  });
});
