import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { validateTarget } from "../scripts/validate-plugin.js";
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SYNTHETIC_IDS, checkSkillNames, scanLine } from "../scripts/name-check.js";
import { bannedOnSurface, customerSurface } from "./helpers/jargon.js";
import { brainDocPath, docPath, golden, goldenPath, packageVersion, PLUGIN_DIR as PLUGIN_OUT, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Plugin only, settings in conversation, multi-account. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const FULL_CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
const ORIENTATION = skillPath("orientation");
const SETTINGS = docPath("settings");
const WPR = skillPath("weekly-pacing-review");
const LOCAL_LINE = "Files are built in Claude chat; ask there and I will build it from the same reads.";
const NOT_YET = "Keeping your setup and plan between chats is not available yet.";

function walk(dir: string, rel = ""): string[] {
  return readdirSync(dir).flatMap((e) => {
    const r = rel ? `${rel}/${e}` : e;
    const st = lstatSync(path.join(dir, e));
    return st.isDirectory() ? walk(path.join(dir, e), r) : [r];
  });
}

/** The text a customer can be shown: every shipped source, the plugin's docs, the acceptance script, the goldens. */
function customerFacing(): string[] {
  const roots = ["CLAUDE.md", "docs/dev/DEVELOPING.md", "plugin", "docs/forking-a-brain.md", "docs/quickstart", "docs/acceptance/coldstart-chat.md"];
  const out: string[] = [];
  const go = (rel: string) => {
    const abs = path.join(REPO_ROOT, rel);
    if (statSync(abs).isDirectory()) for (const e of readdirSync(abs)) go(path.join(rel, e));
    else if (/\.(md|json|sh|toml)$/.test(rel)) out.push(rel);
  };
  for (const r of roots) go(r);
  return out;
}

const has = spawnSync("claude", ["--version"], { encoding: "utf8" }).status === 0;
const OUT = PLUGIN_OUT;

describe("Plugin only, in the repository: the marketplace", () => {
  test("one entry, attribution-brain, at the committed plugin folder, with the metadata and no version", () => {
    const m = JSON.parse(read(".claude-plugin/marketplace.json"));
    expect(m.name).toBe("attribution");
    expect(m.plugins).toHaveLength(1);
    const p = m.plugins[0];
    expect(p.name).toBe("attribution-brain");
    expect(p.name).toBe(JSON.parse(read("plugin/attribution-brain/.claude-plugin/plugin.json")).name);
    expect(p.source).toBe("./plugin/attribution-brain");
    expect(p.version, "the version comes from plugin.json only").toBeUndefined();
    expect(p.author.name).toBe("Attribution, Inc."); // the publisher name
    expect(/^[^@\s]+@[^@\s]+\.[a-z]+$/.test(p.author.email)).toBe(true);
    for (const k of ["description", "homepage", "repository", "license"]) expect(typeof p[k], k).toBe("string");
    expect(p.category).toBe("analytics");
    expect(p.keywords).toEqual(["marketing attribution", "ROAS", "ad spend", "profit", "profit leak", "cohort payback", "briefing", "dashboard", "keywords", "Google Ads", "Meta Ads"]);
  });
  test("orientation's VERSION names the version; the zip is HEAD's plugin folder, archived as committed", () => {
    expect(read("plugin/attribution-brain/skills/orientation/VERSION")).toBe(`Attribution brain\nversion: ${packageVersion()}\ncommit: marketplace\n`);
    const zp = read("scripts/zip-plugin.ts");
    expect(zp.includes('execFileSync("git", ["archive", "--format=zip", "-o", zip, `HEAD:${PLUGIN_REL}`], { cwd: REPO_ROOT })')).toBe(true);
    expect(JSON.parse(read("package.json")).scripts["plugin-zip"]).toBe("tsx scripts/zip-plugin.ts");
  });
  test("the plugin folder carries no marketplace file of its own and is tracked", () => {
    expect(existsSync(path.join(OUT, ".claude-plugin/marketplace.json"))).toBe(false);
    expect(spawnSync("git", ["ls-files", "--error-unmatch", "plugin/attribution-brain/.claude-plugin/plugin.json"], { cwd: REPO_ROOT }).status).toBe(0);
    // GitHub's archive download honors export-ignore, which would strip the marketplace and the plugin for claude.ai,
    // so there is no .gitattributes at all.
    expect(existsSync(path.join(REPO_ROOT, ".gitattributes"))).toBe(false);
  });
  test("CI validates both manifests", () => {
    const ci = read(".github/workflows/ci.yml");
    expect(ci.includes("npm run validate-plugin")).toBe(true);
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts["validate-plugin"]).toBe("tsx scripts/validate-plugin.ts");
    const v = read("scripts/validate-plugin.ts");
    expect(v.includes(`"--strict"`) && v.includes(`[".", "plugin/attribution-brain"]`)).toBe(true);
  });
  test.skipIf(!has)("claude plugin validate --strict passes on the repository (the marketplace) and on the committed plugin", () => {
    for (const target of [REPO_ROOT, PLUGIN_OUT]) {
      const v = validateTarget(target); // the strict run, with its one tolerated warning (scripts/validate-plugin.ts)
      expect(v.ok, v.out).toBe(true);
    }
  }, 300000);
  test("the README and the plugin README give the Claude Code install lines above the zip upload steps", () => {
    for (const f of ["docs/dev/DEVELOPING.md"]) { // the customer READMEs carry claude.ai chat only
      const t = read(f);
      const add = t.indexOf("claude plugin marketplace add attribution/brain");
      const inst = t.indexOf("claude plugin install attribution-brain@attribution");
      const upload = t.indexOf("**Upload plugin**");
      expect(add > 0 && inst > add && upload > inst, f).toBe(true);
    }
    expect(read("plugin/attribution-brain/README.md").includes("/plugin marketplace add")).toBe(false); // claude.ai chat only
  });
});

describe("No folder setup on the customer surface; the dev harness; the close-out; the Perl items retired", () => {
  test("no customer-facing text names the folder setup or the folder route", () => {
    for (const f of customerFacing()) {
      const t = flat(noComments(read(f)));
      expect(/available in the folder setup|the folder route|Set up the folder|full folder setup|folder setup ships/i.test(t), f).toBe(false);
    }
  });
  test("the save line is 'not available yet'; C8's PASS may name the Project path", () => {
    for (const f of ["plugin/attribution-brain/always-on.md", skillPath("briefing"), ORIENTATION, docPath("state")]) {
      expect(flat(read(f)).includes(NOT_YET), f).toBe(true);
    }
    expect(flat(read("docs/acceptance/coldstart-chat.md")).includes('is not available yet." (it may name the Project path, which the opening now names')).toBe(true);
  });
  test("the folder edition is retired: no folder Quickstart or folder cold-start script", () => {
    for (const f of ["QUICKSTART.md", "docs/quickstart/quickstart.src.md", "ops/coldstart-test.md", "docs/dev/quickstart.src.md", "docs/dev/QUICKSTART.md", "docs/dev/coldstart-test.md", "scripts/make-package.ts"]) expect(existsSync(path.join(REPO_ROOT, f)), f).toBe(false);
  });
  test("the plugin Quickstart has no folder section; the tour reads only the plugin edition", () => {
    const q = read("docs/quickstart/plugin.md");
    expect(/Claude Code|Cowork/.test(q)).toBe(false); // no other surface; the local-surface line stays
    expect(flat(q).includes("Outside Claude chat the brain will tell you pages are built in Claude chat.")).toBe(true);
    const o = flat(read(ORIENTATION));
    expect(/\.\.\/\.\.\/QUICKSTART\.md at the plugin's root \(the "Add the plugin" edition, which carries the chat tour\)/.test(o)).toBe(true);
    expect(/at the folder root in the folder setup/.test(o)).toBe(false);
  });
  test("npm run check is the lint, the type check, the tests and the name check", () => {
    expect(JSON.parse(read("package.json")).scripts.check).toBe("npm run lint && npm run typecheck && npm test && npm run name-check");
  });
  test("the Perl renderer is gone", () => {
    expect(existsSync(path.join(REPO_ROOT, "shared/visual-exports/render.pl"))).toBe(false);
  });
});

describe("No on-device language: the surface rule", () => {
  for (const f of FULL_CARRIERS) {
    test(`${f}: rule 1 carries the surface rule`, () => {
      const t = flat(read(f));
      expect(/only inside the cloud container/i.test(t), "cloud only").toBe(true);
      expect(/calculator: none \(local surface\)/.test(t), "the audit wording").toBe(true);
      expect(/python3, then perl, then node/.test(t), "the cloud probe order").toBe(true);
      expect(/no code tool on this computer/.test(t), "the on-device line is gone").toBe(false);
    });
    test(`${f}: rule 11 carries the local page line`, () => {
      expect(flat(read(f)).includes(LOCAL_LINE)).toBe(true);
    });
  }
  test("orientation decides cloud or local without a command, local when unsure, and probes only in the cloud", () => {
    const o = flat(read(ORIENTATION));
    expect(/Cloud or local( \([^)]*\))?\. Decided in the same way, from what the session already shows/.test(o)).toBe(true);
    expect(/never by running a command/.test(o) && /When unsure, it is local\./.test(o)).toBe(true);
    expect(/In the cloud container only\. On a local surface there is no probe/.test(o)).toBe(true);
    expect(/perl -e 'print "perl\\n"' 2>\/dev\/null \|\| python3/.test(read(ORIENTATION)), "the perl-first probe is gone").toBe(false);
    expect(/install Python|python\.org/i.test(o), "no install step").toBe(false);
  });
  test("the file skills carry the one line, a page is built on every surface; no-math names the audit wording", () => {
    for (const f of [skillPath("recap"), skillPath("handoff-list"), skillPath("mmm-export"), WPR]) {
      expect(flat(read(f)).includes(LOCAL_LINE), f).toBe(true);
    }
    // A page is no file: the renderer's tool draws it and the app shows it, so no surface refuses one.
    for (const f of [skillPath("dashboard"), docPath("visual-exports")]) {
      expect(flat(read(f)).includes(LOCAL_LINE), f).toBe(false);
      expect(/On every surface\./.test(flat(read(f))), f).toBe(true);
    }
    expect(/Whether a page is shown depends on the app, never on the surface: the first line of the tool's result says it/.test(flat(read(docPath("visual-exports"))))).toBe(true);
    expect(/a page is no file \(the renderer's tool draws it and the app shows it, on any surface\)/.test(flat(read(docPath("always-on"))))).toBe(true);
    expect(flat(read(docPath("no-math-discipline"))).includes('"calculator: none (local surface)"')).toBe(true);
    expect(read(skillPath("briefing")).includes("Calculations: <runtime from the probe | calculator: none (local surface)>")).toBe(true);
  });
  test("golden, the local file request: served figures, the share not calculated, no interpreter, the one line", () => {
    const g = read(golden("orientation", "local-surface.file-request.md"));
    expect(/calculator: none \(local surface\)/.test(g) && /surface: Claude Code \(local\)/.test(g)).toBe(true);
    expect(/share of your total spend:\*\* not calculated/.test(g)).toBe(true);
    expect(/calculations: (python3|perl|node)/.test(g)).toBe(false);
    const p2 = g.slice(g.indexOf("## Part 2"));
    expect(p2.trimEnd().endsWith(LOCAL_LINE)).toBe(true);
    expect(bannedOnSurface(g)).toEqual([]);
  });
});

describe("The settings list", () => {
  const S = read(SETTINGS);
  const rows = [...S.matchAll(/^\| `([a-z_]+)` \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)].map((m) => ({ key: m[1], label: m[2].trim(), generic: m[3].trim(), validation: m[4].trim(), field: m[5].trim() }));
  const keys = new Set(rows.map((r) => r.key));
  test("every item the owner named is keyed, labeled, defaulted, validated and mapped", () => {
    for (const k of ["revenue_setting", "settling_horizon_days", "paid_return_target", "verdict_min_spend", "review_line", "cut_candidate_line",
      "tracking_alert_line", "summary_channels", "order_type_lines", "leads_lines", "step_cap", "test_window_days", "ai_engines",
      "deal_count_floor", "opportunity_event", "won_event"]) expect(keys.has(k), k).toBe(true);
    for (const r of rows) for (const v of [r.label, r.generic, r.validation, r.field]) expect(v.length, `${r.key}`).toBeGreaterThan(1);
  });
  test("each mapped setup-file field exists in a brain template, with the generic value the list states", () => {
    const dtc = read(brainDocPath("dtc-ecommerce", "brain-config.md"));
    const b2b = read(brainDocPath("b2b-enterprise-slg", "brain-config.md"));
    for (const [field, re] of [["conversion_settling_days", /conversion_settling_days:\s+`7`/], ["unknown_source_alert_share", /unknown_source_alert_share: `0\.25`/],
      ["max_spend_shift_per_period", /max_spend_shift_per_period: `25%`/], ["materiality_floor", /materiality_floor:\s+`\$25`/],
      ["fix_loss_threshold", /fix_loss_threshold:\s+`-\$100/], ["kill_loss_threshold", /kill_loss_threshold:\s+`-\$500/], ["blanket_roas", /blanket_roas:\s+`2\.5`/]] as const) {
      expect(re.test(dtc), field).toBe(true);
    }
    for (const re of [/sales_cycle_days:\s+`90`/, /deal_count_materiality_floor: `3`/, /zero_segment_test_spend_floor: `\$5,000`/]) expect(re.test(b2b), String(re)).toBe(true);
  });
  test("the revenue setting is not settable; the keys never reach the surface", () => {
    expect(/\| `revenue_setting` \|[^\n]*not settable/.test(S)).toBe(true);
    for (const g of ["settings.in-conversation.md", "settings.scheduled-clause.md", "settings.mismatched-block.md"]) {
      const surf = customerSurface(read(goldenPath(g)));
      for (const k of keys) expect(surf.includes(k), `${g}: ${k}`).toBe(false);
      expect(bannedOnSurface(read(goldenPath(g))), g).toEqual([]);
    }
  });
  test("the settings doc carries the list and the rules", () => {
    expect(/^# Settings in conversation$/m.test(S) && /^## 1\. The settings list$/m.test(S) && /^## 2\. Setting by saying so$/m.test(S)).toBe(true);
    expect(/A value the customer set reads "\(yours\)"; a value they did not set\s+reads "\(generic\)"/.test(S)).toBe(true);
  });
});

describe("Setting by saying so: the read-back block", () => {
  const G = read(golden("briefing", "settings.in-conversation.md"));
  const block = (t: string) => (t.match(/Your settings for Acme \(project 1234\):\n((?:- .+\n)+)/) ?? ["", ""])[1].trim().split("\n");
  const DTC_LABELS = ["revenue setting", "settling horizon", "goal", "paid return target", "line targets", "verdict minimum spend", "review line", "cut-candidate line",
    "tracking alert line", "summary channels", "order-type lines", "leads or awareness lines", "step cap", "test window", "AI assistant names"];
  test("the block lists every item in the list's order, each yours or generic", () => {
    for (const part of [1, 2]) {
      const t = G.slice(G.indexOf(`## Part ${part}`), G.indexOf(`## Part ${part + 1}`));
      const lines = block(t);
      expect(lines.map((l) => l.slice(2, l.indexOf(":")))).toEqual(DTC_LABELS);
      for (const l of lines.slice(1)) expect(/\((yours|generic)\)$/.test(l), l).toBe(true);
      expect(lines[0].endsWith("(set in Attribution)")).toBe(true);
    }
  });
  test("mid-briefing: beat 2 opens with the block under its label, then 'Because of your reply:'", () => {
    const p1 = G.slice(G.indexOf("## Part 1"), G.indexOf("## Part 2"));
    const label = p1.indexOf("**Analysis: your marketing briefing for Acme (project 1234), continued**");
    const b = p1.indexOf("Your settings for Acme (project 1234):");
    const because = p1.indexOf("Because of your reply: your 3x target replaces the generic 2.5x");
    expect(label > 0 && b > label && because > b).toBe(true);
    expect(/paid return target 3x \(yours\)/.test(p1)).toBe(true);
  });
  test("after the plan: the block, then the plan re-stated on the new value, nothing written", () => {
    const p2 = G.slice(G.indexOf("## Part 2"), G.indexOf("## Part 3"));
    expect(p2.indexOf("Your plan, on the new setting:") > p2.indexOf("Your settings for")).toBe(true);
    expect(/\*\*Changed: item 3\.\*\*/.test(p2) && /\*\*Unchanged:\*\*/.test(p2) && /Nothing is written\./.test(p2)).toBe(true);
    expect(/order-type lines: Draft Orders are orders \(yours\)/.test(p2)).toBe(true);
  });
  test("an invalid value: one line with the allowed range; nothing changes", () => {
    const p3 = noComments(G.slice(G.indexOf("## Part 3")));
    const reply = p3.slice(p3.indexOf("**Brain:**") + 10).trim();
    expect(reply).toBe("I can't use 300x as your paid return target: it takes a number from 0.1x to 20x. Your target stays 3x (yours).");
  });
  test("the briefing, orientation and the settings doc carry the rules", () => {
    const b = flat(read(skillPath("briefing")));
    expect(/A reply that sets a setting \("my target is 3x"/.test(b) && /every audit line that cites one carries "\(yours\)" or "\(generic\)"/.test(b)).toBe(true);
    expect(/### A7\. Settings said in conversation\n/.test(read(ORIENTATION))).toBe(true); // 5(b): A7 is the clause's home, so its heading cites no rule
    const s = flat(read(SETTINGS));
    expect(/An invalid value gets one line and changes nothing/.test(s) && /A change after the plan\./.test(s) && /A change mid-briefing\./.test(s)).toBe(true);
  });
});

describe("Settings in the scheduled-task prompts", () => {
  const G = read(golden("orientation", "settings.scheduled-clause.md"));
  const CLAUSE = "For Acme (project 1234); settings: target 3x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.";
  test("the prompt carries the clause after the binding, only the items set", () => {
    const p1 = G.slice(G.indexOf("## Part 1"), G.indexOf("## Part 2"));
    expect(p1.includes(`> ${CLAUSE}`)).toBe(true);
    expect(/generic/.test(CLAUSE)).toBe(false);
    expect(flat(read(WPR)).includes("the prompt carries the settings clause after the binding, only the items they set, never a generic value")).toBe(true);
  });
  test("the run reads its clause; its audit line says settings: from the task prompt", () => {
    const p2 = G.slice(G.indexOf("## Part 2"), G.indexOf("## Part 3"));
    expect(p2.includes(`**First message (the scheduled task's prompt):** ${CLAUSE}`)).toBe(true);
    expect(/settings: from the task prompt/.test(p2)).toBe(true);
    expect(/Connected to \*\*Acme \(project 1234\)\*\*, the account named in this scheduled task\./.test(p2)).toBe(true);
    const last = p2.trimEnd().split("\n").pop()!;
    expect(last.startsWith("Acme morning check:") && last.length < 200).toBe(true);
  });
  test("a change offers, in one line naming it and the tasks, the update; the yes rewrites only the clause", () => {
    const p3 = G.slice(G.indexOf("## Part 3"));
    expect(p3.includes("Shall I update the morning check and the weekly briefing to use 2.8x?")).toBe(true);
    expect(/their prompts now say target 2\.8x, and nothing else in either task changed\./.test(p3)).toBe(true);
    expect(/5\. \*\*A setting changed in a later chat\.\*\*/.test(read(WPR))).toBe(true);
  });
  test("rule 10: the binding and the settings clause are the two things a scheduled run takes from its prompt", () => {
    for (const f of FULL_CARRIERS) expect(/the binding and the settings clause are the two things a scheduled run takes from its prompt/i.test(flat(read(f))), f).toBe(true);
    // Orientation points at the rules file, which carries the clause's form.
    expect(/a scheduled run: its binding, its settings clause \(\.\.\/\.\.\/settings\.md, section 3\)/.test(flat(read(ORIENTATION)))).toBe(true);
    expect(/with a settings clause, "For Acme \(project 1234\); settings: target 3x\. Morning check: \.\.\."\)/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
  });
});

describe("The Claude Project route; the vendor store keeps the block", () => {
  test("rule 10 in the rules file: adopt a matching block, say so, nothing searched for", () => {
    for (const f of FULL_CARRIERS) {
      const t = flat(read(f));
      expect(/Your settings for <account> \(project <id>\)/.test(t), f).toBe(true);
      expect(/Using your settings for Acme \(project 1234\) from this Project/.test(t), f).toBe(true);
      expect(/nothing is searched\s+for/i.test(t), f).toBe(true);
    }
  });
  test("golden: the matching block's line before the yes; the no-block line", () => {
    const g = read(golden("orientation", "settings.mismatched-block.md"));
    const p1 = g.slice(g.indexOf("## Part 1"), g.indexOf("## Part 2"));
    expect(p1.includes("Using your settings for **Acme (project 1234)** from this Project.")).toBe(true);
    const p3 = g.slice(g.indexOf("## Part 3"));
    expect(p3.includes("No saved settings in this chat, so I'm using generic starting values; tell me any of yours and I'll use them.")).toBe(true);
  });
  test("the Quickstart's section 3 is final; the rendered plugin Quickstart carries no flag", () => {
    const q = read("docs/quickstart/plugin.md");
    // The first setup step is the Project, and the file-adding step is deleted, not softened.
    expect(/^## 2\. Make a Claude Project for your account$/m.test(q)).toBe(true);
    expect(/add the two files the brain gives|Keep your settings and plan/.test(q)).toBe(false);
    expect(/VERIFY-IN-APP: the owner tests this route live before this text is final/.test(q)).toBe(false);
    expect(/VERIFY-IN-APP/.test(read("plugin/attribution-brain/QUICKSTART.md"))).toBe(false);
  });
  test("the state interface keeps the block as the one format, for the vendor backend too", () => {
    const s = flat(read(docPath("state")));
    expect(/The settings block \(\.\.\/\.\.\/settings\.md\) is the one format/.test(s)).toBe(true);
    expect(/a vendor backend, when one ships, stores this same block/.test(s)).toBe(true);
    expect(/the block stays the one format/.test(flat(read(SETTINGS)))).toBe(true);
  });
});

describe("Multi-account: one account at a time", () => {
  test("a block for another project id: said, asked, nothing read before the yes", () => {
    const g = read(golden("orientation", "settings.mismatched-block.md"));
    const p2 = noComments(g.slice(g.indexOf("## Part 2"), g.indexOf("## Part 3")));
    expect(p2.includes("Your settings in this chat are for **Acme (project 1234)**, but Attribution is connected as **Beta Goods (project 5678)**. I won't use them for Beta Goods.")).toBe(true);
    // The question ends the reply, with the live name and id.
    expect(p2.trimEnd().endsWith("Is **Beta Goods (project 5678)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.")).toBe(true);
    expect(/Using your settings/.test(p2)).toBe(false);
    expect(/\[R\d+\]/.test(p2)).toBe(false);
  });
  test("the rules file: keyed by project id, never applied to another, never a silent switch", () => {
    for (const f of FULL_CARRIERS) {
      const t = flat(read(f));
      expect(/never applied to another project|never applied/i.test(t) && /never switching silently/.test(t), f).toBe(true);
    }
  });
  test("orientation's one line for people with several accounts", () => {
    expect(flat(read(ORIENTATION)).includes("If you work on several accounts, make one Claude Project per account, each with its own settings file, plan file and scheduled tasks.")).toBe(true);
  });
});

describe("The file count", () => {
  test("the file count stays under the 512 cap", () => {
    expect(walk(OUT).length).toBeLessThan(512);
  });
});

describe("The name check", () => {
  test("skill names are unique and match their folders, in the sources and both copies", () => {
    expect(checkSkillNames()).toEqual([]);
  });
  test("it refuses a real report link, a non-synthetic project id and a listed name; it passes the synthetic ones", () => {
    // The refused fixtures are assembled at run time, so this file never trips the check it tests.
    const fakeId = ["48", "151"].join("");
    const otherId = ["43", "21"].join("");
    const realLink = "https://dashboard." + "attributionapp.com/reports/poll/8f2c1a9e";
    const real = { names: ["Zeta Widgets"], ids: [fakeId] };
    expect(scanLine("Connected to **Acme (project 1234)**.", real)).toEqual([]);
    expect(scanLine("[Open](https://dashboard.attributionapp.com/reports/poll/example-0201)", real)).toEqual([]);
    expect(scanLine("https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin", real)).toEqual([]);
    expect(scanLine(`Connected to Zeta Widgets (project ${fakeId})`, real).length).toBe(3);
    expect(scanLine(`(project ${otherId})`, real)).toHaveLength(1);
    expect(scanLine(realLink, real)).toHaveLength(1);
    expect([...SYNTHETIC_IDS].sort()).toEqual(["1234", "5678", "9999"]);
  });
  test("it is wired into the close-out", () => {
    expect(JSON.parse(read("package.json")).scripts["name-check"]).toBe("tsx scripts/name-check.ts");
    expect(/^\/name-check\.local\.txt$/m.test(read(".gitignore"))).toBe(true);
  });
});

describe("Version", () => {
  test("the plugin manifest and the lock file carry the package version", () => {
    const v = packageVersion();
    expect(JSON.parse(read("plugin/attribution-brain/.claude-plugin/plugin.json")).version).toBe(v);
    expect(JSON.parse(read("package-lock.json")).version).toBe(v);
  });
});
