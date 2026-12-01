import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { unlabeledConnectionFigures } from "./helpers/jargon.js";
import { docPath, golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The first-time read follows the attribution type it ran with (always-on rule 2 amended in place), the page's
// conversion-rate change in points, the served note beside the first figure it covers, the empty-channel and token
// records, the vocabulary.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "dashboard.dtc.json");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = () => JSON.parse(readFileSync(FX, "utf8"));
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
function render(d: any): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const forward = (end: string) => {
  const d = load();
  Object.assign(d.first_time, { direction: "forward", type_source: "report", end, view: '"Net Revenue" (5678)' });
  return d;
};

describe("The first-time read follows the attribution type it ran with", () => {
  const CLAUSE = /served only, on the attribution type the report ran with/;
  test("always-on rule 2 is amended in place in every statement and mirror; the backward-only clause is gone", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(CLAUSE.test(t), f).toBe(true);
      expect(/served only, on a backward view, with the lookback named/.test(t), f).toBe(false);
      expect(/on a forward run with the type named and never a lookback, read like a cohort/.test(t), f).toBe(true);
    }
    expect(/The split's figures are served only, on the attribution type the report ran with/.test(flat(read(skillPath("pick-conversion-event"))))).toBe(true);
  });

  test("the skill reads the type on every call, matched loosely, the views list standing in when it is absent", () => {
    const N = flat(read(skillPath("new-vs-returning-split")));
    expect(/It runs with the view's attribution type, and says which\. It runs with the saved view's attribution type/.test(N) && /read on every call/.test(N)).toBe(true);
    expect(/matched loosely: an "Attribution Type:" field in the lines under the title, wherever it sits in them/.test(N)).toBe(true);
    expect(/type from the views list: no Attribution Type line in the output/.test(N)).toBe(true);
    expect(/Backward views only/.test(N) || /A forward view is not used/.test(N)).toBe(false);
    // The served settings line carries the field mid-line, so a line-start match would miss it.
    expect(/^Attribution Model: Linear \| Attribution Type: Backward \|/m.test(read("plugin/evals/_mocks/attribution/get_first_time_purchasers_report.md"))).toBe(true);
  });

  test("golden, forward: the type in the audit line from the report, no lookback, the one sentence after the first figure, the young week provisional", () => {
    const G = read(golden("new-vs-returning-split", "new-vs-returning-split.forward.md"));
    const p1 = G.slice(G.indexOf("## Part 1"), G.indexOf("## Part 2"));
    const audit = p1.match(/`Audit: [^`]+`/)![0];
    expect(audit.includes("Attribution Type: Forward (from the report) · forward: no lookback")).toBe(true);
    expect(/lookback \d+/.test(audit)).toBe(false);
    const s = "Counted forward from each visit: each period holds what that period's visits went on to produce, so recent periods are still accruing: their first-time purchases are undercounted, CAC (New) reads high and the new-versus-returning split isn't settled yet; I compare periods only at the same age, and forward accrual has no cap, so older periods can still grow.";
    expect(p1.split(s).length - 1).toBe(1);
    expect(p1.indexOf("Your first-time CAC is $100.00") < p1.indexOf(s)).toBe(true);
    expect(p1.includes("| Oct 12 to Oct 18 (not final yet, still coming in) |")).toBe(true);
    expect(/settled/.test(p1.replace("isn't settled yet", ""))).toBe(false);
    expect(unlabeledConnectionFigures(G, true)).toEqual([]);
    const p2 = G.slice(G.indexOf("## Part 2"));
    expect(p2.includes("Attribution Type: Forward (from the views list: no Attribution Type line in the output) · forward: no lookback")).toBe(true);
  });

  test("golden, backward: the type the report ran with, then the lookback", () => {
    const g = read(golden("new-vs-returning-split", "new-vs-returning-split.acme-2026-10-11.md"));
    expect(g.includes("· Attribution Type: Backward (from the report) · lookback 30 days (from the header) ·")).toBe(true);
  });

  test("the page: a forward first-time read fills the tile, its basis in the appendix; provisional only inside the settling horizon", () => {
    const settled = render(forward("2026-10-01"));
    expect(settled.code, settled.stderr).toBe(0);
    const a = decode(settled.html);
    expect(a.includes('Cost to win a new customer, on "Net Revenue" (5678): Attribution Type: Forward (from the report). Each period holds what its visits went on to produce, so recent first-time purchases are undercounted and the cost reads high; forward accrual has no cap, so it can still change.')).toBe(true);
    expect(a.includes("not final yet")).toBe(false);
    const young = render(forward("2026-10-05"));
    expect(young.code, young.stderr).toBe(0);
    const y = decode(young.html);
    expect(y.includes("Not final yet, still coming in: the read ends Oct 5, 2026, inside the 7-day settling horizon.")).toBe(true);
    expect(y.includes("210.5 first orders, 64.2% of revenue · not final yet, still coming in")).toBe(true);
    const nv = forward("2026-10-01");
    nv.first_time.type_source = "views list";
    expect(decode(render(nv).html).includes("Attribution Type: Forward (from the views list: no Attribution Type line in the output)")).toBe(true);
    const noEnd = forward("2026-10-01");
    delete noEnd.first_time.end;
    expect(render(noEnd).stderr.includes("first_time: a forward read needs end, its last day, for the provisional mark")).toBe(true);
    const back = render(load());
    expect(decode(back.html).includes("Attribution Type: Backward (from the report).")).toBe(true);
  });

  test("the dashboard skill, the contract and the look-forward doc take the session's view", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/On the session's view, forward or backward: the report runs with the view's attribution type/.test(D) && /the tile shows "not read yet" only when the read did not run/.test(D)).toBe(true);
    expect(/it runs on a backward view only/.test(D)).toBe(false);
    expect(/`direction` is the type the report ran with/.test(read(docPath("visual-exports")))).toBe(true);
    expect(/First-time purchasers runs with the view's attribution type;/.test(read(docPath("look-forward-attribution")))).toBe(true);
  });
});

describe("The page's own conversion-rate change is in percentage points", () => {
  test("the box, the markdown and the appendix: pts, never a relative percent", () => {
    const r = render(load());
    expect(r.html.includes('<span class="dn">▼ 0.17 pts</span> vs Aug 3 to Sep 1 (2.31%)')).toBe(true);
    expect(r.md.includes("**2.14%** ▼ 0.17 pts vs Aug 3 to Sep 1 (2.31%)")).toBe(true);
    const a = decode(r.html);
    expect(a.includes("conversion rate as new - old, in percentage points") && a.includes("conversion rate -0.17 pts")).toBe(true);
    expect(/conversion rate -7\.4%/.test(a)).toBe(false);
  });
});

describe("The served note beside the first figure it covers", () => {
  test("the cohort golden: quoted inside the first covered figure's sentence, the phrase once", () => {
    const g = noComments(read(golden("cohort-payback-review", "dashboard-hidden.served-note.md")));
    expect(g.includes(`3 of 4 cohorts have paid back (the report notes: "Not in the Attribution dashboard: paid-back count, newest-vs-prior trend."; computed by Attribution's reporting connection, not by the brain), median payback age M2.`)).toBe(true);
    expect(g.split("not by the brain").length - 1).toBe(1);
  });
  test("new vs returning: the note quoted at the first covered figure, and the brain's own tile sentence left out", () => {
    const g = noComments(read(golden("new-vs-returning-split", "new-vs-returning-split.served-note.md")));
    expect(g.includes(`Your first-time CAC was $80.00 (the report notes: "Not in the Attribution dashboard: CAC (New) and First-Time ROAS.`)).toBe(true);
    expect(g.split("not by the brain").length - 1).toBe(1);
    expect(/is a dollar amount \(first-time revenue minus spend\), not a ratio/.test(g)).toBe(false);
    expect(unlabeledConnectionFigures(read(golden("new-vs-returning-split", "new-vs-returning-split.served-note.md")), true)).toEqual([]);
  });
  test("the contract: beside the first figure, the literal match, the tile sentence dropped when the note carries it", () => {
    const O = flat(read(docPath("output-formatting")));
    expect(/beside the first figure the note covers \(the docs put the note under the Summary\)/.test(O)).toBe(true);
    expect(/The match is the literal "Not in the Attribution dashboard:"\./.test(O)).toBe(true);
    expect(/the quote carries that, and the brain's own tile sentence is left out/.test(O)).toBe(true);
  });
});

describe("The token retry and the empty channel, recorded", () => {
  test("the brain never sends an empty filter group, whichever tool the read uses", () => {
    for (const f of [docPath("cohort-payback-discipline"), docPath("output-formatting")])
      expect(/never send an empty filter group \(the server refuses one\)/i.test(read(f).replace(/\*/g, "").replace(/\s+/g, " ")), f).toBe(true);
  });
});

describe("Vocabulary: the Attribution dashboard for theirs", () => {
  test("Break-Even age is on the Attribution dashboard, everywhere the skills say where it is", () => {
    for (const f of [docPath("output-formatting"), skillPath("recap"), skillPath("briefing"),
      skillPath("cohort-payback-review"), skillPath("break-even-payback-by-channel")]) {
      expect(/Break-Even age is on the Attribution dashboard/.test(flat(read(f))), f).toBe(true);
      expect(/Break-Even age is on the dashboard\b/.test(flat(read(f))), f).toBe(false);
    }
    expect(read(golden("cohort-payback-review", "dashboard-hidden.served-note.md")).includes("also on the Attribution dashboard, in the BE column")).toBe(true);
  });
  test("no carrier calls our tile the dashboard's cost to win a new customer tile", () => {
    for (const f of [skillPath("dashboard"), docPath("visual-exports"), docPath("output-formatting")])
      expect(/dashboard's cost to win a new customer tile/i.test(read(f).replace(/> One note on 'the dashboard's cost to win a new\s+> customer tile'/, "")), f).toBe(false);
  });
});

describe("The record and the version", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
