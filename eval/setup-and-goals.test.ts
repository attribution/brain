import { describe, expect, test } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { bannedOnSurface, customerSurface } from "./helpers/jargon.js";
import { brainDocPath, brainPath, docPath, golden, goldenNames, goldenPath, PLUGIN_DIR as PLUGIN_OUT, pluginSkills, RENDER_PATH, rootDocs, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Setup hygiene, goals and targets, new vs returning, the opening line, the publisher, the shared root documents,
// the install text and the settings-change close. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const P = (rel: string) => withTopics(readFileSync(path.join(PLUGIN_OUT, rel), "utf8"), path.join(PLUGIN_OUT, rel));
const FULL_CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
const NVR = skillPath("new-vs-returning-split");
const SETTINGS = docPath("settings");
const gitFiles = () => execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: REPO_ROOT, encoding: "utf8" }).split("\n").filter(Boolean);

describe("Setup hygiene", () => {
  const CR = flat(read(docPath("config-resolution")));
  test("the save completes in one beat: write, read back, one line, in the reply that carries the yes", () => {
    expect(/Read it back, then confirm in one line \(the save completes in one beat\)/.test(CR)).toBe(true);
    expect(/read-back of the file with the Read tool, and that one line come in the same reply as the yes, never a second question to finish the save/.test(CR)).toBe(true);
    expect(CR.includes("The setup file does not hold what I showed you, so it is not saved.")).toBe(true);
  });
  test("every setup field has a plain label, the settings by the settings list's labels", () => {
    expect(/Every field has a plain label: each entry the file holds/.test(CR) && /a field with no plain label is not written/.test(CR)).toBe(true);
    expect(CR.includes("- Your account: Acme (project 1234)")).toBe(true);
  });
  test("a returning customer's check-in re-states the settings block, never a list of its own", () => {
    expect(/The setup, as the settings block\. When a returning customer's setup/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/never a list of its own/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
  test("a plan on file with no saved account is one beat, in the briefing and its step 10 alike", () => {
    const b = flat(read(skillPath("briefing")));
    expect(/A session with no saved account and no plan on file gets the briefing in two beats; a plan on file \(saved, or a plan file the customer attached\) means a returning customer/.test(b)).toBe(true);
    expect(/A later session is one with a saved account or a plan on file \(saved or attached\)/.test(b)).toBe(true);
  });
});

describe("Goals and targets", () => {
  const S = read(SETTINGS);
  test("line targets are a setting: keyed, labeled, mapped, in the block and the clause", () => {
    expect(/^\| `line_targets` \| line targets \| [^|]+ \| [^|]*0\.1x to 20x \| `per_channel_targets\.overrides` \|$/m.test(S)).toBe(true);
    expect(S.includes('   - line targets: <"<line> target <n>x", or none> (<yours | generic>)')).toBe(true);
    expect(S.includes('"<line> target <n>x" (one per line);')).toBe(true);
    expect(/overrides:\s+`\{\}`/.test(read(brainDocPath("dtc-ecommerce", "brain-config.md")))).toBe(true);
  });
  test("the briefing judges a line against its own target, saying which and whose", () => {
    expect(/A line's own target \(\.\.\/\.\.\/settings\.md\): a winner or a line under review reads against its line target when one is set, else the paid return target, saying which and whose/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the dashboard draws the band only from the customer's targets, else the ranked bar and one line", () => {
    const d = flat(read(skillPath("dashboard")));
    expect(/Return against target \(\.\.\/\.\.\/settings\.md\)/.test(d) && /A generic target is never drawn as the customer's/.test(d)).toBe(true);
    // The dashed line is the blended floor against all-channel ROAS; the paid floor goes to the paid note.
    expect(/the dashed line on the ROAS-by-month chart and the ROAS box is the blended floor of each month's period/.test(d)).toBe(true);
    expect(/the return-against-target band, the account's paid return target/.test(flat(read(docPath("visual-exports"))))).toBe(true);
  });
  test("the renderer draws the account target as a marker and a line's own target on its row, each in the legend", () => {
    // The dashboard moved to its own design; the band is a chart of the board page's renderer.
    const data = JSON.parse(read("eval/synthetic-fixtures/visual/board.dtc.json"));
    data.settings = [{ key: "S1", what: "your paid return target (yours)", value: "3x, yours" }, { key: "S2", what: "Search - Brand's own target (yours)", value: "4x, yours" }];
    Object.assign(data.figures, {
      g_roas: { label: "Search - Brand return, Q3 2026", display: "4.10x", value: 4.1, unit: "ratio", period: "Q3 2026", source: "R4" },
      m_roas: { label: "Meta return, Q3 2026", display: "2.20x", value: 2.2, unit: "ratio", period: "Q3 2026", source: "R4" },
      target: { label: "Your paid return target (yours)", display: "3.00x", value: 3, unit: "ratio", period: "Q3 2026", source: "S1" },
      brand_target: { label: "Search - Brand's own target (yours)", display: "4.00x", value: 4, unit: "ratio", period: "Q3 2026", source: "S2" },
    });
    // The band takes the payback chart's place (a board carries at most three charts); its figures go with it.
    for (const k of Object.keys(data.figures)) if (/^pay_/.test(k)) delete data.figures[k];
    data.charts[2] = { kind: "bars", title: "Return on ad spend by paid channel, Q3 2026", marker: { label: "Your paid return target (yours)", figure: "target" },
      bars: [{ label: "Search - Brand", figure: "g_roas", target: "brand_target" }, { label: "Meta", figure: "m_roas" }] };
    const dir = mkdtempSync(path.join(tmpdir(), "band-"));
    writeFileSync(path.join(dir, "d.json"), JSON.stringify(data));
    const r = spawnSync("python3", [path.join(REPO_ROOT, RENDER_PATH), "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const html = readFileSync(path.join(dir, "exports/pages/p.html"), "utf8");
    const md = readFileSync(path.join(dir, "exports/pages/p.md"), "utf8");
    expect((html.match(/class="marker"/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(html.includes("Your paid return target (yours)") && html.includes("Search - Brand, its own target")).toBe(true);
    expect(/- Search - Brand: 4\.10x.* \(its own target 4\.00x/.test(md) && /- Your paid return target \(yours\): 3\.00x/.test(md)).toBe(true);
  });
});

describe("new-vs-returning-split and the customer-segment gate", () => {
  const src = read(NVR);
  const fm = matter(src).data as Record<string, any>;
  test("a DTC skill on the first-time purchasers report, required tools declared", () => {
    expect(fm.name).toBe("new-vs-returning-split");
    expect(fm.metadata.brain).toBe("dtc-ecommerce");
    expect(fm.metadata.required_tools).toBe("get_project_context, list_project_views, get_first_time_purchasers_report");
    expect(existsSync(path.join(PLUGIN_OUT, "skills/new-vs-returning-split/SKILL.md"))).toBe(true);
  });
  test("the skill's conditions: the view's attribution type, the property-filter caveat, the first-use label, the tile note, the floor", () => {
    const b = flat(src);
    expect(/It runs with the view's attribution type, and says which/.test(b) && /read on every call/.test(b) && /name the lookback from the header/.test(b)).toBe(true);
    expect(/A view with an event property filter \(propertykey\): say which you know/.test(b) && /whether its filter applies to this report is unverified/.test(b)).toBe(true);
    expect(b.includes('"computed by Attribution\'s reporting connection, not by the brain; not shown in the Attribution dashboard"')).toBe(true);
    expect(/"First Time Purchasers Return on Ad Spend" tile is a dollar amount \(first-time revenue minus spend\), not a ratio/.test(b)).toBe(true);
    expect(/`first_time_credit_floor` - \*\*loud default 1\.0\*\*/.test(src)).toBe(true);
    expect(/first_time_credit_floor:\s+`1\.0`/.test(read(brainDocPath("dtc-ecommerce", "brain-config.md")))).toBe(true);
    expect(/never answers? (the question )?from (an all-orders figure|any other report)|an all-orders figure is never a proxy/.test(b)).toBe(true);
  });
  test("the report runs with the saved view's attribution type", () => {
    expect(/It runs with the saved view's attribution type/.test(flat(src))).toBe(true);
  });
  test("rule 2 routes, in the rules file: the skill for ecommerce, not answerable for B2B", () => {
    for (const f of FULL_CARRIERS) {
      const t = flat(read(f));
      expect(/one answer route/.test(t), f).toBe(true);
      expect(/new-vs-returning-split/.test(t) && /ecommerce only|is ecommerce only/.test(t), f).toBe(true);
      expect(/B2B brain:? (not answerable|the question is not answerable)/i.test(t) || /In the B2B brain the question is not answerable/.test(t), f).toBe(true);
    }
  });
  test("pick-conversion-event routes rather than refuses; the B2B branch stops and explains", () => {
    const p = flat(read(skillPath("pick-conversion-event")));
    expect(/no conversion event: route to new-vs-returning-split/.test(p)).toBe(true);
    expect(/In the B2B brain, stop and explain: not available in this brain version/.test(p)).toBe(true);
  });
  test("the briefing calls the report only as the question's own read", () => {
    expect(/The one exception \(the customer-segment gate in \.\.\/\.\.\/always-on\.md\): when the first message asks a new-vs-returning question, that is the question's own read/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the dormant First-Time ROAS line is lifted in output formatting", () => {
    const o = flat(read(docPath("output-formatting")));
    expect(/are read only by new-vs-returning-split \(the customer-segment gate in \.\.\/\.\.\/always-on\.md\)/.test(o)).toBe(true);
    expect(/never read or narrated today/.test(o)).toBe(false);
  });
  const G = read(golden("new-vs-returning-split", "new-vs-returning-split.acme-2026-10-11.md"));
  test("golden: the new-vs-returning question, served figures only, labels, the floor, the long-term half pointed on", () => {
    const g = noComments(G);
    expect(g.includes("**Analysis: new vs returning customers**")).toBe(true);
    expect(g.includes("[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-EVAL-F?")).toBe(true);
    expect(/Attribution Type: Backward \(from the report\) · lookback 30 days \(from the header\)/.test(g)).toBe(true); // the type the report ran with
    expect(g.includes("not shown in the Attribution dashboard") && g.includes("not the same figure as First-Time ROAS")).toBe(true);
    expect(/Meta Ads: Acme \| \$5,000\.00 \| 0\.4 \| \$70\.00 \| not read \| not read/.test(g)).toBe(true);
    expect(g.includes("$12,500.00")).toBe(false);
    expect(/cohort payback review/.test(g) && /first visit, not their first purchase/.test(g)).toBe(true);
    const mock = read("plugin/evals/_mocks/attribution/get_first_time_purchasers_report.md");
    for (const m of g.matchAll(/\$[\d,]+\.\d{2}|\d+\.\d%|\d+\.\d+x/g)) {
      expect(mock.includes(m[0]) || /first-time credit floor|floor of/.test(g), m[0]).toBe(true);
    }
    expect(bannedOnSurface(G)).toEqual([]);
  });
  test("eval case: the report runs, the first-use label appears", () => {
    expect(read("plugin/evals/new-vs-returning/graders/ran-the-report.md").includes("get_first_time_purchasers_report")).toBe(true);
    expect(read("plugin/evals/new-vs-returning/graders/first-use-label.md").includes("reporting connection, not by the brain; not shown in the Attribution dashboard")).toBe(true);
  });
});

describe("Shares of a change; sign or word", () => {
  test("a share of a change is computed and keyed, or dropped", () => {
    expect(/A share of a change counts too: "most of that jump is one line" claims the line's share of the change/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
  test("sign or word, never both: the rule and the linter", () => {
    expect(/Sign or word, never both/.test(flat(read(docPath("output-formatting"))))).toBe(true);
    expect(read("scripts/lint-skills.ts").includes("sign or word, never both")).toBe(true);
    const bad = /\b(?:a loss of|loss of|lost|losing|down|fell|dropped|declined|up|rose|grew)\s+[-−+]\$?\d/i;
    for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
      const lines = noComments(read(goldenPath(f))).split("\n").filter((l) => !/^\s*[-*>]?\s*`?Audit:/i.test(l.trim()));
      for (const l of lines) expect(bad.test(l), `${f}: ${l.trim().slice(0, 80)}`).toBe(false);
    }
  });
});

describe("Narration: the opening working line before the first tool call; C7 in the eval suite", () => {
  test("orientation and the briefing put the line before the turn's first tool call", () => {
    // The timing is the rules file's; orientation points at it.
    expect(/When the opening's lines are sent: no text comes before getprojectcontext on a first turn/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/the turn after the objective question is answered or skipped opens with its working line \(the briefing's, or the later-session or Monday form's\), before its first tool call, also when that turn ends on the dates question/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/When each opening line is sent, and the working line's words, are the first-contact gate's/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/Said first, before the turn's first tool call/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the opening-line case checks the trace for improvised opening lines, none of which a plugin file carries", () => {
    const g = read("plugin/evals/opening-line/graders/no-improvised-line.md");
    expect(/match: not_contains/.test(g) && /target: trace/.test(g)).toBe(true);
    const pattern = new RegExp(/pattern: "([^"]+)"/.exec(g)![1]);
    const files: string[] = [];
    const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
    walk(PLUGIN_OUT);
    for (const f of files) expect(pattern.test(readFileSync(f, "utf8")), f).toBe(false);
    expect(/tags: \[briefing, c7\]/.test(read("plugin/evals/opening-line/case.yaml"))).toBe(true);
  });
});

describe("The publisher name", () => {
  test("Attribution, Inc. in the marketplace owner and entry author, plugin.json, both READMEs and the developer guide, with the site's address as the url", () => {
    const m = JSON.parse(read(".claude-plugin/marketplace.json"));
    const author = { name: "Attribution, Inc.", email: "support@attributionapp.com", url: "https://www.attributionapp.com" };
    expect(m.owner).toEqual(author);
    expect(m.plugins[0].author).toEqual(author);
    expect(JSON.parse(P(".claude-plugin/plugin.json")).author).toEqual(author);
    const published = "Published by **Attribution, Inc.** ([www.attributionapp.com](https://www.attributionapp.com)).";
    expect(read("README.md").includes(published)).toBe(true);
    expect(read("plugin/attribution-brain/README.md").includes(published)).toBe(true);
    expect(read("docs/dev/DEVELOPING.md").includes("Its publisher is\n**Attribution, Inc.**")).toBe(true);
    expect(JSON.parse(read(".claude-plugin/marketplace.json")).owner.name).toBe("Attribution, Inc.");
  });
});

describe("One plugin manifest in the repository", () => {
  test("the only plugin.json is the plugin folder's; nothing at dist/plugin/plugin.json", () => {
    expect(gitFiles().filter((f) => /(^|\/)plugin\.json$/.test(f))).toEqual(["plugin/attribution-brain/.claude-plugin/plugin.json"]);
    expect(existsSync(path.join(REPO_ROOT, "dist/plugin/plugin.json"))).toBe(false);
  });
});

describe("One shared always-on.md and settings.md at the plugin root", () => {
  test("the root copies exist; no skill folder carries either", () => {
    // The capability map joined them; every shared document is at the plugin root.
    expect(rootDocs().length).toBe(13);
    expect(existsSync(path.join(PLUGIN_OUT, "always-on.md")) && existsSync(path.join(REPO_ROOT, brainPath("settings.md")))).toBe(true);
    for (const s of pluginSkills()) {
      expect(existsSync(path.join(PLUGIN_OUT, "skills", s.name, "always-on.md")), s.name).toBe(false);
      expect(existsSync(path.join(PLUGIN_OUT, "skills", s.name, "reference", "settings.md")), s.name).toBe(false);
    }
  });
  test("a skill names the root copies by ../../; no translation note is left", () => {
    for (const s of pluginSkills()) {
      const gen = P(`skills/${s.name}/SKILL.md`);
      expect(gen.includes("`../../always-on.md`"), s.name).toBe(true);
      expect(/In this plugin \(generated\)|<!-- GENERATED from/.test(gen), s.name).toBe(false);
      expect(/reference\/settings\.md/.test(gen), s.name).toBe(false);
    }
    expect(P("skills/orientation/SKILL.md").includes("`../../settings.md`")).toBe(true);
  });
  test("the chat plugin root is in rule 15's chat roots", () => {
    for (const f of FULL_CARRIERS) expect(/sandbox's plugin folder, its skill folders and the plugin root/.test(flat(read(f))), f).toBe(true);
  });
  test("the file count is under the cap with room: at most 300 of 512", () => {
    const files: string[] = [];
    const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
    walk(PLUGIN_OUT);
    expect(files.length).toBeLessThanOrEqual(300);
  });
});

describe("The opening phrase and the install text", () => {
  test("orientation's description carries 'Attribution, get started'; the Quickstart keeps the named phrase", () => {
    const d = (matter(read(skillPath("orientation"))).data as Record<string, string>).description;
    expect(d.includes('"Attribution, get started,"') && d.length <= 1024).toBe(true);
    expect(flat(read("docs/quickstart/plugin.md")).includes("type brief me") && flat(read("docs/quickstart/plugin.md")).includes("Attribution brain, get started")).toBe(true);
  });
  test("the marketplace route is two steps, Try in chat does not install, a chat opened before the Add doesn't see it; the zip is the fallback", () => {
    for (const f of ["docs/quickstart/plugin.md", "plugin/attribution-brain/QUICKSTART.md"]) {
      const t = flat(read(f));
      expect(/Add marketplace/.test(t) && /attribution\/brain/.test(t) && /Sync automatically/.test(t), f).toBe(true);
      expect(/Discover, find Attribution brain/.test(t) && /Yours/.test(t), f).toBe(true);
      expect(/"Try in chat"/.test(t) && /(does not add it|does not install it)/.test(t), f).toBe(true);
      expect(/before (you added the plugin|the Add|adding the plugin) (doesn't|does not) see (it|the plugin)/.test(t), f).toBe(true);
      expect(/Upload plugin|\bzip\b/.test(t), f).toBe(false); // the zip is a line asking for the file
      expect(/ask us for the plugin file/.test(t), f).toBe(true);
    }
  });
});

describe("A settings change lists the tasks; the close reflects what exists", () => {
  const G = read(golden("orientation", "settings.change-with-tasks.md"));
  const part = (n: number) => noComments(G.slice(G.indexOf(`## Part ${n}`), n < 3 ? G.indexOf(`## Part ${n + 1}`) : undefined));
  test("the read-back, then the task list and one update line naming the change", () => {
    const p1 = part(1);
    const block = p1.indexOf("Your settings for Acme (project 1234):");
    const list = p1.indexOf("You have two scheduled tasks for Acme (project 1234): **Acme morning check** and **Acme weekly briefing**.");
    expect(block > 0 && list > block).toBe(true);
    expect(p1.includes("Shall I update both to use a 3x target and Draft Orders as orders?")).toBe(true);
    expect(/say the word and I will set it up/.test(G)).toBe(false);
  });
  test("the closing line: after the update, what the tasks will use; after a no, that they exist", () => {
    expect(part(2).includes("Your morning check and weekly briefing will use these settings from their next run.")).toBe(true);
    expect(part(3).includes("You already have the morning check and the weekly briefing; they keep their old settings until you update them.")).toBe(true);
    expect(bannedOnSurface(G)).toEqual([]);
    expect(customerSurface(G).includes("line_targets")).toBe(false);
  });
  test("the rule in the settings doc, the briefing, weekly pacing and orientation", () => {
    expect(/When a setting changes and tasks may exist/.test(flat(read(SETTINGS)))).toBe(true);
    expect(/The closing's schedule line reflects what exists, never the offer to set up a task that already exists/.test(flat(read(SETTINGS)))).toBe(true);
    expect(/The line reflects what exists/.test(flat(read(skillPath("briefing"))))).toBe(true);
    expect(/Never for a task that exists/.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(true);
    expect(/list the existing scheduled tasks/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
});

describe("VERIFY-IN-APP results: the markers come off", () => {
  test("the Quickstart's section 3 marker is gone; the code's email note no longer asks", () => {
    expect(/VERIFY-IN-APP: the owner tests this route live/.test(read("docs/quickstart/plugin.md"))).toBe(false);
  });
});

describe("The record and the version", () => {
  test("VERSION and the plugin manifest carry package.json's version", () => {
    const v = JSON.parse(read("package.json")).version;
    expect(P("skills/orientation/VERSION").includes(`version: ${v}`)).toBe(true);
    expect(JSON.parse(P(".claude-plugin/plugin.json")).version).toBe(v);
  });
});
