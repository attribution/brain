import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface } from "./helpers/jargon.js";
import { delivered, docPath, golden, goldenPath, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Judgment steps that varied between runs become listed rules. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const SNVS = docPath("small-n-verdict-suppression");
/** The ladder's rungs, in the ruled order: each found, each after the one before. */
const RUNGS = [/tracking hold by rule/i, /any other hold/i, /purpose/i, /age and activity/i, /test-eligible/i];
const ladderInOrder = (t: string) => {
  const at = RUNGS.map((r) => t.search(r));
  return at.every((x) => x >= 0) && at.every((x, i) => i === 0 || x > at[i - 1]);
};

/** The fixed summary-channel test (orientation step 4), as written, over served top-level rows. Whole cents. */
type Row = { name: string; spend: number; revenue: number };
function summaryTest(rows: Row[], total: Row, local = false): { a: string[]; b: string[] | "not run" | "unexplained" | "none" } {
  const c = (x: number) => Math.round(x * 100);
  const paid = rows.filter((r) => c(r.spend) > 0);
  const a = paid.filter((r) => paid.some((o) => o !== r && c(o.spend) === c(r.spend)) || (c(r.spend) === c(total.spend) && paid.some((o) => o !== r))).map((r) => r.name);
  if (local) return { a, b: "not run" };
  const excess = rows.reduce((s, r) => s + c(r.revenue), 0) - c(total.revenue);
  if (excess <= 0) return { a, b: "none" };
  const single = rows.filter((r) => c(r.revenue) === excess).map((r) => r.name);
  if (single.length) return { a, b: single };
  const flagged = rows.filter((r) => a.includes(r.name)).reduce((s, r) => s + c(r.revenue), 0);
  const plusOne = rows.filter((r) => !a.includes(r.name) && flagged + c(r.revenue) === excess).map((r) => r.name);
  return { a, b: plusOne.length === 1 ? plusOne : "unexplained" };
}

function fixtureRows(): { rows: Row[]; total: Row } {
  const mock = read("plugin/evals/_mocks/attribution/get_dashboard_report.md");
  const money = (s: string) => Number(s.replace(/[*$,]/g, ""));
  const rows: Row[] = [];
  let total: Row | null = null;
  for (const line of mock.split("\n")) {
    const cells = line.split("|").map((x) => x.trim());
    if (cells.length < 11 || !/^\*{0,2}\$/.test(cells[2]) || cells[1].startsWith("·")) continue;
    const r = { name: cells[1].replace(/\*/g, ""), spend: money(cells[2]), revenue: money(cells[9]) };
    if (r.name === "Total") total = r; else rows.push(r);
  }
  return { rows, total: total! };
}

describe("The tracking hold is a rule", () => {
  const S = flat(read(SNVS));
  test("the four checks, every surface without the calculation tool, ahead of the existing hold", () => {
    expect(/The tracking hold, by rule \(both brains; ahead of every other hold\)/.test(S)).toBe(true);
    for (const re of [/its served spend is at or above the verdict minimum spend/, /its served orders \(DTC\) or won deals \(B2B\) are zero/,
      /its parent campaign's served orders \(won deals\) are above zero/, /a sibling line under the same parent has served spend of \$0\.00 and served orders \(won deals\) above zero/]) {
      expect(re.test(S), String(re)).toBe(true);
    }
    expect(/The briefing runs them through the page's status rules/.test(S) && /where the connection does not offer the status tool, the briefing says the test was not run there/.test(S)).toBe(true);
    expect(S.indexOf("The tracking hold, by rule") < S.indexOf("Tracking holds come first (")).toBe(true);
  });
  test("held lines keep their spend under Held for tracking; the hold ends at a dated re-check; never a test", () => {
    expect(/still shows each held line's spend in the leak section under its own heading, Held for tracking, so a real leak is never hidden/.test(S)).toBe(true);
    expect(/The hold ends at the tagging re-check, a date the plan carries \(the settling horizon from today, by the code tool/.test(S)).toBe(true);
    expect(/A held line never enters a test/.test(S)).toBe(true);
  });
  test("the ladder: one home in the small-N doc, its rungs in the ruled order; the briefing and the keyword leak report point at it", () => {
    expect(S.includes("For a line with spend and a zero, the first rung that applies decides:")).toBe(true);
    expect(ladderInOrder(S.slice(S.indexOf("the first rung that applies decides")))).toBe(true);
    expect(/its age and activity, where the skill reads them \(\.\.\/keyword-leak-report\/SKILL\.md, step 5b\)/.test(S)).toBe(true);
    expect(flat(read(skillPath("briefing"))).includes("That section's ladder decides any line with spend and a zero first")).toBe(true);
    const k = flat(read(skillPath("keyword-leak-report")));
    expect(/Each such line goes down the ladder first \(\.\.\/\.\.\/small-n-verdict-suppression\.md, Verdicts vs test-eligibility\)/.test(k)).toBe(true);
  });
  test("applied in the briefing (before the existing hold), the leak finder, the keyword leak report and the dashboard", () => {
    const b = flat(read(skillPath("briefing")));
    expect(/The tracking hold by rule comes before everything \(\.\.\/\.\.\/small-n-verdict-suppression\.md\)/.test(b) && b.includes("That section's ladder decides any line with spend and a zero first")).toBe(true);
    // 6(c): the four conditions have one home, the small-N doc; the briefing points at its ladder and restates none.
    expect(/whose \$0\.00-spend sibling/.test(b)).toBe(false);
    expect(/10b\. The tracking hold, by rule, before any label \(\.\.\/\.\.\/small-n-verdict-suppression\.md\)/.test(flat(read(skillPath("profit-leak-finder"))))).toBe(true);
    expect(/The tracking hold by rule comes first \(\.\.\/\.\.\/small-n-verdict-suppression\.md\)/.test(flat(read(skillPath("keyword-leak-report"))))).toBe(true);
    expect(/Held for tracking \(\.\.\/\.\.\/small-n-verdict-suppression\.md\)/.test(flat(read(skillPath("dashboard")))) && /labeled "tracking hold" wherever the page labels a line/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    // 6(d): the leak finder and the dashboard point at the ladder too, and restate none of the four conditions.
    const p = flat(read(skillPath("profit-leak-finder"))), d = flat(read(skillPath("dashboard")));
    expect(/whose \$0\.00-spend sibling/.test(p) || /one sentence names the catch-all line and the parent/.test(p)).toBe(false);
    expect(/the ladder holds for tracking/.test(p) && /stays listed under Held for tracking/.test(p)).toBe(true);
    expect(/\(the four-part rule\)/.test(d) || /never a leak, a zero or a test, and its spend stays on the page/.test(d)).toBe(false);
    expect(/A line the reads hold for tracking, by the ladder there, is labeled/.test(d)).toBe(true);
  });
  for (const [brain, unit, floor] of [["dtc", "orders", "$25"], ["b2b", "won deals", "$5,000"]] as const) {
    test(`golden (${brain}): one sentence names the catch-all and the parent; spend under Held for tracking; the dated tagging check`, () => {
      const g = noComments(read(goldenPath(`tracking-hold.${brain}.md`)));
      expect(new RegExp(`spent with no ${unit}, while [^.]+, a no-spend line under the same campaign, [^,]+, holds that campaign's ${unit}`).test(g)).toBe(true);
      const held = g.slice(g.indexOf("### Held for tracking"));
      expect(held.length > 0 && /\$[\d,]+\.\d{2} of spend, 0\.0 /.test(held)).toBe(true);
      expect(/^Next: check the tagging on /m.test(g) && /\(the brain's calculation: today plus your \d+-day/.test(g) && /the hold ends then/.test(g)).toBe(true);
      expect(g.includes(`verdict minimum spend ${floor} (generic)`)).toBe(true);
      expect(/\b(cut|pause test|holdout)\b/i.test(held)).toBe(false);
      expect(bannedOnSurface(read(goldenPath(`tracking-hold.${brain}.md`)))).toEqual([]);
    });
  }
});

describe("The summary-channel test: one fixed test, two parts, always run", () => {
  const O = flat(delivered(read(skillPath("orientation"))));
  test("orientation step 4 states both parts, the zero-spend exclusion, the Total clause, whole cents, the local line", () => {
    expect(/Flag suspected summary channels: one fixed test, two parts, always run \(FLAG, never auto-exclude\)/.test(O)).toBe(true);
    expect(/Only rows with spend above \$0\.00 take part \(two \$0\.00 rows are never a match/.test(O)).toBe(true);
    expect(/equals the served Total's spend only when another top-level row also has spend above \$0\.00/.test(O)).toBe(true);
    expect(/\(b\) The revenue gap, by the code tool, in whole cents/.test(O)).toBe(true);
    expect(/flag the single row whose revenue equals the excess/.test(O) && /else the one row that, added to the rows \(a\) flagged, accounts for it/.test(O)).toBe(true);
    expect(O.includes('"The revenue check for summary channels needs a calculation, so it was not run here."')).toBe(true);
  });
  test("the briefing and the weekly pacing review use orientation's test", () => {
    expect(/orientation's fixed summary-channel test \(step 4: both parts, always run/.test(flat(read(skillPath("briefing"))))).toBe(true);
    expect(/orientation step 4: the fixed test in two parts/.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(true);
  });
  test("the test as written, on the eval fixture: Direct Traffic and Unknown Source at $0.00 are not flagged, nothing is", () => {
    const { rows, total } = fixtureRows();
    expect(rows.map((r) => r.name)).toEqual(["Google Ads: Acme", "Meta Ads: Acme", "Direct Traffic", "Unknown Source"]);
    expect(summaryTest(rows, total)).toEqual({ a: [], b: "none" });
  });
  test("with a synthetic summary row both parts flag it; on a local surface only (a) runs", () => {
    const { rows, total } = fixtureRows();
    const withSummary = [...rows, { name: "Paid Traffic", spend: 12000, revenue: 18900 }];
    expect(summaryTest(withSummary, total)).toEqual({ a: ["Paid Traffic"], b: ["Paid Traffic"] });
    expect(summaryTest(withSummary, total, true)).toEqual({ a: ["Paid Traffic"], b: "not run" });
    // One paid channel: its spend equals the Total and it is not flagged.
    expect(summaryTest([{ name: "Google", spend: 500, revenue: 900 }, { name: "Direct", spend: 0, revenue: 100 }], { name: "Total", spend: 500, revenue: 1000 }).a).toEqual([]);
  });
  test("golden: the three parts carry the outcomes the test gives, with the arithmetic in the audit line", () => {
    const g = noComments(read(golden("briefing", "summary-channels.fixed-test.md")));
    const part = (n: number) => g.slice(g.indexOf(`## Part ${n}`), n < 3 ? g.indexOf(`## Part ${n + 1}`) : undefined);
    expect(part(1).includes("No line looks like a summary channel that re-counts others.")).toBe(true);
    expect(part(1).includes("(b) $48,000.00 - $48,000.00 = $0.00, no excess, the brain's calculation")).toBe(true);
    expect(/Direct Traffic|Unknown Source/.test(part(1))).toBe(false);
    expect(part(2).includes("1 line looks like a summary channel that re-counts others: Paid Traffic.")).toBe(true);
    expect(part(2).includes("(b) $66,900.00 - $48,000.00 = $18,900.00 = Paid Traffic's revenue, the brain's calculation")).toBe(true);
    expect(part(3).includes("The revenue check for summary channels needs a calculation, so it was not run here.") && part(3).includes("(b) not run (local surface)")).toBe(true);
    expect(/\brollup\b/i.test(g.replace(/`Audit:[^`]*`/g, ""))).toBe(false);
    expect(bannedOnSurface(read(golden("briefing", "summary-channels.fixed-test.md")))).toEqual([]);
  });
});

describe("The settings source is a fixed audit-line field", () => {
  const FIVE = ["from this Project", "from the attached file", "from the task prompt", "said in this chat", "generic (none saved)"];
  test("the briefing's template names the five sources first, then the items that are yours", () => {
    expect(read(skillPath("briefing")).includes(`Settings: <${FIVE.join(" | ")}>; yours: <the items set, each "(yours)", or none>.`)).toBe(true);
    const s = flat(read(docPath("settings")));
    expect(/The audit line's settings field names the source first\. Each output's audit line carries one settings field/.test(s)).toBe(true);
    for (const w of FIVE) expect(s.includes(`"${w}"`), w).toBe(true);
  });
  test("every new golden's audit line opens its settings field with one of the five", () => {
    for (const f of ["tracking-hold.dtc.md", "tracking-hold.b2b.md", "summary-channels.fixed-test.md"]) {
      const fields = [...read(goldenPath(f)).matchAll(/Settings: ([^;`]+);/g)].map((m) => m[1]);
      expect(fields.length, f).toBeGreaterThan(0);
      for (const x of fields) expect(FIVE.includes(x), `${f}: ${x}`).toBe(true);
    }
  });
});

describe("The record", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
