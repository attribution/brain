/**
 * The brain dates spend changes; the customer only says why.
 *
 * The reference method the briefing's recent-change check states (the briefing skill, step 8) and the code
 * tool runs over a line's daily (or weekly) served spend rows:
 *  - a step is a period-over-period change larger than the step cap (max_spend_shift_per_period) that
 *    holds: the mean of the next three periods against the three before also moves by more than the cap;
 *  - the level before and after a step is the mean spend per period between steps;
 *  - a stop is the last period with spend, when later periods in the window have none.
 * A drop to zero is a stop, never a step. The brain states the result in plain words ("stepped up on
 * <date> from about $a a day to about $b a day"; "<line> last spent on <date>") and asks only
 * "was this you, and why?".
 */

export type DayRow = { date: string; spend: number };
export type Step = { date: string; before: number; after: number; direction: "up" | "down" };
export type Dating = { steps: Step[]; lastSpendDate: string | null; stopped: boolean };

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function findSpendSteps(rows: DayRow[], cap: number): Dating {
  const r = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  const withSpend = r.filter((x) => x.spend > 0);
  const lastSpendDate = withSpend.length ? withSpend[withSpend.length - 1].date : null;
  const stopped = lastSpendDate !== null && lastSpendDate < r[r.length - 1].date;
  const live = lastSpendDate === null ? [] : r.filter((x) => x.date <= lastSpendDate);

  const idx: number[] = [];
  for (let i = 1; i < live.length; i++) {
    const prev = live[i - 1].spend;
    const cur = live[i].spend;
    if (prev <= 0 || cur <= 0) continue;
    if (Math.abs(cur - prev) / prev <= cap) continue;
    const before = mean(live.slice(Math.max(0, i - 3), i).map((x) => x.spend));
    const after = mean(live.slice(i, i + 3).map((x) => x.spend));
    if (before > 0 && Math.abs(after - before) / before > cap) idx.push(i);
  }

  const bounds = [0, ...idx, live.length];
  const steps = idx.map((i, k) => {
    const before = mean(live.slice(bounds[k], i).map((x) => x.spend));
    const after = mean(live.slice(i, bounds[k + 2]).map((x) => x.spend));
    return { date: live[i].date, before, after, direction: after > before ? "up" : "down" } as Step;
  });
  return { steps, lastSpendDate, stopped };
}
