Analysis: weekly pacing review

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_comparison + get_dashboard_report (per window) · "Default view" · linear · Order Paid · A 2024-07-01→07-07 vs B 2024-06-24→06-30 · as-of 2024-07-14 · why: the last complete week against the week before, past the settling horizon

Comparing **2024-07-01 to 2024-07-07** (current, = A) against
**2024-06-24 to 2024-06-30** (prior, = B), as-of **2024-07-14**.
(Transparency check: the comparison header and both dashboard headers match
the computed windows. The current window closed 7 days ago — at/after the
7-day settling horizon — so the changes below are settled, not still changing.)

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-A?comparison_report_id=EXAMPLEA0000000000000000000000A)
[Open part 2 in Attribution](https://app.attributionapp.com/reports/EXAMPLE-B?comparison_report_id=EXAMPLEB0000000000000000000000B)

### What — the topline (source per metric)
| Metric        | Current (A) | Prior (B)   | Change $ / Change %      | Source                                     |
| Spend         | $37,070.42  | $37,069.18  | +$1.24 / —              | Attribution-warranted (comparison Summary) |
| Revenue       | $73,500.00  | $123,400.00 | -$49,900.00 / —         | Attribution-warranted (comparison Summary) |
| Profit (loss) | $36,429.58  | $86,330.82  | -$49,901.24 / -57.8%    | Attribution-warranted (comparison Summary) |
| Visits        | 10,089      | 10,292      | -203 / -1.97%           | the brain's calculation                  |
| Conversions   | 339         | 542         | -203 / -37.45%          | the brain's calculation                  |

Summary arrows read B → A (baseline → subject); change = A − B, stated
explicitly. The comparison serves a change % on Profit only, so Spend and Revenue
show the dollar change (warranted) with no served change %.

Where the changes come from: Spend / Revenue / Profit changes are **Attribution-warranted**,
read from the comparison's server Summary — not recomputed. Visits / Conversions changes are
**the brain's calculation**, computed by the code-execution tool over the two warranted
Total rows; the model did none of the arithmetic. Validate before acting.

Inputs (the brain's calculation changes):
- Visits: 10,089 − 10,292 = -203; (10,089 − 10,292) / 10,292 × 100 = -1.97%.
- Conversions: 339 − 542 = -203; (339 − 542) / 542 × 100 = -37.45%.

### What — top movers (from the server Summary; not re-ranked)
- Top profit gains (B → A) (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard): AI Referral (+$3,416.67), Emails (+$323.33),
  X (+$306.34).
- Top profit drops (B → A): Conference (-$29,848.53), Direct Traffic
  (-$12,208.33), Attribution Affiliate (-$3,929.85).
- Flipped between profit and loss: none this period.
(No summary channels are declared, so none is excluded from the
channel movers.)

### So what
Spend held essentially flat (+$1.24) but revenue and profit fell sharply
(profit -57.8%), driven by the server's top drops: the prior week's
Conference figure ($31,756.22) was an outlier that did not repeat, and
Direct Traffic's attributed profit fell sharply (see the top drops above).
AI Referral (ChatGPT and Perplexity) was the standout gain (+$3,416.67).
Conversions fell 203
week-over-week (-37.45%) on roughly flat spend — an efficiency drop, not a
spend cut.

### Do this now
1. **Investigate the profit drop before changing any spend.**
   *Why: profit moved -57.8% week-over-week on flat spend — an efficiency drop,
   not a spend cut. Confidence: high — settled window, warranted comparison.*
2. **Don't chase the Conference collapse — it was a one-week outlier.**
   *Why: the prior week's Conference figure didn't repeat, driving the top profit
   drop. Trigger: confirm it stays absent next week.*
3. **Lean into AI Referral — the standout gain.**
   *Why: AI Referral was the top profit gain (+$3,416.67) at no media cost.
   Trigger: watch whether the gain holds.*

### Now what
Next: run profit-leak-finder against the current window to identify which
campaigns, ad sets and keywords are pulling Profit (loss) down.

(Direction/threshold calls reflect the default 15% alert threshold, which
you haven't customized.)
