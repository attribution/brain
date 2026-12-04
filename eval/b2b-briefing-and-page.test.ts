import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { answerFor, readCapabilities } from "../scripts/build-capability-map.js";
import { docPath, goldenNames, goldenPath, pluginSkills, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The B2B briefing and page, the project switch, the map's brain markers: one B2B window for the
// briefing and the page, the untraced share and tracking first on the page, every briefing hold on the page, the B2B
// briefing's status rules, goal, settings block, audit words and weekly-briefing line, the project switch from the
// consent screen, and a line's brain taken from its skill's brain field. Item 9 (the analyses' order) is in
// analysis-order.test.ts.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const golden = (n: string) => read(goldenPath(n));
const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it

type Data = Record<string, any>;
const fixture = (n: string): Data => JSON.parse(read(`eval/synthetic-fixtures/visual/${n}.json`));
function render(d: Data): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "b2b-page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const ok = (d: Data) => {
  const r = render(d);
  expect(r.code, r.stderr).toBe(0);
  return r;
};
const statusMode = (d: Data) => spawnSync("python3", [RENDER, "-", "--status"], { input: JSON.stringify(d), encoding: "utf8" });
/** What stands out's items in the markdown twin, in order. */
const feed = (md: string) => md.slice(md.indexOf("## What stands out")).split("\n").filter((l) => l.startsWith("- **")).map((l) => l.slice(4));
/** The appendix entry for one calculation, by its label. */
const calc = (md: string, label: string) => md.split("\n").find((l) => l.startsWith("- **D") && l.includes(`** ${label}.`)) ?? "";

const B2B = fixture("dashboard.b2b");
const b2bPage = render(B2B);

describe("One B2B window: the last full quarter, in the briefing and on the page", () => {
  test("basis-selection defines the B2B window beside the ecommerce one; the dashboard skill and the renderer's README follow it", () => {
    const S = flat(read(docPath("basis-selection")));
    expect(/B2B, the last full quarter: the last full calendar quarter before the session's as-of date, in the briefing and on the dashboard alike/.test(S)).toBe(true);
    expect(/Every figure from deals younger than your sales cycle \(the setting, 90 days generic\) is labeled "still maturing"/.test(S)).toBe(true);
    expect(/never pushed out of the window\. B2B says "your sales cycle" wherever ecommerce says "settling horizon"/.test(S)).toBe(true);
    expect(/B2B: the window is the briefing's, the last full calendar quarter, compared against the quarter before/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    expect(/B2B: window is the briefing's window, the last full calendar quarter before the as-of date, and prior the quarter before it/.test(flat(read(docPath("visual-exports"))))).toBe(true);
    expect(/The B2B window \(\.\.\/\.\.\/basis-selection\.md, The study window\): the main read is the last full calendar quarter, the dashboard's window too/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the renderer: the B2B page reads the last full quarter and the quarter before, and refuses a 30-day window", () => {
    expect(b2bPage.code, b2bPage.stderr).toBe(0);
    expect(b2bPage.md.includes("Jul 1 to Sep 30, 2026")).toBe(true);
    const d = fixture("dashboard.b2b");
    d.window = { start: "2026-06-25", end: "2026-07-24" };
    const r = render(d);
    expect(r.code).toBe(2);
    expect(/window \(the last full calendar quarter before the as-of date, the briefing's window\): must be 2026-07-01 to 2026-09-30/.test(r.stderr), r.stderr).toBe(true);
    const e = fixture("dashboard.b2b");
    e.prior = { start: "2026-06-01", end: "2026-06-30" };
    expect(/prior \(the quarter before the window\): must be 2026-04-01 to 2026-06-30/.test(render(e).stderr)).toBe(true);
  });
  test("still maturing on every headline date line and in the appendix; 'your sales cycle', never 'settling horizon', on the B2B page", () => {
    const tiles = b2bPage.md.slice(0, b2bPage.md.indexOf("## ROAS by calendar month")).split("\n").filter((l) => /^\w{3} \d+ to \w{3} \d+, \d{4}/.test(l));
    expect(tiles.length).toBe(7);
    for (const t of tiles) expect(t).toBe("Jul 1 to Sep 30, 2026 · still maturing");
    expect(b2bPage.md.includes("Still maturing: the window ends Sep 30, 2026, inside your 90-day sales cycle as of Oct 22, 2026")).toBe(true);
    expect(b2bPage.md.includes("sales cycle 90 days (generic)")).toBe(true);
    expect(/settling horizon/i.test(b2bPage.md + b2bPage.html)).toBe(false);
    // An ecommerce page keeps its settled window and says nothing of maturing.
    const dtc = ok(fixture("dashboard.dtc"));
    expect(/still maturing/.test(dtc.md.slice(0, dtc.md.indexOf("## ROAS by calendar month")))).toBe(false);
  });
  test("the B2B page's snapshot (HTML and markdown)", async () => {
    await expect(b2bPage.html).toMatchFileSnapshot(path.join(SNAP, "dashboard.b2b.html"));
    await expect(b2bPage.md).toMatchFileSnapshot(path.join(SNAP, "dashboard.b2b.md"));
  });
  test("the B2B briefing and the page share one window: the briefing's main read, the page's window, the fixture's", () => {
    const B = golden("briefing.b2b.first-chat.md");
    const D = golden("dashboard.b2b.md");
    const win = `${B2B.window.start} to ${B2B.window.end}`;
    const r1 = (t: string) => (t.match(/\*\*\[R1\][^\n]*\n[^\n]*\n\s*`Audit: get_dashboard_report[^`]*· (\d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2}) · why: the main read/) ?? [])[1];
    expect(r1(B)).toBe(win);
    expect(r1(D)).toBe(win);
    expect(D.includes(`window: ${win}, calculated by Attribution (as of 2026-10-22, sales cycle 90 days), the briefing's · reused from the briefing: R1, R2, R4`)).toBe(true); // the window line
    expect(B2B.reads.filter((r: Data) => r.reused === "briefing").map((r: Data) => r.key)).toEqual(["R1", "R2", "R4"]);
    expect(/settling horizon/i.test(noComments(B) + noComments(D))).toBe(false);
  });
});

describe("The untraced share on the page; tracking first in the dashboard reply", () => {
  test("above the line: What stands out opens with the untraced item, its inputs in its own appendix entry", () => {
    const items = feed(b2bPage.md);
    expect(items[0].startsWith("Untraced: 70% of revenue has no channel attached; fixing tracking comes first.**")).toBe(true);
    const entry = calc(b2bPage.md, "Untraced share");
    expect(entry.includes("Inputs: Unknown Source: 21.5 won deals, revenue $1,240,000.00; Total row: 32 won deals, revenue $1,780,000.00.")).toBe(true);
    expect(entry.includes("Result: won deals 67.2%; revenue 69.7%; above the 25% alert line.")).toBe(true);
    const key = entry.match(/^- \*\*(D\d+)\*\*/)![1];
    expect(items[0].includes(`(the brain's calculation, ${key})`)).toBe(true);
  });
  test("below the line: the ecommerce page's first item is not the untraced one, and its entry says so", () => {
    const dtc = ok(fixture("dashboard.dtc"));
    expect(feed(dtc.md)[0].startsWith("Untraced")).toBe(false);
    expect(calc(dtc.md, "Untraced share").includes("Result: orders 1.9%; revenue 1.9%; at or under the 25% alert line.")).toBe(true);
  });
  test("ecommerce is judged on orders: above the line on orders, the item says orders", () => {
    const d = fixture("dashboard.dtc");
    const u = d.channels.find((c: Data) => c.name === "Unknown Source");
    const dir = d.channels.find((c: Data) => c.name === "Direct Traffic");
    // Move orders (and their revenue) from Direct Traffic to Unknown Source, keeping the Total row's sums.
    u.orders += 150; u.revenue += 20000; u.profit += 20000; dir.orders -= 150; dir.revenue -= 20000; dir.profit -= 20000;
    const items = feed(ok(d).md);
    expect(/^Untraced: \d+% of orders have no channel attached; fixing tracking comes first\.\*\*/.test(items[0]), items[0]).toBe(true);
  });
  test("a named untraced row is used; a row the page doesn't serve is refused", () => {
    const d = fixture("dashboard.b2b");
    d.untraced = "Direct Traffic";
    expect(calc(ok(d).md, "Untraced share").includes("the Direct Traffic row")).toBe(true);
    const e = fixture("dashboard.b2b");
    e.untraced = "Dark Social";
    const r = render(e);
    expect(r.code).toBe(2);
    expect(/untraced: Dark Social is not a served top-level channel/.test(r.stderr)).toBe(true);
  });
  test("the reply: above the line 'Next:' begins with the tracking prescription, the pointer after it; below, it doesn't", () => {
    const next = (g: string) => noComments(golden(g)).split("\n").filter((l) => l.startsWith("Next:"));
    for (const l of next("dashboard.b2b.md")) {
      expect(l.startsWith("Next: fixing tracking comes first:"), l).toBe(true);
      expect(l.indexOf("fixing tracking") < l.indexOf("keyword leak report")).toBe(true);
    }
    for (const l of next("dashboard.dtc.md")) expect(/^Next: fixing tracking/.test(l), l).toBe(false);
    const S = flat(read(skillPath("dashboard")));
    expect(/Untraced first \(the register rule's positional rule\)/.test(S)).toBe(true);
    expect(/The chat reply's "Next:" then begins with the tracking prescription, and the page's pointer follows it/.test(S)).toBe(true);
  });
});

describe("'Held' covers every line the briefing held", () => {
  test("a briefing hold for tracking with no sibling shape: the rows read held, the reason in the status words' entry", () => {
    const status = calc(b2bPage.md, "Status words on campaign rows");
    const reason = B2B.held_for_purpose[0].reason;
    for (const n of ["Lead Gen - Target Accounts", "Thought Leadership"]) {
      expect(status.includes(`${n} (LinkedIn Ads): held, held by the briefing: ${reason}`), n).toBe(true);
      const row = b2bPage.md.split("\n").find((l) => l.startsWith(`| ${n} |`))!;
      expect(row.trimEnd().endsWith("| held |"), row).toBe(true);
    }
    // No sibling shape: LinkedIn has no no-spend line holding won deals, so without the briefing's hold the rows read zero.
    const linkedin = B2B.channels.find((c: Data) => c.name === "LinkedIn Ads");
    expect(linkedin.campaigns.some((c: Data) => c.spend === 0 && c.orders > 0)).toBe(false);
    expect(feed(b2bPage.md).some((i) => i.startsWith("Held by the briefing for tracking: LinkedIn Ads (2 lines).** Held by the briefing: " + reason))).toBe(true);
    const d = fixture("dashboard.b2b");
    delete d.held_for_purpose;
    const zero = calc(ok(d).md, "Status words on campaign rows");
    expect(zero.includes("Lead Gen - Target Accounts (LinkedIn Ads): zero")).toBe(true);
  });
  test("a tracking hold carries its reason; the sibling-based tracking hold is unchanged", () => {
    const d = fixture("dashboard.b2b");
    delete d.held_for_purpose[0].reason;
    const r = render(d);
    expect(r.code).toBe(2);
    expect(/a tracking hold carries the briefing's reason, in the customer's words/.test(r.stderr)).toBe(true);
    const dtc = ok(fixture("dashboard.dtc"));
    expect(calc(dtc.md, "Status words on campaign rows").includes("Search - Product (Search): tracking hold, Product - catch-all")).toBe(true);
    expect(/why: tracking is a line the session's briefing held for tracking on the customer's word/.test(flat(read(docPath("visual-exports"))))).toBe(true);
  });
});

describe("Status rules in beat 1 for B2B", () => {
  test("the skill: both brains run the status mode in beat 1; never 'not run in this beat'", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/Both brains, in beat 1\. The B2B briefing runs the status rules in beat 1 exactly as the DTC one does, through the renderer's status mode/.test(B)).toBe(true);
    expect(B.includes(`Never "Status rules: not run in this beat; they run with the plan"`)).toBe(true);
  });
  test("the status mode over the B2B rows gives zero to the LinkedIn-shaped lines, before any hold", () => {
    const d = fixture("dashboard.b2b");
    delete d.held_for_purpose;
    const r = statusMode(d);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.includes("- Lead Gen - Target Accounts (LinkedIn Ads): zero, $15,923.00 spent, no won deals on this read or the prior quarter")).toBe(true);
    expect(r.stdout.includes("- Search - Competitors (Google Ads): zero")).toBe(true);
  });
  test("golden: beat 1 carries zero for LinkedIn and names the renderer in its audit line", () => {
    const g = noComments(golden("briefing.b2b.first-chat.md"));
    const beat1 = g.slice(0, g.indexOf("**The customer:**"));
    expect(beat1.includes("**LinkedIn Ads, both campaigns: zero.**")).toBe(true);
    expect(beat1.includes("Status words: the page's status rules, run by the renderer, over [R1] campaign rows")).toBe(true);
    expect(/not run in this beat/i.test(g)).toBe(false);
  });
});

describe("The B2B goal question", () => {
  const Q = "What matters most right now: pipeline volume, won revenue, or cost per deal. I'm using blended, a generic starting value.";
  test("settings and the briefing carry the B2B form", () => {
    expect(read(docPath("settings")).includes("| `primary_goal` | goal | blended (no measure leads) | one of pipeline volume, won revenue, cost per deal, blended | `primary_goal` |")).toBe(true);
    expect(flat(read(docPath("settings"))).includes(Q)).toBe(true);
    expect(flat(read(skillPath("briefing"))).includes(Q)).toBe(true);
  });
  test("golden: asked in beat 1 beside the payback target; read back in beat 2", () => {
    const g = noComments(golden("briefing.b2b.first-chat.md"));
    const beat1 = g.slice(0, g.indexOf("**The customer:**"));
    expect(beat1.includes(`Your payback target for paid channels; I'm using a generic 12 months. ${Q}`)).toBe(true);
    expect(g.slice(g.indexOf("**The customer:**")).includes("- goal: blended (generic)")).toBe(true);
  });
});

describe("The settings read-back block in B2B beat 2", () => {
  const LABELS = ["revenue setting", "sales cycle", "goal", "payback target", "cost-per-opportunity target", "verdict minimum spend", "minimum deal count",
    "opportunity event", "won event", "tracking alert line", "summary channels", "deal-type lines", "leads or awareness lines", "step cap", "test window", "AI assistant names"];
  test("the settings doc lists the B2B block in this order; the briefing carries it in both brains", () => {
    const S = read(docPath("settings"));
    const block = S.slice(S.search(/\*\*The B2B block\*\*/));
    const lines = (block.match(/```\n\s*Your settings for <account> \(project <id>\):\n((?:[ \t]+- .+\n)+)/) ?? ["", ""])[1].trim().split("\n").map((l) => l.trim().slice(2));
    expect(lines.map((l) => l.slice(0, l.indexOf(":")))).toEqual(LABELS);
    expect(/Both brains: the B2B beat 2 carries the B2B block the same way/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("golden: beat 2 opens with the block, every item yours or generic, the customer's three as yours", () => {
    const g = golden("briefing.b2b.first-chat.md");
    const beat2 = g.slice(g.indexOf("continued**"));
    const m = beat2.match(/Your settings for Northwind \(project 5678\):\n((?:- .+\n)+)/)!;
    const lines = m[1].trim().split("\n").map((l) => l.slice(2));
    expect(lines.map((l) => l.slice(0, l.indexOf(":")))).toEqual(LABELS);
    for (const l of lines.slice(1)) expect(/\((yours|generic)\)$/.test(l), l).toBe(true);
    for (const l of ["payback target: 12 months (yours)", "cost-per-opportunity target: none (yours)", "leads or awareness lines: none: every paid line runs for won deals (yours)"])
      expect(lines.includes(l), l).toBe(true);
    expect(beat2.indexOf("Your settings for") < beat2.indexOf("Because of your reply:")).toBe(true);
  });
});

describe("Audit-line words", () => {
  const settingKeys = () => {
    const keys = new Set<string>(["test_moved_threshold"]);
    for (const l of read(docPath("settings")).split("\n")) if (l.startsWith("| `")) for (const m of l.matchAll(/`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)`/g)) keys.add(m[1]);
    return [...keys];
  };
  test("the rule: a setting by its label, framework rules, no connection line", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/Setting words in audit lines \(the register rule in \.\.\/\.\.\/always-on\.md\)/.test(F)).toBe(true);
    expect(F.includes(`"Test threshold 20% (generic)", never "testmovedthreshold 20% (generic)"`)).toBe(true); // flat drops the underscores
    expect(/reads "framework rules", never "box rules"/.test(F)).toBe(true);
    expect(/"Connection: the account connector" is never written/.test(F)).toBe(true);
    expect(/It is named nowhere: not on the surface and,? not in the audit line either/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
  test("no snake_case name from the settings list in any golden outside an HTML comment", () => {
    const keys = settingKeys();
    expect(keys.length).toBeGreaterThan(20);
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      const t = noComments(golden(g));
      for (const k of keys) expect(new RegExp(`\\b${k}\\b`).test(t), `${g}: ${k}`).toBe(false);
    }
  });
  test("no 'box rules' in any skill or golden; no connection line in any golden; the B2B golden's framework line", () => {
    for (const s of pluginSkills()) expect(/box rules/i.test(withTopics(readFileSync(s.file, "utf8"), s.file)), s.name).toBe(false);
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      const t = noComments(golden(g));
      expect(/box rules/i.test(t), g).toBe(false);
      expect(/connection: the account connector/i.test(t), g).toBe(false);
    }
    expect(golden("briefing.b2b.first-chat.md").includes("`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST, DF-STEP · 3 DF-LADDER · Test threshold 20% (generic)")).toBe(true);
  });
});

describe("The scheduling standing line in the B2B close", () => {
  test("the skill: B2B offers the weekly briefing only, after the list-only check; weekly pacing keeps the morning check", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/B2B: the B2B close offers the weekly briefing only, after the same list-only check/.test(B)).toBe(true);
    expect(B.includes(`"I can run a weekly briefing for you on a schedule in the Claude app; say the word and I will set it up."`)).toBe(true);
    expect(/This create-on-yes path also serves the B2B brain, for the weekly briefing only/.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(true);
  });
  test("golden: the close lists the tasks and offers the weekly briefing, never the morning check", () => {
    const g = noComments(golden("briefing.b2b.first-chat.md"));
    const close = g.slice(g.indexOf("## 7. "));
    expect(close.includes("I can run a weekly briefing for you on a schedule in the Claude app; say the word and I will set it up.")).toBe(true);
    expect(close.includes("`Audit: tasks: listed 0; no change`")).toBe(true);
    expect(/morning check/i.test(close)).toBe(false);
    expect((close.match(/\?/g) ?? []).length).toBe(1); // the heading stays the beat's one question
  });
});

describe("The project switch, from the consent screen", () => {
  const STEPS = [
    "1. In Claude, open **Customize**, then **Connectors**, choose **Attribution MCP**, and click **Disconnect**.",
    "2. Click **Connect**, sign in to Attribution if asked, and on the **Authorize Claude** screen pick the project from the **Project** list, then **Approve**.",
    "3. Come back and send any message; I'll confirm the new project by name and id before reading anything.",
  ];
  test("orientation: three steps, no browser log-out; the Terminal keeps its line", () => {
    const O = read(skillPath("orientation"));
    const sw = O.slice(O.search(/\*\*The project\nswitch\.\*\*/));
    const f = flat(sw.slice(0, sw.indexOf("**\"Why does the screen say write?\"")));
    for (const s of STEPS) expect(f.includes(flat(s.replace(/I'll/, "I'll"))), s).toBe(true);
    expect(/never asks the customer to log out of Attribution in the browser/.test(f)).toBe(true);
    expect(/in a Terminal, run \/mcp and re-authenticate/.test(f)).toBe(true);
    for (const p of [skillPath("orientation"), "docs/quickstart/plugin.md"])
      expect(/log out of Attribution in the browser first|Sign out of Attribution in your browser, then|Log out of Attribution in your browser,/i.test(read(p)), p).toBe(false);
  });
  test("the connection steps choose the project on the Authorize Claude screen; the Quickstart's connect section says the same", () => {
    const O = flat(read(skillPath("orientation")));
    expect((O.match(/With more than one Attribution project, choose your project on the Authorize Claude screen, then Approve\./g) ?? []).length).toBe(2);
    for (const f of ["plugin/attribution-brain/always-on.md"]) expect(flat(read(f)).includes("(with more than one project, choose it on the Authorize Claude screen, then Approve)"), f).toBe(true);
    expect(/If you have more than one Attribution project, choose your project on the Authorize Claude screen, then Approve\./.test(flat(read("docs/quickstart/plugin.md")))).toBe(true);
  });
  test("the identity question ends 'say no and I'll show you how to switch' in the rules file", () => {
    for (const f of CARRIERS) expect(flat(read(f)).includes("Is Acme (project 1234) the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch."), f).toBe(true);
    for (const g of ["first-contact.opening-phrase.md", "first-contact.question-led.md", "first-contact.what-can-you-do.md", "project-switch.md"]) {
      const lines = noComments(golden(g)).split("\n").filter((l) => l.startsWith("Is **"));
      expect(lines.length, g).toBeGreaterThan(0);
      for (const l of lines) expect(l.endsWith("; say no and I'll show you how to switch."), `${g}: ${l}`).toBe(true);
    }
  });
  test("golden: a no gets the three steps; the reconnect confirms the new project by name and id before any read", () => {
    const g = golden("project-switch.md");
    const sw = g.slice(g.indexOf("**The switch"), g.indexOf("## Part 2"));
    for (const s of STEPS) expect(sw.includes(s), s).toBe(true);
    expect(/log out|sign out/i.test(noComments(sw))).toBe(false);
    const p2 = g.slice(g.indexOf("## Part 2"), g.indexOf("## Part 3"));
    expect(p2.includes("Connected to **Acme Wholesale (project 5678)**")).toBe(true);
    expect(p2.includes("Is **Acme Wholesale (project 5678)** the account you want to analyze?")).toBe(true);
    expect(p2.includes("<!-- Tool calls this turn: get_project_context, whoami (the connection was re-authenticated). No report read before the yes. -->")).toBe(true);
  });
  test("the capability map's Setup group gains the switch line, in both brains", () => {
    const line = `- Switch to another Attribution project. Try: "That's not the account I want."`;
    for (const b of ["ecommerce", "b2b"] as const) {
      const a = answerFor(b);
      expect(a.includes(line), b).toBe(true);
      expect(a.indexOf("**Setup**") < a.indexOf(line)).toBe(true);
    }
    expect(readCapabilities().lines.find((c) => c.id === "switch-project")!.skill).toBe("orientation");
  });
  test("the consent screen's write scope: orientation's answer, settings, never the tracked data", () => {
    const answer = "That write permission covers your project's settings, such as saved setups and how your data is reported; your tracked data is never changed.";
    expect(flat(read(skillPath("orientation"))).includes(answer)).toBe(true);
    expect(golden("project-switch.md").includes(answer)).toBe(true);
  });
});

describe("The capability map: a line's brain is its skill's brain field", () => {
  const { lines } = readCapabilities();
  test("every shared skill with a capabilities entry appears in both brains' answers", () => {
    const shared = new Set(pluginSkills().filter((s) => s.brain === "shared").map((s) => s.name));
    let n = 0;
    for (const c of lines.filter((l) => shared.has(l.skill))) {
      n++;
      for (const b of ["ecommerce", "b2b"] as const) expect(answerFor(b, lines).includes(`- ${c.ability}. Try: "${c.example}"`), `${c.skill}/${c.id} in ${b}`).toBe(true);
    }
    expect(n).toBeGreaterThan(15);
  });
  test("the only: key is retired; a brain skill's lines stay in its brain", () => {
    for (const s of pluginSkills()) expect(/^\s+only:/m.test(matter.read(s.file).matter), s.name).toBe(false);
    for (const c of lines) {
      const brain = pluginSkills().find((s) => s.name === c.skill)!.brain;
      expect(c.scope, c.id).toBe(brain === "shared" ? "both" : brain === "dtc-ecommerce" ? "ecommerce" : "b2b");
    }
  });
  test("AI-assistant traffic, journey patterns and the platform check are shared, each with a B2B reading; weekly pacing stays ecommerce", () => {
    for (const n of ["ai-referral-tracker", "journey-patterns", "platform-vs-attributed-credit-check"]) {
      const f = skillPath(n);
      expect(matter(read(f)).data.metadata.brain, n).toBe("shared");
      const t = flat(read(f));
      expect(/^## The B2B reading$/m.test(read(f)), n).toBe(true);
      expect(/Deals, not orders/.test(t) && /The 3-deal floor on any verdict/.test(t) && /Your sales cycle for maturity/.test(t), n).toBe(true);
    }
    expect(matter(read(skillPath("weekly-pacing-review"))).data.metadata.brain).toBe("dtc-ecommerce");
    const b2b = answerFor("b2b", lines);
    for (const id of ["ai-assistants", "journeys", "platform-check", "scheduled-briefing"]) expect(b2b.includes(lines.find((c) => c.id === id)!.ability), id).toBe(true);
    for (const id of ["morning-check", "weekly-pacing", "scheduled-morning-check"]) expect(b2b.includes(lines.find((c) => c.id === id)!.ability), id).toBe(false);
    expect(answerFor("both", lines).includes(`- A morning check every weekday, scheduled in the Claude app. Try: "Set up my morning check." (ecommerce brain)`)).toBe(true);
    expect(answerFor("both", lines).includes(`- A weekly briefing, scheduled in the Claude app. Try: "Set up my weekly briefing."\n`)).toBe(true);
  });
  test("the B2B payback line reads 'in won deals'", () => {
    expect(lines.find((c) => c.id === "payback-by-channel")!.ability).toBe("Payback by channel: how long each channel takes to earn back its spend in won deals");
  });
});
