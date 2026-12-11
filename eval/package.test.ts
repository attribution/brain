import { describe, expect, test } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync, lstatSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findAllSkills } from "./helpers/skill-parser.js";

// The cold-start release package: committed skill copies,
// the release zip, the Quickstart, app-accurate first contact, negotiation,
// and the cold-start script.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}
function flat(s: string): string {
  return s.replace(/[*`]/g, "").replace(/\s+/g, " ");
}

// =====================================================================
// R1. One copy of each skill (W2e: the plugin folder; the .claude/skills copies retired).
// =====================================================================

describe("One copy of each skill", () => {
  test("sentinel: the scanners see exactly 21 skills (no double-count)", () => {
    expect(findAllSkills(REPO_ROOT).length).toBe(21);
  });

  test("the symlink install loop is gone from every README", () => {
    for (const f of ["docs/dev/DEVELOPING.md", "docs/forking-a-brain.md", "CLAUDE.md"]) {
      expect(/ln -sfn/.test(readUtf8(f)), `${f} still carries the symlink loop`).toBe(false);
    }
  });
});

// =====================================================================
// R1. The maintainer settings file and the version line (the folder zip retired with the folder edition, W2e).
// =====================================================================

describe("The settings file and the version line", () => {
  // The host's automatic memory wrote customer
  // context outside the brain folder with no preview. The release ships a
  // project settings file that turns it off, and pre-approves exactly the
  // read-only Attribution tools the owner named; logout and log_report_issue
  // (and anything not listed) still ask.
  test(".claude/settings.json: automatic memory off, exactly the approved read-only Attribution tools, no command", () => {
    const raw = readUtf8(".claude/settings.json");
    const st = JSON.parse(raw) as { autoMemoryEnabled?: unknown; permissions?: { allow?: string[] } };
    expect(st.autoMemoryEnabled).toBe(false);
    const all = st.permissions?.allow ?? [];
    // No command; a pre-approved one would run the folder's own code unasked.
    expect(all.filter((a) => a.startsWith("Bash("))).toEqual([]);
    const allow = all.filter((a) => !a.startsWith("Bash(")).sort();
    expect(allow).toEqual([
      "get_cohort_report", "get_dashboard_comparison", "get_dashboard_report", "get_filter_tree",
      "get_filter_tree_markdown", "get_first_time_purchasers_report", "get_paths_report",
      "get_project_context", "list_event_names", "list_project_views", "whoami",
    ].map((t) => `mcp__attribution__${t}`).sort());
    expect(allow.some((a) => /logout|log_report_issue|\*/.test(a))).toBe(false);
    const surface = JSON.parse(readUtf8("scripts/mcp-tool-surface.json")) as { tools: string[] };
    for (const a of allow) expect(surface.tools.includes(a.replace("mcp__attribution__", "")), `${a} not in the tool surface`).toBe(true);
  });

  test("orientation names the brain version from VERSION, or a development copy", () => {
    const o = flat(readUtf8(skillPath("orientation")));
    expect(/Name the brain version/.test(o) && /VERSION file at the folder root/.test(o)).toBe(true);
    expect(/development copy of the brain/.test(o)).toBe(true);
  });
});

// =====================================================================
// R1. No shipped runtime file references an excluded path, unless the line
// marks it "source repository only". Runtime surfaces: every .md and .json in
// the plugin folder and every served document.
// Exempt BY EXACT NAME (never a pattern): README.md, and always-on.md (its source-repository clause names the
// repository's folders, which no customer folder holds).
// =====================================================================

describe("Shipped runtime files never point at an excluded path", () => {
  const EXEMPT_BY_NAME = ["README.md", "always-on.md"];
  // A skill's own scripts/ (the renderer, W2e) is plugin-relative; the repository's scripts are TypeScript.
  const REF = /(?:^|[\s`("'[])((?:eval|ops|docs|codex)\/[\w./-]*|scripts\/[\w./-]*\.ts\b|\.claude-plugin\/[\w./-]*|package\.json|tsconfig\.json|npm run [\w-]+|npx [\w-]+|REAL-RUN-NOTES(?:\.md)?)/g;
  const walk = (d: string, rel = ""): string[] => readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), rel ? `${rel}/${e.name}` : e.name) : [rel ? `${rel}/${e.name}` : e.name]));
  const shipped = [...walk(PLUGIN_DIR), ...walk(SERVED_DIR)];
  const runtime = shipped.filter((f) => /\.(md|json)$/.test(f));

  test("the exemption list is exactly two named files, and each ships", () => {
    expect(EXEMPT_BY_NAME).toEqual(["README.md", "always-on.md"]);
    for (const f of EXEMPT_BY_NAME) expect(shipped.includes(f)).toBe(true);
  });

  test("runtime surfaces are scanned: the skills, the root documents, brains/", () => {
    expect(runtime.some((f) => f.startsWith("skills/"))).toBe(true);
    expect(runtime.some((f) => /^[^/]+\.md$/.test(f) && f !== "README.md")).toBe(true);
    expect(runtime.some((f) => f.startsWith("brains/"))).toBe(true);
  });

  for (const f of runtime.filter((x) => !EXEMPT_BY_NAME.includes(x))) {
    test(`${f}: no dangling reference to an excluded path`, () => {
      const bad: string[] = [];
      for (const line of readFileSync(path.join(REPO_ROOT, brainPath(f)), "utf8").split("\n")) {
        const noUrls = line.replace(/https?:\/\/\S+/g, " ");
        if (/source repository only/i.test(noUrls)) continue;
        for (const m of noUrls.matchAll(REF)) if (!shipped.includes(m[1])) bad.push(m[1]);
      }
      expect(bad, `${f} points at excluded paths`).toEqual([]);
    });
  }
});

// =====================================================================
// R3a/b. App-accurate first contact: app-first connection steps with the
// Terminal variant preserved, VERIFY-IN-APP maintainer flags that never reach
// customer output, the get-started trigger, and the Quickstart tour offer.
// =====================================================================

describe("App-first connection wording and the get-started entry", () => {
  const O = readUtf8(skillPath("orientation"));
  const A1 = O.slice(O.indexOf("### A1."), O.indexOf("### A2."));
  const A2 = O.slice(O.indexOf("### A2."), O.indexOf("### A3."));

  test("A1 narrates the app steps first: + button, Connectors, Attribution, Connect, sign in, Allow", () => {
    const f = flat(A1);
    expect(/app first/i.test(f)).toBe(true);
    expect(/Click the \+ button next to the message box and choose Connectors/.test(f)).toBe(true);
    expect(/Find Attribution MCP and click Connect/.test(f)).toBe(true); // the connector's app name
    expect(/sign in to Attribution and click Allow/.test(f)).toBe(true);
    expect(f.indexOf("Connectors") < f.indexOf("Terminal variant")).toBe(true);
  });

  test("A1 keeps the Terminal /mcp variant as a secondary line", () => {
    expect(/Using Claude Code in a\s+Terminal instead\? Type `\/mcp`, pick \*\*attribution\*\*, choose \*\*Authenticate\*\*/.test(A1)).toBe(true);
  });

  test("every unconfirmed app label carries a VERIFY-IN-APP maintainer flag", () => {
    const flags = [...A1.matchAll(/<!-- VERIFY-IN-APP: ([^>]*)-->/g)].map((m) => m[1]);
    expect(flags.length).toBeGreaterThanOrEqual(3);
    expect(flags.some((x) => /Connectors menu/.test(x))).toBe(true);
    expect(flags.some((x) => /button label/.test(x))).toBe(true);
    expect(flags.some((x) => /approval prompt/.test(x))).toBe(true);
    expect(/<!-- VERIFY-IN-APP: [^>]*Disconnect/.test(A2)).toBe(true);
  });

  test("the flags expect the claude.ai-connector branch and name the swap, in maintainers' words only", () => {
    expect(/Expected live branch: a claude\.ai-level connector/.test(A1)).toBe(true);
    expect(/swap this step to the claude\.ai custom-connector flow\./.test(A1)).toBe(true);
    expect(/owner's mini|pre-authorized/.test(A1)).toBe(false);
  });

  test("the flags are maintainer-only: orientation forbids saying them", () => {
    expect(/VERIFY-IN-APP notes are for maintainers/.test(A1) && /never say them, quote them, or mention/i.test(flat(A1))).toBe(true);
  });

  test("no customer-facing rendering carries a VERIFY-IN-APP flag (goldens, QUICKSTART.md)", () => {
    for (const g of goldenNames()) {
      expect(/VERIFY-IN-APP/.test(readFileSync(path.join(REPO_ROOT, goldenPath(g)), "utf8")), `${g} leaks a maintainer flag`).toBe(false);
    }
    if (existsSync(path.join(REPO_ROOT, "docs/dev/QUICKSTART.md"))) {
      expect(/VERIFY-IN-APP/.test(readUtf8("docs/dev/QUICKSTART.md"))).toBe(false);
    }
  });

  test("the empty-state golden is app-first, keeps the Terminal line, and keeps the trial link byte-for-byte", () => {
    const g = readUtf8(golden("orientation", "empty-state.md"));
    expect(g.indexOf("Connectors") > -1 && g.indexOf("Connectors") < g.indexOf("Terminal")).toBe(true);
    expect(g.includes("https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin")).toBe(true);
  });

  // The folder's own server survives a Settings disconnect.
  test("A2 recovery also signs out the folder's own connection via /mcp, label flagged", () => {
    const f = flat(A2);
    expect(/Sign the folder's own connection out too/.test(f)).toBe(true);
    expect(/disconnect in Settings, then Connectors; then type \/mcp, pick attribution, and choose Clear authentication; then start a new session and connect again/.test(f)).toBe(true);
    expect(/<!-- VERIFY-IN-APP: the \/mcp sign-out label/.test(A2)).toBe(true);
  });

  test("A2 wrong-account recovery has an app path and keeps the Terminal path", () => {
    const f = flat(A2);
    // Three steps; the project binds on the Authorize Claude screen, no browser log-out.
    expect(/Connectors, choose Attribution MCP, and click Disconnect\. 2\. Click Connect, sign in to Attribution if asked, and on the Authorize Claude screen pick the project from the Project list, then Approve\./.test(f)).toBe(true);
    expect(/log out of Attribution in the browser first/i.test(f)).toBe(false);
    expect(/in a Terminal, run \/mcp and re-authenticate/.test(f)).toBe(true);
  });

  // The tour offer moved to the empty-state reply (A1) only; a connected
  // first contact closes on the briefing's single question.
  test("any first message fires the gate; the staged Quickstart tour is offered in the empty state only", () => {
    const f = flat(O);
    const a1 = flat(O.slice(O.indexOf("### A1."), O.indexOf("### A2.")));
    expect(/Want a quick tour of how this works\?/.test(a1) && /in the empty state only/.test(a1)).toBe(true);
    expect(/Any first message fires the gate/.test(f) && /never needs a magic phrase/.test(f)).toBe(true);
    expect(/Want a quick tour of how this works\?/.test(f)).toBe(true);
    // The tour reads the folder's QUICKSTART.md, or the plugin edition in the skill's folder.
    // Plugin only, so the tour reads the plugin edition in the skill's folder.
    expect(/read the Quickstart aloud in stages, one section at a time/.test(f) && /\.\.\/\.\.\/QUICKSTART\.md`? at the plugin's root/.test(f)).toBe(true);
    // 6(e): the description names the first-message phrases in a list, "hi," then "go,".
    expect(/first message - .*"hi," "go,"/.test((O.match(/^description: .*$/m) ?? [""])[0])).toBe(true);
  });

  test("rule 10's trigger is any first message (no magic phrase) and a turn-visible reconnect, in the rules file", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(readUtf8(f));
      expect(/first message, whatever it says/.test(t), `${f}: any-first-message trigger`).toBe(true);
      const rule = t.slice(t.indexOf("10. First-contact gate."), t.indexOf("11. Ask-then-write"));
      expect(rule.length, `${f}: rule located`).toBeGreaterThan(200);
      expect(/get-started request/.test(rule), `${f}: no get-started trigger left in the rule`).toBe(false);
      expect(/or the person tells you they reconnected/.test(t), `${f}: reconnect visible in transcript`).toBe(true);
    }
  });
});

// =====================================================================
// R3c. Negotiation surfacing: the plan is a proposal. The closing line
// invites scope pushback; DF-GRAMMAR states the boundary (approved verbatim
// as a rule: within the framework re-prescribe; looser, the buyer's own call).
// =====================================================================

describe("The plan is a proposal: negotiation within the framework", () => {
  const PROPOSAL = "If you want it narrower or staged, say so - this plan is a proposal.";
  const PLAN_BEARING = [
    skillDir("profit-leak-finder"),
    skillDir("budget-reallocation-grounded"),
    skillDir("cohort-payback-review"),
    skillDir("break-even-payback-by-channel"),
  ];

  test("output-formatting's closing line carries the proposal clause", () => {
    expect(flat(readUtf8(docPath("output-formatting"))).includes(PROPOSAL)).toBe(true);
  });

  for (const d of PLAN_BEARING) {
    test(`${d}: closing line invites pushback; scope changes re-prescribed within the framework`, () => {
      const skill = readUtf8(`${d}/SKILL.md`);
      const of = flat(skill.slice(skill.indexOf("## Output format")));
      expect(of.includes(PROPOSAL), "proposal clause in the offer line").toBe(true);
      expect(/re-prescribe within the framework/i.test(of)).toBe(true);
      expect(/through the same grammar and the same write gate/i.test(of)).toBe(true);
      expect(/outside the framework and record it only as the buyer's own call, never prescribe it/i.test(of)).toBe(true);
    });
  }

  test("DF-GRAMMAR: buyer-revised scope re-prescribed through the same grammar and gate; looser is the buyer's own call", () => {
    const df = readUtf8(docPath("decision-framework"));
    const g = flat(df.slice(df.indexOf("## DF-GRAMMAR"), df.indexOf("## DF-FLOOR")));
    expect(/Buyer-revised scope \(the plan is a proposal\)/.test(g)).toBe(true);
    expect(/Within the framework \(narrower, staged, holdout-for-pause\), the brain revises and re-prescribes through the same grammar and the same write gate/.test(g)).toBe(true);
    expect(/Looser than the evidence supports .* the brain says it is outside the framework and records it only as the buyer's own call, never prescribes it/.test(g)).toBe(true);
    expect(/existing ladder plus the warranty/.test(g)).toBe(true);
  });

});

// =====================================================================
// R2. The plugin Quickstart: one source, the plugin's copy (the folder Quickstart retired with the folder edition, W2e).
// =====================================================================

import { PLUGIN_COPY, pluginQuickstart } from "../scripts/build-quickstart.js";
import { brainPath, docPath, golden, goldenNames, goldenPath, PLUGIN_DIR, pluginSkills, SERVED_DIR, skillDir, skillPath, withTopics } from "../scripts/plugin-paths.js";

describe("The plugin Quickstart", () => {
  test("the plugin's QUICKSTART.md is its source's clean text (run npm run quickstart)", () => {
    expect(readFileSync(PLUGIN_COPY, "utf8")).toBe(pluginQuickstart());
  });
  test("no maintainer or VERIFY flag, comment or screenshot slot reaches the plugin's copy", () => {
    expect(/VERIFY|<!--|\[\[SCREENSHOT/.test(readFileSync(PLUGIN_COPY, "utf8"))).toBe(false);
  });
});


// =====================================================================
// R5. Plugin packaging memo (decision input, not implementation).
// =====================================================================

// =====================================================================
// Rule 15 for the packaging scripts: no home-directory or root-anchored paths,
// no searches; writes confined to dist/, the plugin's QUICKSTART.md, and the capability map and its carriers.
// =====================================================================

describe("Rule 15: the packaging scripts stay inside the repository", () => {
  for (const f of ["scripts/zip-plugin.ts", "scripts/build-quickstart.ts", "scripts/build-capability-map.ts"]) {
    const src = readUtf8(f);
    test(`${f}: no home-directory, root-anchored, shell, or search usage`, () => {
      expect(/homedir|process\.env\.HOME|["'`]~\/|["'`]\/(Users|home|tmp|private|var|Applications)\b/.test(src)).toBe(false);
      expect(/\b(mdfind|locate)\b|["'`]find["'`]|shell:\s*true/.test(src)).toBe(false);
    });
  }

  test("each script writes only inside its own roots", () => {
    const bq = readUtf8("scripts/build-quickstart.ts");
    expect(/writeFileSync\(PLUGIN_COPY, pluginQuickstart\(\)\)/.test(bq) && /path\.join\(DIST, "quickstart-plugin-pdf\.html"\)/.test(bq)).toBe(true);
    expect(/export const ZIP_DIR = path\.join\(REPO_ROOT, "dist", "plugin"\)/.test(readUtf8("scripts/zip-plugin.ts"))).toBe(true);
    expect(/writeFileSync\(MAP_FILE, map\)/.test(readUtf8("scripts/build-capability-map.ts"))).toBe(true);
  });
});

// =====================================================================
// Any first message starts the briefing: no magic phrase,
// the identity line carries the id, the question-led study keeps its
// reserved reads, and one working line precedes the briefing.
// =====================================================================
describe("Any first message starts the briefing", () => {
  const O = readUtf8(skillPath("orientation"));
  const B = readUtf8(skillPath("briefing"));

  test("no customer-facing doc or script tells the customer to type a magic phrase", () => {
    const files = ["docs/dev/DEVELOPING.md", "docs/quickstart/plugin.md", skillPath("orientation"), skillPath("briefing")];
    for (const f of files) {
      const t = flat(readUtf8(f));
      expect(/type "?get started"?|Type "get started"|type get started/i.test(t), `${f}: tells the customer to type get started`).toBe(false);
    }
    expect(/send any message/.test(flat(readUtf8("docs/dev/DEVELOPING.md")))).toBe(true);
    for (const f of ["docs/dev/DEVELOPING.md", "docs/quickstart/plugin.md", "plugin/attribution-brain/QUICKSTART.md"]) {
      expect(flat(readUtf8(f)).includes("Attribution brain, get started"), `${f}: the opening phrase`).toBe(true);
    }
  });

  test("orientation: the identity line is the name with its id; the reply before the yes names no method", () => {
    const a2 = flat(O.slice(O.indexOf("### A2."), O.indexOf("### A3.")).replace(/^> ?/gm, ""));
    // The connection line opens the reply; the question, with the name and id, ends it. Since 6(b2) these are
    // the first-contact gate's words in the rules file, and A2 points there.
    const r10 = flat(readUtf8("plugin/attribution-brain/always-on.md"));
    expect(/Connected to Acme \(project 1234\), signed in as <login>\./.test(r10)).toBe(true);
    expect(/Is Acme \(project 1234\) the account you want to analyze\? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch\./.test(r10)).toBe(true);
    expect(/always the project name with its id/.test(r10)).toBe(true);
    expect(/The reply before the yes is the first-contact gate's \(\.\.\/\.\.\/always-on\.md, The reply before the yes\)/.test(a2)).toBe(true);
    // A2 keeps the two lines as printed text (the owner's ruling, 6(b2)), so they stay guarded where they are kept.
    expect(/Connected to \[project name\] \(project \[id\]\), signed in as \[login\]\./.test(a2)).toBe(true);
    expect(/Is \[project name\] \(project \[id\]\) the account you want to analyze\? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch\./.test(a2)).toBe(true);
    const f = flat(O);
    expect(/it names no view, method, plan, or report, and no analysis skill is read before the yes/.test(f)).toBe(true);
    expect(/If you meant something else, say so and I'll help with that instead, with no briefing\./.test(f)).toBe(true);
    expect(/their first marketing question later in the session gets it/.test(f)).toBe(true);
  });

  test("briefing: priorities 1-6 are reserved; a question's reads fill only what is left", () => {
    const f = flat(B);
    expect(/Priorities 1-6 are reserved: they always run, whatever the first message asked/.test(f)).toBe(true);
    expect(/at most two channel-scoped payback reads/.test(f)).toBe(true);
    expect(/Never trade the pipeline read for a question's reads/.test(f)).toBe(true);
    expect(/The method is chosen after the study, never in the reply before the yes/.test(f)).toBe(true);
  });

  test("briefing: one working line naming the question, then no other text until the briefing", () => {
    const f = flat(B);
    // The question-led ending is the rules file's; the briefing points at it.
    expect(/I'll post the briefing, with your question about <their question, in their words> answered inside it, when it's ready/.test(flat(readFileSync(path.join(REPO_ROOT, "plugin/attribution-brain/always-on.md"), "utf8")))).toBe(true);
    expect(/the line takes the gate's question-led ending, word for word/.test(f)).toBe(true);
    // The progress line's words are the rules file's; the briefing points at them.
    expect(/only the fixed progress line in the first-contact gate's words, singular or plural \(\.\.\/\.\.\/always-on\.md\), no more than one per stretch of tool calls/.test(f)).toBe(true);
    expect(/never machinery talk - skills, rules, reports by name, "reading the brain's \.\.\.", [^-]*- and never anything that pre-states a finding/.test(f)).toBe(true);
    expect(/A read that fails and is retried is disclosed in section 1's audit note, not narrated/.test(f)).toBe(true);
  });

  test("briefing: each skill read once (a Skill-tool load counts); the question's analysis read inside the study only", () => {
    const f = flat(B);
    expect(/a skill already loaded through the Skill tool counts as read/.test(f)).toBe(true);
    expect(/The analysis matching the customer's question is read here, as one of the composed analyses, never before the identity yes/.test(f)).toBe(true);
  });

});
