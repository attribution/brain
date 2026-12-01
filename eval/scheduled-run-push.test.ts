import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, golden, skillPath, withTopics } from "../scripts/plugin-paths.js";

// A scheduled run: the push, one notification, the week each form reads, the calculator it found, summary channels.
// Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const WPR = skillPath("weekly-pacing-review");
const BRIEFING = skillPath("briefing");
const ORIENTATION = skillPath("orientation");
const RUN = golden("orientation", "scheduled-run.md");
const MONDAY = golden("orientation", "monday-summary.md");
const CAL_WEEK = "(the brain's calculation: the last complete Monday to Sunday week)";
const SEVEN_DAYS = "(the brain's calculation: the last 7 complete days)";

/** A golden's Part, by its number, up to the next Part. */
function part(golden: string, n: number): string {
  const t = read(golden);
  const start = t.indexOf(`## Part ${n} `);
  const next = t.indexOf("## Part ", start + 1);
  return t.slice(start, next < 0 ? undefined : next);
}

/** The last line before "**The push" (or the Part's last line), and the quoted push text. */
function lastLineAndPush(p: string): { last: string; push: string | null } {
  const lines = p.split("\n").map((l) => l.trim()).filter(Boolean);
  const pushAt = lines.findIndex((l) => l.startsWith("**The push"));
  const last = pushAt < 0 ? lines[lines.length - 1] : lines[pushAt - 1];
  const push = pushAt < 0 ? null : lines[pushAt + 1].replace(/^> /, "");
  return { last, push };
}

/** Dollar figures in a sentence. */
const figures = (s: string) => s.match(/-?\$[\d,]+\.\d{2}/g) ?? [];

describe("The push: one sentence, one figure, no label", () => {
  test("the skill states the rule: one figure, the flip's two amounts or the profit change, under 200 characters", () => {
    const t = flat(read(WPR));
    expect(/One sentence, one figure/.test(t)).toBe(true);
    expect(/exactly one figure/.test(t)).toBe(true);
    expect(/the flip's two amounts/.test(t)).toBe(true);
    expect(/No line flipped: the week's profit change/.test(t)).toBe(true);
    expect(/under 200 characters/.test(t)).toBe(true);
    expect(/Nothing else: no list of what spent, no due line, no second figure/.test(t)).toBe(true);
  });
  test("the skill says the push is the same sentence, once, with no label in front", () => {
    const t = flat(read(WPR));
    expect(/sends that same sentence, once/.test(t)).toBe(true);
    expect(/character for character/.test(t)).toBe(true);
    expect(/No label in front of it: not "Message:"/.test(t)).toBe(true);
    expect(/An interactive session never pushes/.test(t)).toBe(true);
  });
  test("the briefing's scheduled run carries the same rule", () => {
    const t = flat(read(BRIEFING));
    expect(/one sentence written to be that line, carrying exactly one figure: a flip's two amounts/.test(t)).toBe(true);
    expect(/pushes that same sentence once, with no label in front of it/.test(t)).toBe(true);
    expect(/revenue for Oct 12 to 18 was \$96,410\.00, \$4,120\.00 more/.test(t)).toBe(false);
  });
  for (const [n, name] of [[2, "the flip case"], [5, "the no-flip case"]] as const) {
    test(`golden, ${name}: the last line is the push, one sentence, one figure or one flip, short, unlabeled`, () => {
      const { last, push } = lastLineAndPush(part(RUN, n));
      expect(push).toBe(last);
      expect(last.startsWith("Acme morning check: ")).toBe(true);
      expect(/^(Message|Summary):/i.test(push!)).toBe(false);
      expect(last.length).toBeLessThan(200);
      expect(last.split(/(?<=\.)\s+(?=[A-Z])/).length).toBe(1);
      expect(figures(last).length).toBe(n === 2 ? 2 : 1);
      if (n === 2) expect(last.includes("$51.12 to -$826.01")).toBe(true);
      else expect(/profit for Oct 12 to 18 was \$3,220\.00 more than the week before/.test(last)).toBe(true);
      expect(/spent last week|nothing is due/.test(last)).toBe(false);
    });
  }
  test("golden, the weekly briefing's last line follows the same rule", () => {
    const { last } = lastLineAndPush(part(RUN, 4));
    expect(last.startsWith("Acme weekly briefing: ")).toBe(true);
    expect(last.length).toBeLessThan(200);
    expect(figures(last)).toEqual(["$51.12", "-$826.01"]);
  });
});

describe("One notification", () => {
  test("weekly pacing carries the brain's own push and the app's setting left as set", () => {
    const t = flat(read(WPR));
    expect(/The push\. When a scheduled run's session carries a notification tool \(Claude's push notification\), the brain sends that same sentence, once/.test(t)).toBe(true);
    expect(/With no notification tool, nothing more: the app's own finish summary carries the line\./.test(t)).toBe(true);
    expect(/The notification is the app's own setting \("Notify me when this task finishes", on by default\)/.test(t)).toBe(true);
  });
  test("the create-on-yes path leaves the app's notification setting where it is", () => {
    const t = flat(read(WPR));
    expect(/the line states it as the app sets it, and the create leaves it there/.test(t)).toBe(true);
    expect(/turn(?:s|ing)? (?:the app's )?notification off/i.test(t)).toBe(false);
  });
});

describe("The week each form reads, on its audit line", () => {
  test("the skill: both scheduled forms the calendar week, the Monday summary the last 7 complete days", () => {
    const t = flat(read(WPR));
    expect(/Both scheduled forms, the morning check and the weekly briefing, read the last complete calendar week, Monday to Sunday/.test(t)).toBe(true);
    expect(t.includes(CAL_WEEK)).toBe(true);
    expect(/Its week is the last 7 complete days/.test(t)).toBe(true);
    expect(t.includes(SEVEN_DAYS)).toBe(true);
    expect(flat(read(BRIEFING)).includes(CAL_WEEK)).toBe(true);
  });
  test("the morning check's audit line names the Monday to Sunday week", () => {
    const audit = part(RUN, 2).split("\n").find((l) => l.includes("Audit: get_dashboard_comparison"))!;
    expect(audit.includes(CAL_WEEK)).toBe(true);
    expect(audit.includes("A 2026-10-12→10-18 vs B 2026-10-05→10-11")).toBe(true);
  });
  test("the weekly briefing's audit line names the Monday to Sunday week", () => {
    const audit = part(RUN, 4).split("\n").find((l) => l.includes("Audit: get_dashboard_comparison"))!;
    expect(audit.includes(CAL_WEEK)).toBe(true);
  });
  test("the Monday summary's first audit line names the last 7 complete days (a Tuesday to Monday)", () => {
    const audit = read(MONDAY).split("\n").find((l) => l.includes("Audit: get_dashboard_comparison"))!;
    expect(audit.includes(SEVEN_DAYS)).toBe(true);
    expect(audit.includes("A 2026-09-29→10-05")).toBe(true);
    expect(new Date("2026-09-29T12:00:00Z").getUTCDay()).toBe(2);
    expect(audit.includes("Monday to Sunday")).toBe(false);
  });
});

describe("The calculator a scheduled run found", () => {
  test("orientation probes each runtime on its own for a scheduled run, and names what it found and why", () => {
    const t = read(ORIENTATION);
    expect(t.includes('python3 -c pass 2>/dev/null && echo "python3 found" || echo "python3 not found"')).toBe(true);
    expect(t.includes('perl -e 1 2>/dev/null && echo "perl found" || echo "perl not found"')).toBe(true);
    expect(flat(t).includes("calculations: perl (scheduled run: python3 not found, perl found; perl, the first that answered)")).toBe(true);
  });
  test("the skill, the no-math doc and both goldens carry the wording", () => {
    expect(flat(read(WPR)).includes("(scheduled run: python3 not found, perl found; perl, the first that answered)")).toBe(true);
    expect(flat(read(docPath("no-math-discipline"))).includes("(scheduled run: python3 not found, perl found; perl, the first that answered)")).toBe(true);
    expect(/calculations: \w+ \(scheduled run: python3 (?:not )?found, perl (?:not )?found; /i.test(part(RUN, 2))).toBe(true);
    expect(/Calculations: \w+ \(scheduled run: python3 (?:not )?found, perl (?:not )?found; /.test(part(RUN, 4))).toBe(true);
  });
});

describe("Summary channels in what is running, in the briefing's words", () => {
  test("the scheduled form uses the briefing's test and its translation, never rollup on the surface", () => {
    const t = flat(read(WPR));
    expect(/Summary channels are left out, and said so in the briefing's words/.test(t)).toBe(true);
    expect(/the same test the briefing uses \(orientation step 4/.test(t)).toBe(true);
    expect(/look like summary channels that re-count others, so I have not counted them as running/.test(t)).toBe(true);
    expect(/Never "rollup" on the surface/.test(t)).toBe(true);
    expect(/\| rollup \| "a summary channel that re-counts others" \|/.test(read(docPath("output-formatting")))).toBe(true);
  });
  test("the golden's what-is-running line names the summary channel in the briefing's words", () => {
    const running = part(RUN, 2).split("\n").find((l) => l.startsWith("**What is running:**"))!;
    expect(/"Paid Traffic" looks like a summary channel that re-counts others, so I have not counted it as running\./.test(running)).toBe(true);
    expect(/rollup/i.test(running)).toBe(false);
    expect(/is a summary channel that re-counts others/.test(read(golden("briefing", "briefing.2026-Q3.md")))).toBe(true);
  });
});

describe("C15", () => {
  test("C15's PASS lines score the push, the one notification, the week and the calculator", () => {
    const t = flat(read("docs/acceptance/coldstart-chat.md"));
    expect(/one sentence, one figure/.test(t)).toBe(true);
    expect(/no "Message:" or other label in front/.test(t)).toBe(true);
    expect(/one notification arrives, not two/.test(t)).toBe(true);
    expect(/names the last complete Monday to Sunday week and the calculator it found and why/.test(t)).toBe(true);
  });
});
