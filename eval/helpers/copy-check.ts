/**
 * Executable form of mmm-export's copy check. The week's
 * channel rows, as passed to the code tool, must add up to that week's served totals. A rollup row is
 * summed both ways (whether a served total counts it is unverified, rule 14).
 *
 * Spend and conversions must match exactly. Revenue:
 *   a. an exact match passes outright;
 *   b. a gap within the rounding bound (half a cent per row summed) passes only after a fresh read of
 *      the week matches every copied row exactly, to the cent (rereadMismatches);
 *   c. a gap beyond the bound fails.
 * The bound is never loosened at runtime and the customer is never offered an override of it.
 * If the rule changes, update plugin/attribution-brain/skills/mmm-export/SKILL.md step 9 too.
 */
export type CopyRow = { channel: string; spend: number; revenue: number; conversions: number };
export type WeekCopy = {
  week: string;
  rows: CopyRow[];
  totals: { spend: number; revenue: number; conversions: number };
  rollups: string[];
};
export type WeekStatus = "exact" | "within-bound" | "beyond-bound";
export type WeekResult = { week: string; status: WeekStatus; gapCents: number; boundCents: number; copiedRevenue: number; servedRevenue: number };

const cents = (n: number) => Math.round(n * 100);
const milli = (n: number) => Math.round(n * 1000);

/** Classify each week. Spend or conversions off at all, or revenue beyond the bound, is beyond-bound. */
export function copyCheck(weeks: WeekCopy[]): WeekResult[] {
  return weeks.map((w) => {
    const variants = [w.rows, w.rows.filter((r) => !w.rollups.includes(r.channel))];
    let best: WeekResult | null = null;
    for (const rows of variants) {
      const spendOk = cents(rows.reduce((a, r) => a + r.spend, 0)) === cents(w.totals.spend);
      const convOk = milli(rows.reduce((a, r) => a + r.conversions, 0)) === milli(w.totals.conversions);
      const revSum = rows.reduce((a, r) => a + cents(r.revenue), 0);
      const gap = Math.abs(revSum - cents(w.totals.revenue));
      const bound = Math.floor(rows.length / 2); // half a cent per row, in whole cents
      const status: WeekStatus = !spendOk || !convOk ? "beyond-bound" : gap === 0 ? "exact" : gap <= bound ? "within-bound" : "beyond-bound";
      const r: WeekResult = { week: w.week, status, gapCents: gap, boundCents: bound, copiedRevenue: revSum / 100, servedRevenue: w.totals.revenue };
      const rank = { exact: 0, "within-bound": 1, "beyond-bound": 2 } as const;
      if (!best || rank[r.status] < rank[best.status]) best = r;
    }
    return best!;
  });
}

/** Weeks that fail outright (beyond the bound). Within-bound weeks still need a re-read. */
export function copyCheckFailures(weeks: WeekCopy[]): string[] {
  return copyCheck(weeks).filter((r) => r.status === "beyond-bound").map((r) => r.week);
}

/** b. The fresh read of a within-bound week must match every copied row exactly; returns "week · channel" for each row that differs. */
export function rereadMismatches(week: string, copied: CopyRow[], reread: CopyRow[]): string[] {
  const out: string[] = [];
  const byName = new Map(reread.map((r) => [r.channel, r]));
  for (const c of copied) {
    const r = byName.get(c.channel);
    if (!r || cents(r.spend) !== cents(c.spend) || cents(r.revenue) !== cents(c.revenue) || milli(r.conversions) !== milli(c.conversions)) out.push(`${week} · ${c.channel}`);
  }
  for (const r of reread) if (!copied.some((c) => c.channel === r.channel)) out.push(`${week} · ${r.channel}`);
  return out;
}

/** The README and preview line, from the run's own numbers (never hard-coded). Null when every week matched exactly. */
export function roundingDisclosure(results: WeekResult[]): string | null {
  const within = results.filter((r) => r.status === "within-bound");
  if (!within.length) return null;
  const max = Math.max(...within.map((r) => r.gapCents));
  return `Weekly channel revenue is exactly as Attribution served it. In ${within.length} of ${results.length} weeks the rows add up to the weekly total plus or minus up to ${max} ${max === 1 ? "cent" : "cents"}, most likely because each row is rounded to the cent before the total is computed (Attribution hasn't confirmed this).`;
}
