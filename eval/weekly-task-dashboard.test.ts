import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The dashboard on the weekly task; the briefing made deterministic where the page already is:
// the scheduled-run rule amended, the weekly prompt and push line, one study window, the flag line,
// the page's status rules in the briefing, scope ids, the close's scheduling check, the plan paragraph once, the
// partial current month.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const VIS = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = (n = "dashboard.dtc") => JSON.parse(readFileSync(path.join(VIS, `${n}.json`), "utf8"));
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function render(d: any): { code: number; stderr: string; html: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const html = existsSync(path.join(dir, "exports/pages/p.html")) ? readFileSync(path.join(dir, "exports/pages/p.html"), "utf8") : "";
  return { code: r.status ?? -1, stderr: r.stderr, html };
}
const status = (d: any) => spawnSync("python3", [RENDER, "-", "--status"], { input: JSON.stringify(d), encoding: "utf8" });
function pageWord(html: string, name: string): string {
  const m = html.match(new RegExp(`<div class="gr8 crow" role="row"><span role="cell">${reEsc(name)}</span>(?:<span[^>]*>[^<]*</span>){6}<span role="cell">(?:<span class="tag [^"]+">([^<]+)</span>)?</span></div>`));
  return m ? m[1] ?? "no word" : "(not drawn)";
}

describe("The dashboard on the weekly task", () => {
  test("rule 11 amended in place, in the rules file", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(/A scheduled run is read-only: it writes nothing to the customer's folder or the brain's state and makes no save offer/.test(t), f).toBe(true);
      expect(/handed over inside the run's own session as the output skill's chat step hands it over, the push line naming it in the same sentence as its figure/.test(t), f).toBe(true);
      expect(/one line says the page was built but could not be delivered here and that the same request in a chat builds it from the same reads/.test(t), f).toBe(true);
    }
  });
  test("the weekly prompt builds the dashboard; the morning check's doesn't; existing weekly tasks are offered the change", () => {
    const W = flat(read(skillPath("weekly-pacing-review")));
    expect(W.includes("For <account> (project <id>): weekly briefing: what changed, what is due, and what to do next, and build the dashboard.")).toBe(true);
    expect(W.includes("For <account> (project <id>): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.")).toBe(true);
    expect(/The weekly briefing carries the page(?: \([^)]*\))?\. Its prompt ends "and build the dashboard"/.test(W) && /Shall I add the dashboard to your Acme weekly briefing\?/.test(W)).toBe(true);
    expect(/The weekly briefing carries the dashboard:/.test(flat(read("docs/quickstart/plugin.md"))) && /The morning check doesn't build one/.test(flat(read("docs/quickstart/plugin.md")))).toBe(true);
  });
  test("golden: the push line names the page with its one figure; the delivery-failure line; the update offer", () => {
    const G = read(golden("orientation", "scheduled-run.weekly-dashboard.md"));
    const p1 = G.slice(G.indexOf("## Part 1"), G.indexOf("## Part 2"));
    const last = p1.trimEnd().split("\n").pop()!;
    expect(last).toBe("Acme weekly briefing: revenue $77,556.25 in the settled 30 days, up 33.0% on the 30 before; the dashboard is in this run.");
    expect(last.length).toBeLessThan(200);
    expect(p1.includes("Here's your dashboard for Sep 2 to Oct 1, 2026.\n") && p1.includes("scheduled run: nothing written or saved")).toBe(true);
    expect(/acme-dashboard-|\.html\b/.test(p1), "a page is shown, never handed over: no file is named").toBe(false);
    const p2 = G.slice(G.indexOf("## Part 2"), G.indexOf("## Part 3")).trimEnd().split("\n").pop()!;
    expect(p2).toBe("Acme weekly briefing: the dashboard was built but could not be delivered here; ask for it in a chat and I'll build it from the same reads.");
    const p3 = G.slice(G.indexOf("## Part 3"));
    expect(p3.includes("Shall I add the dashboard to your Acme weekly briefing, and use 3x in it and in your Acme morning check?")).toBe(true);
    expect(p3.includes("Nothing else in either task changed.")).toBe(true);
  });
});

describe("One window, defined once; the page reuses the briefing's reads", () => {
  test("the shared text in basis selection, cited by the briefing, the dashboard, the recap and the weekly run", () => {
    const W = flat(read(docPath("basis-selection")));
    expect(/the 30 days ending the settling horizon before the session's as-of date/.test(W) && /never "four weeks", "the last few weeks"/.test(W)).toBe(true);
    expect(/## The study window(?: \([^)]*\))?\n/.test(read(docPath("basis-selection")))).toBe(true);
    for (const f of [skillPath("briefing"), skillPath("dashboard"), skillPath("recap"), skillPath("weekly-pacing-review")])
      expect(read(f).includes("../../basis-selection.md`, The study window"), f).toBe(true);
  });
  test("golden: a briefing then a page have one window and no duplicate read; the audit names the reused reads", () => {
    const g = noComments(read(golden("briefing", "briefing-then-dashboard.dtc.md")));
    const brief = g.slice(g.indexOf("## Part 1"), g.indexOf("## Part 2"));
    const page = g.slice(g.indexOf("## Part 2"));
    const bDates = brief.match(/(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/)!;
    expect(page.includes(`window: ${bDates[1]} to ${bDates[2]}, calculated by Attribution (as of 2026-10-08, horizon 7 days), the briefing's`)).toBe(true); // the window line
    expect(page.includes("reused from the briefing: R1, R2, R5, R13")).toBe(true);
    // The window the renderer computes for the session's as-of date is the briefing's main read.
    const d = load();
    expect([d.window.start, d.window.end]).toEqual([bDates[1], bDates[2]]);
    const reused = [1, 2, 5, 13];
    const reads = (page.match(/new reads: ([^·]+)/)![1]).trim();
    for (const r of reused) expect(new RegExp(`\\bR${r}\\b`).test(reads)).toBe(false); // no read run twice
  });
  test("6(d): the read numbering has one home, the briefing's: a reused read keeps its number, the page's own take the numbers left free", () => {
    // The goldens' form; the renderer refuses gaps in the keys, so a page's own
    // reads are never numbered after the briefing's last until that later change.
    const D = flat(read(skillPath("dashboard")));
    expect(/audit line names them by the briefing's numbers \("reused from the briefing: R1, R2, R5, R6"\); the page's own reads take the numbers left free, from R1 up, so its keys run with no gaps/.test(D)).toBe(true);
    expect(/after the briefing's last/.test(D)).toBe(false);
    // When the page's reads cannot fill every number up to the highest reused one, the keys run from R1 in the page's
    // own order and the audit line names a reused read by both numbers, so the renderer never sees a gap.
    expect(/When they cannot fill every number up to the highest reused one \(a page read failed or was refused\), the keys run from R1 in the page's own order, and the audit line names each reused read by both numbers \("R12, the briefing's R13"\)/.test(D)).toBe(true);
    const g = noComments(read(golden("briefing", "briefing-then-dashboard.dtc.md")));
    expect(/new reads: R3, R4, R6 to R12/.test(g)).toBe(true);
  });
  test("the page marks a reused read in its appendix", () => {
    const d = load();
    d.reads[0].reused = "briefing";
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.html.includes("<p>Reused from the briefing (the same window; not run again).</p>")).toBe(true);
  });
});

describe("The flag line, the close's scheduling check, the plan paragraph once", () => {
  const B = flat(read(skillPath("briefing")));
  test("the briefing flags spend changes at the 50% flag line, never the 25% step cap", () => {
    expect(/a change above the spend-change flag line \(recentspendchangeshare, 50% generic, the same line the dashboard's "settling" word uses; never the 25% step cap, which bounds prescribed moves only/.test(B)).toBe(true);
    const g = read(golden("briefing", "briefing.flag-and-close.dtc.md"));
    expect(g.includes("flag line 50% (generic)") && g.includes("Search - Generic moved +2.7% and Search - Brand +5.0%, under the line, not flagged")).toBe(true);
    expect(/flag line 25%/.test(g)).toBe(false);
  });
  test("the close lists scheduled tasks first and says both are scheduled when they are", () => {
    expect(/List first(?: \([^)]*\))?: with a scheduling tool in the session, the close lists the existing scheduled tasks before writing this line/.test(B)).toBe(true);
    const g = read(golden("briefing", "briefing.flag-and-close.dtc.md"));
    const s7 = g.slice(g.indexOf("## 7. "));
    // The listing's audit line follows the statement.
    expect(s7.replace(/`Audit:[^`]*`/g, "").trimEnd().endsWith("Your morning check and weekly briefing are already scheduled.")).toBe(true);
    expect(/I can run a morning check for you/.test(s7)).toBe(false);
    expect((s7.match(/I can give you this plan as a file to keep/g) ?? []).length).toBe(1);
  });
  test("the plan-file paragraph is said once, in section 7", () => {
    expect(/Section 7's save offers become statements, each through the gate as usual, each said once, in section 7 only\b/.test(B)).toBe(true);
    const g = read(golden("briefing", "briefing.flag-and-close.dtc.md"));
    expect((g.match(/I can give you this plan as a file to keep/g) ?? []).length).toBe(1);
  });
});

describe("The briefing's status words come from the page's rules", () => {
  test("the status mode writes nothing and agrees with the page on every row of the fixture", () => {
    for (const n of ["dashboard.dtc", "dashboard.large.dtc"]) {
      const d = load(n);
      const r = status(d);
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout.startsWith("Status words (the brain's calculation: the page's status rules")).toBe(true);
      const page = render(d);
      expect(page.code, page.stderr).toBe(0);
      const rows = r.stdout.split("\n").filter((l) => l.startsWith("- "));
      expect(rows.length).toBeGreaterThan(5);
      for (const l of rows) {
        const m = l.match(/^- (.+) \(([^()]+)\): ([a-z ]+?)(?:, |$)/)!;
        expect(m, l).not.toBeNull();
        expect(pageWord(page.html, m[1]), `${n}: ${m[1]}`).toBe(m[3]);
      }
    }
  });
  test("the status mode needs only the rows, not a page; it refuses unserved figures", () => {
    const d = load();
    const slim = { meta: d.meta, settings: d.settings, presence: d.presence, channels: d.channels };
    expect(status(slim).status).toBe(0);
    const bad = JSON.parse(JSON.stringify(slim));
    bad.channels[1].campaigns[0].orders = "many";
    const r = status(bad);
    expect(r.status).toBe(2);
    expect(r.stderr.includes("Search / Search - Brand: orders must be the served number")).toBe(true);
  });
  test("the briefing pastes the status lines as the brain's calculation; a connection without the status tool says the tests were not run", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/## Status words, by the page's rules(?: \([^)]*\))?\n/.test(read(skillPath("briefing")))).toBe(true);
    expect(/pass them, as rows, to the renderer's status mode, getbrainstatuswords, which reads no Attribution data/.test(B)).toBe(true);
    expect(/python3|render\.py/.test(B.slice(B.indexOf("## Status words, by the page's rules"), B.indexOf("Beat 2 re-runs the status rules")))).toBe(false);
    // The renderer runs the rules; when it cannot, nothing stands in for it.
    expect(/When the mode cannot run \(the connection does not offer getbrainstatuswords, or the call still fails for a reason that is not the rows after one more try;/.test(B) && /it says the hold, zero and stopped tests were not run here/.test(B)).toBe(true);
    expect(/The briefing runs them through the page's status rules \(\.\.\/briefing\/SKILL\.md, Status words, by the page's rules\), the renderer's status mode, as the brain's calculation/.test(flat(read(docPath("small-n-verdict-suppression"))))).toBe(true);
  });
});

describe("Scope ids; the partial current month", () => {
  test("scope ids come from this session's filter tree, never from an example, a golden or an earlier session", () => {
    const O = flat(read(docPath("output-formatting")));
    expect(/Scope ids come from this session's filter tree(?: \([^)]*\))?\. Every filterids or filtergroupids value a read passes is taken from getfiltertree/.test(O) && /never from an example, a golden or an earlier session/.test(O)).toBe(true);
  });
  test("golden: October counted but not compared; never 'paid back in its first month' of a young cohort", () => {
    const g = noComments(read(golden("cohort-payback-review", "cohort-payback.partial-month.md")));
    expect(g.includes("October is 8 days old and is counted but not compared (the brain's calculation: Oct 1 to Oct 8, 2026")).toBe(true);
    expect(/paid back in (its|their) first month/i.test(g)).toBe(false);
    expect(/A partial current month(?: \([^)]*\))?\.(?:\*\*)?\s+When the cohort read includes the\s+current month, it is younger than a month/.test(read(skillPath("cohort-payback-review")))).toBe(true);
  });
});
