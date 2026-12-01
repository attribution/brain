/**
 * Open corrections and same-baseline tests.
 *
 * openCorrections() reads a plan file's test entries and a later read's served rows, and returns every
 * entry whose reason ("why it was set") claims a zero on a line the later read shows above zero: the
 * contradiction sweep, run mechanically. sharedBaselines() returns the test pairs that share a baseline,
 * a judged-on metric and a start date (proposed merged by default). Both work on the plan file format in
 * config-resolution.md (Plan and test ledger) and on a served table with a Line and a Conversions column.
 */

export type TestEntry = { id: string; line: string; why: string; baseline: string; judgedOn: string; reCheck: string; prescribed: string };

export function testEntries(plan: string): TestEntry[] {
  const out: TestEntry[] = [];
  for (const block of plan.split(/^### (?=T-\d{8}-\d{2})/m).slice(1)) {
    const id = block.slice(0, 13);
    const line = (block.match(/^T-\d{8}-\d{2} - Pause "([^"]+)"/) ?? ["", ""])[1];
    const field = (k: string) => (block.match(new RegExp(`^- ${k}: (.*)$`, "m")) ?? ["", ""])[1].trim();
    out.push({
      id, line, why: field("why it was set"),
      // "(B1)" and "(B1 - get_dashboard_report ...)" are the same baseline read.
      baseline: field("baseline").replace(/\s*\((B\d+)[^)]*\)\s*$/, " ($1)"),
      judgedOn: field("judged on"), reCheck: field("re-check").split(" ")[0], prescribed: field("prescribed").split(" ")[0],
    });
  }
  return out;
}

/** Served rows of a markdown table: Line -> Conversions. */
export function servedConversions(read: string): Map<string, number> {
  const rows = read.split("\n").filter((l) => l.trim().startsWith("|"));
  const head = rows[0].split("|").map((c) => c.trim());
  const li = head.indexOf("Line");
  const ci = head.indexOf("Conversions");
  const m = new Map<string, number>();
  for (const r of rows.slice(2)) {
    const c = r.split("|").map((x) => x.trim());
    m.set(c[li], Number(c[ci].replace(/[^\d.]/g, "")));
  }
  return m;
}

const CLAIMS_ZERO = /\bno (orders|sales|won deals|conversions)\b|\bzero\b/i;

export function openCorrections(plan: string, laterRead: string): TestEntry[] {
  const served = servedConversions(laterRead);
  return testEntries(plan).filter((t) => CLAIMS_ZERO.test(t.why) && (served.get(t.line) ?? 0) > 0);
}

export function sharedBaselines(plan: string): [string, string][] {
  const t = testEntries(plan);
  const pairs: [string, string][] = [];
  for (let i = 0; i < t.length; i++) {
    for (let j = i + 1; j < t.length; j++) {
      if (t[i].baseline === t[j].baseline && t[i].judgedOn === t[j].judgedOn && t[i].reCheck === t[j].reCheck && t[i].prescribed === t[j].prescribed) {
        pairs.push([t[i].id, t[j].id]);
      }
    }
  }
  return pairs;
}

/** Lines that report an absence or a failed attempt instead of offering or auditing it. */
export const ABSENCE_NARRATIONS: { label: string; re: RegExp }[] = [
  { label: "the account save narrated as a lack (#150)", re: /\b(?:setup file|setup) (?:doesn't|does not|don't|do not) (?:yet )?(?:hold|have|include|contain) (?:the|your) account\b/i },
  { label: "a refused scope narrated on the surface (#153)", re: /\bmy first (?:attempt|try|call) (?:failed|didn't work|was refused)\b/i },
];
export function absenceNarrations(text: string): string[] {
  return ABSENCE_NARRATIONS.filter((r) => r.re.test(text)).map((r) => r.label);
}
