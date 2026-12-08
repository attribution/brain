import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SYNTHETIC_FILTER_IDS, scanIds } from "../scripts/name-check.js";
import { golden, goldenPath, withTopics } from "../scripts/plugin-paths.js";
import { docPath, pluginSkills, RENDER_PATH, skillPath } from "../scripts/plugin-paths.js";

// The window's dates come from the renderer's window tool; shares are computed before they are printed;
// zero outranks settling; scope ids are mechanical; independent reads go out together.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const VIS = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual");
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const flatU = (s: string) => s.replace(/[*`]/g, "").replace(/\s+/g, " "); // keeps underscores, for field and tool names
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
type Data = Record<string, any>;
const load = (n: string): Data => JSON.parse(readFileSync(path.join(VIS, `${n}.json`), "utf8"));

function render(d: Data): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "r1711-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const windowMode = (...args: string[]) => spawnSync("python3", [RENDER, "--window", ...args], { encoding: "utf8" });
const status = (d: Data) => spawnSync("python3", [RENDER, "-", "--status"], { input: JSON.stringify(d), encoding: "utf8" });
const campaign = (d: Data, ch: string, name: string) => d.channels.find((c: any) => c.name === ch).campaigns.find((c: any) => c.name === name);
/** The audit line that carries the window line, from a golden. */
const goldenWindow = (g: string) => noComments(read(goldenPath(g))).match(/`Audit: (window: [^`]+)`/)![1];

describe("The study window is computed, not reasoned", () => {
  test("the window mode prints every date and, last, the window line; it writes nothing", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "r1711w-"));
    const r = spawnSync("python3", [RENDER, "--window", "2026-10-08", "--brain", "dtc-ecommerce", "--horizon", "7"], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    const L = r.stdout.trim().split("\n");
    for (const want of ["- as of: 2026-10-08", "- settling horizon: 7 days", "- window: 2026-09-02 to 2026-10-01 (the settled 30 days)",
      "- prior window: 2026-08-03 to 2026-09-01 (the 30 days before)",
      "- recent change: A 2026-09-24 to 2026-10-07 vs B 2026-09-10 to 2026-09-23 (the last 14 complete days against the 14 before)",
      "- year ago: A 2026-09-02 to 2026-10-01 vs B 2025-09-03 to 2025-10-02 (the window's dates 364 days back, Monday against Monday)",
      "- calendar months: 2026-04, 2026-05, 2026-06, 2026-07, 2026-08, 2026-09"]) expect(L, want).toContain(want);
    expect(L[L.length - 1]).toBe("window: 2026-09-02 to 2026-10-01, calculated by Attribution (as of 2026-10-08, horizon 7 days)");
    expect(readdirSync(dir)).toEqual([]);
  });
  test("B2B: the last full quarter, the same quarter a year back, and the sales cycle in the line", () => {
    const r = windowMode("2026-10-22", "--brain", "b2b-enterprise-slg");
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.includes("- sales cycle: 90 days")).toBe(true);
    expect(r.stdout.includes("- year ago: A 2026-07-01 to 2026-09-30 vs B 2025-07-01 to 2025-09-30 (the same quarter last year)")).toBe(true);
    expect(r.stdout.trim().split("\n").pop()).toBe("window: 2026-07-01 to 2026-09-30, calculated by Attribution (as of 2026-10-22, sales cycle 90 days)");
    expect(/horizon/.test(r.stdout.trim().split("\n").pop()!)).toBe(false);
  });
  test("a bad date, brain or horizon is refused, with nothing calculated", () => {
    for (const args of [["2026-13-01"], ["2026-10-08", "--brain", "saas"], ["2026-10-08", "--horizon", "0"], ["2026-10-08", "--horizon", "400"]]) {
      const r = windowMode(...args);
      expect(r.status, args.join(" ")).toBe(2);
      expect(r.stdout).toBe("");
      expect(/nothing calculated/.test(r.stderr)).toBe(true);
    }
  });
  test("the briefing golden and the page carry identical window lines, DTC and B2B", () => {
    for (const [g, fx] of [["briefing.window.dtc.md", "dashboard.dtc"], ["briefing.window.b2b.md", "dashboard.b2b"]]) {
      const line = goldenWindow(g);
      const d = load(fx);
      expect(d.meta.window_line, fx).toBe(line);
      const r = render(d);
      expect(r.code, r.stderr).toBe(0);
      expect(r.md.includes(`\n${line}\n`), fx).toBe(true);
      expect(r.html.includes(`<p class="sub">${line}</p>`), fx).toBe(true);
      expect(readFileSync(path.join(SNAP, `${fx}.md`), "utf8").includes(`\n${line}\n`), `${fx} snapshot`).toBe(true);
      // the window mode prints the same line from the page's as-of date
      const m = d.meta.brain === "b2b-enterprise-slg" ? ["--brain", "b2b-enterprise-slg"] : ["--brain", "dtc-ecommerce", "--horizon", "7"];
      expect(windowMode(d.meta.as_of, ...m).stdout.trim().split("\n").pop()).toBe(line);
    }
  });
  test("the renderer refuses a page whose window line differs from the session's, or has none", () => {
    for (const bad of ["window: 2026-09-01 to 2026-09-30, calculated by Attribution (as of 2026-10-08, horizon 7 days)", undefined]) {
      const d = load("dashboard.dtc");
      if (bad === undefined) delete d.meta.window_line; else d.meta.window_line = bad;
      const r = render(d);
      expect(r.code).toBe(2);
      expect(/meta\.window_line: the session's window line/.test(r.stderr), r.stderr).toBe(true);
      expect(r.html).toBe("");
    }
  });
  test("with no window tool: not calculated, and the dates are confirmed before any read", () => {
    const g = noComments(read(golden("briefing", "briefing.window.dtc.md")));
    const local = g.slice(g.indexOf("## Part 2"));
    expect(local.includes("`Audit: window: not calculated (no window tool)`")).toBe(true);
    expect(/local surface|python3/.test(local)).toBe(false);
    expect(/these dates are not calculated/.test(local) && /Shall I use Sep 2 to Oct 1, 2026/.test(local)).toBe(true);
    expect(/\[R\d+\]|Open this read/.test(local)).toBe(false);
  });
  test("the skill text: basis-selection, the briefing, the dashboard and the README", () => {
    const BS = flat(read(docPath("basis-selection")));
    expect(/### Computed, not reasoned\n/.test(read(docPath("basis-selection")))).toBe(true);
    // One call to the Attribution MCP, on every surface: the plugin runs no script for it.
    expect(flatU(read(docPath("basis-selection"))).includes("one call to the Attribution MCP, on every surface: get_brain_windows with as_of (the session's as-of date")).toBe(true);
    expect(/python3|render\.py/.test(BS)).toBe(false);
    expect(BS.includes("every read in the session uses those returned dates")).toBe(true);
    expect(BS.includes("window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)")).toBe(true);
    expect(BS.includes("the renderer refuses a page whose window line differs")).toBe(true);
    expect(BS.includes("window: not calculated (no window tool)") && BS.includes("asks the customer to confirm the dates")).toBe(true);
    expect(/With no window tool \(the connection does not offer getbrainwindows, or the call still fails after one more try; the session's own code tool does not stand in for it/.test(BS)).toBe(true);
    const B = flat(read(skillPath("briefing")));
    expect(/The window is computed, not reasoned \(\.\.\/\.\.\/basis-selection\.md, Computed, not reasoned\)/.test(B)).toBe(true);
    expect(B.includes("Audit: window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)")).toBe(true);
    const D = flatU(read(skillPath("dashboard")));
    expect(/The dates are the session's window mode's \(\.\.\/\.\.\/basis-selection\.md, Computed, not reasoned\)/.test(D) && D.includes("meta.window_line")).toBe(true);
    expect(/The window mode reads no page data: getbrainwindows with asof, brain and horizondays returns the session's dates/.test(flat(read(docPath("visual-exports"))))).toBe(true);
    expect(flatU(read(skillPath("briefing"))).includes("call get_brain_windows with as_of, brain and horizon_days")).toBe(true);
  });
  test("the window mode is one of the renderer's tools in the plugin, on a local surface too", () => {
    const V = read(docPath("visual-exports"));
    expect(V.includes("| the window mode | `get_brain_windows` | `as_of`, `brain`, `horizon_days` |")).toBe(true);
    expect(/So the window mode, the status mode and the page run on a local surface \(Claude Code on the customer's computer, Cowork with a connected folder\) as everywhere/.test(flat(V))).toBe(true);
  });
});

describe("Shares are computed before they are printed", () => {
  const SKILLS = [skillPath("briefing"), skillPath("dashboard"), skillPath("recap"), skillPath("orientation"),
    skillPath("ai-referral-tracker"), skillPath("journey-patterns"), skillPath("keyword-leak-report"),
    skillPath("handoff-list"), skillPath("mmm-export"), skillPath("platform-vs-attributed-credit-check"),
    ...pluginSkills().filter((s) => s.brain !== "shared").map((s) => skillPath(s.name))];
  test("every analysis skill's no-math section opens with it, and the shared doc carries it", () => {
    for (const f of SKILLS) {
      const t = read(f);
      const sec = t.slice(t.indexOf("## Critical: no math, no estimation"));
      expect(/^## Critical: no math, no estimation Computed before printed\. Any percentage, share or sum goes through the code tool in the same turn, before it appears on the surface/.test(flat(sec)), f).toBe(true);
      expect(flat(sec).includes("a retraction line is not a fix, the number must not appear"), f).toBe(true);
    }
    expect(/Computed before printed\. Any percentage, share or sum goes through the code tool in the same turn, before it appears on the surface/.test(flat(read(docPath("no-math-discipline"))))).toBe(true);
  });
  test("golden: the share line carries its python3 audit beside it; with no code tool there is no share", () => {
    const g = noComments(read(golden("briefing", "share-line.computed.md")));
    const [ran, none] = g.split("## Part 2");
    expect(ran.includes("Search took 66.1% of your paid spend in the settled 30 days (the brain's calculation: $11,300.00 of $17,100.00) [R1]")).toBe(true);
    expect(/`Audit: shares of paid spend · the brain's calculation, python3: Search \$11,300\.00 \/ paid spend \$17,100\.00 = 66\.1%/.test(ran)).toBe(true);
    expect(/\d+(\.\d+)?%/.test(none.replace(/`Audit:[^`]*`/g, ""))).toBe(false);
    expect(none.includes("not calculated: no calculation tool in this session")).toBe(true);
    // never printed and then retracted: no golden prints a share and calls it not calculated in the same output
    expect(/% [^`]*not calculated/.test(none.replace(/`Audit:[^`]*`/g, ""))).toBe(false);
  });
});

describe("Zero outranks settling", () => {
  const moved = () => {
    const d = load("dashboard.dtc");
    campaign(d, "Search", "Search - Competitor").recent_spend = [688.5, 450.0]; // +53%, past the 50% flag line
    return d;
  };
  test("the status mode: a zero line whose spend moved reads zero", () => {
    const r = status(moved());
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.includes("- Search - Competitor (Search): zero, $900.00 spent, no orders on this read, the prior 30 days or the presence check")).toBe(true);
    expect(r.stdout.includes("- Retargeting (Paid Social): settling, spend moved +175%")).toBe(true); // a move with orders still settles
  });
  test("the page: zero on the row, and the method text names the order", () => {
    const r = render(moved());
    expect(r.code, r.stderr).toBe(0);
    expect(/\| Search - Competitor \|[^\n]*\| zero \|/.test(r.md)).toBe(true);
    const method = r.md.match(/- \*\*D\d+\*\* Status words on campaign rows\. Method: ([^\n]+)/)![1];
    const at = ["held (", "tracking hold (", "stopped (", "zero (", "settling (", "losing ("].map((w) => method.indexOf(w));
    for (let i = 1; i < at.length; i++) expect(at[i] > at[i - 1], String(i)).toBe(true);
    expect(method.includes("a spend move does not change a zero")).toBe(true);
  });
  test("a started line with no orders anywhere is zero too; stopped still comes first", () => {
    const d = load("dashboard.dtc");
    campaign(d, "Search", "Search - Competitor").recent_spend = [900, null];
    expect(status(d).stdout.includes("- Search - Competitor (Search): zero,")).toBe(true);
    campaign(d, "Search", "Search - Competitor").recent_spend = [0, 450];
    expect(status(d).stdout.includes("- Search - Competitor (Search): stopped,")).toBe(true);
  });
  test("the docs follow: README, dashboard, briefing", () => {
    const R = flat(read(docPath("visual-exports")));
    expect(R.search(/stopped \(spend in the earlier 14 days/) > 0 && R.search(/stopped \(spend in the earlier 14 days/) < R.indexOf("zero (spend at the verdict minimum") && R.indexOf("zero (spend at the verdict minimum") < R.indexOf("settling (spend moved more than the")).toBe(true);
    expect(R.includes("B2B pages use the first five only (held, tracking hold, stopped, zero, settling)")).toBe(true);
    expect(flat(read(skillPath("dashboard"))).includes("held, tracking hold, stopped, zero, settling, losing, growing / orders falling (goal growth), above target, below target, too small")).toBe(true);
    const B = flat(read(skillPath("briefing")));
    expect(/Zero outranks settling\. The renderer's order is held, tracking hold, stopped, zero, settling, losing, growing \/ orders falling \(goal growth\), above target, below target, too small/.test(B)).toBe(true);
    expect(B.includes("beat 1's status lines follow the renderer's output and never re-order it")).toBe(true);
  });
  test("golden: the zero line whose spend moved", () => {
    const g = noComments(read(golden("briefing", "briefing.zero-outranks-settling.dtc.md")));
    expect(g.includes("**Search - Competitor** spent $900.00 with no orders on this read, the prior 30 days or the presence check [R4][R6]. Its spend moved in the last 14 days, and that does not change a zero.")).toBe(true);
    expect(/Search - Competitor[^\n]*settling/.test(g)).toBe(false);
    expect(g.includes("Our rule: an attributed zero earns a test, not a cut.")).toBe(true);
  });
});

describe("Scope ids are mechanical", () => {
  test("the skill text says so in those words", () => {
    const O = flatU(read(docPath("output-formatting")));
    expect(/Scope ids are mechanical\. A read's filter_ids and filter_group_ids must each have appeared in a get_filter_tree, views-list or report result earlier in this session\./.test(O)).toBe(true);
    expect(O.includes("The audit line of any scoped read names the result the id came from (\"scope: Paid Search 1234567, from the filter tree\"")).toBe(true);
    expect(O.includes("Never scope to a virtual group; the tree marks them")).toBe(true);
    expect(/global filter/i.test(O)).toBe(false);
    const D = flatU(read(skillPath("dashboard")));
    expect(D.includes("A read's filter_ids and filter_group_ids must each have appeared in a get_filter_tree, views-list or report result earlier in this session")).toBe(true);
    expect(D.includes("The month reads and the prior window's Total read use the Total row only")).toBe(true);
    expect(D.includes("narrowest non-virtual scope the tree offers for this project, chosen from the tree")).toBe(true);
  });
  test("the renderer refuses a scoped read that names no source", () => {
    const d = load("dashboard.dtc");
    d.reads[2].scope = "rows scoped to Paid Search 1234567, totals all channels";
    const r = render(d);
    expect(r.code).toBe(2);
    expect(/a scoped read names where its id came from this session/.test(r.stderr)).toBe(true);
    d.reads[2].scope = "rows scoped to Paid Search 1234567, from the filter tree, totals all channels";
    expect(render(d).code).toBe(0);
  });
  test("the name check flags a six- or seven-digit id outside fixtures, and passes the synthetic set, figures, colours and commits", () => {
    // Invented ids outside the synthetic set (the digits of pi and e), assembled at run time so this file never trips
    // the check it tests.
    const invented = ["31", "41", "592"].join("");
    expect(scanIds(skillPath("x"), `scope: Unknown Source ${invented}, from the filter tree`)).toHaveLength(1);
    expect(scanIds("docs/x.md", `its id, **${["27", "18", "281"].join("")}**, is`)).toHaveLength(1);
    expect(scanIds("eval/synthetic-fixtures/x.json", `"id": ${invented}`)).toEqual([]);
    expect([...SYNTHETIC_FILTER_IDS].sort()).toEqual(["1234567", "7654321"]);
    for (const ok of ["scope refused: filter_group_ids 1234567", "$412,880.50 and 412880.5", "color:#697386", "commit 2406944 on main",
      "zip 2 (`7971326`)", "{ encoding: \"utf8\", timeout: 120000 }", "}, 300000);"]) expect(scanIds("docs/x.md", ok), ok).toEqual([]);
  });
  test("the reading: ids come from this session's tree, none assumed the same on every project, a virtual group refused", () => {
    const O = flat(read(docPath("output-formatting")));
    expect(O.includes("Scope ids come from this session's filter tree.")).toBe(true);
    expect(O.includes("No id is carried over, remembered or assumed to be the same on every project")).toBe(true);
    expect(O.includes("Unknown Source is one: the reporting tool refuses an id that is \"unknown, wrong kind, or virtual\"")).toBe(true);
  });
});

describe("Independent reads go out together", () => {
  test("the dashboard and the briefing say so, with the audit count", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/Independent reads go out together\. The calendar-month totals, the prior window's Total read and the first-time read do not depend on each other/.test(D)).toBe(true);
    expect(D.includes("issue them in one batch of parallel calls, never one after another, so the wait is the longest single read, not the sum")).toBe(true);
    expect(D.includes("\"reads issued together: <n>\"") && D.includes("The read budget and the one-window rule are unchanged.")).toBe(true);
    expect(flat(read(skillPath("briefing"))).includes("Reads issued together: <n> (<the read keys in the largest batch>)")).toBe(true);
  });
  test("goldens: the dashboard audit lines carry the count and the session's window line", () => {
    expect(read(golden("briefing", "briefing-then-dashboard.dtc.md")).includes("· window: 2026-09-02 to 2026-10-01, calculated by Attribution (as of 2026-10-08, horizon 7 days), the briefing's · ")).toBe(true);
    expect(read(golden("briefing", "briefing-then-dashboard.dtc.md")).includes("· reads issued together: 9 (R3, R4, R6 to R12) ·")).toBe(true);
    expect(read(golden("dashboard", "dashboard.b2b.md")).includes("· reads issued together: 7 (R3, R5 to R10) ·")).toBe(true);
  });
});
