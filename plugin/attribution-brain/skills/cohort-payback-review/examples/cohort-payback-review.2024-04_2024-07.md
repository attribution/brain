Analysis: cohort payback review

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_cohort_report · "DTC Look-Forward View" · forward · Date range scope · linear · revenue: All Revenue · cohorts 2024-04-01 to 2024-07-31 · why: payback needs the spend-forward lens; months compared at the same age (../../look-forward-attribution.md)

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-COHORT?cohort_report_id=EXAMPLECOHORT000000000000000000)

(Checked first: this read follows each month's spend forward to what it went on
to earn. Payback is only valid read that way; a read that traces credit back
from each sale would have been refused.)

### Headline (from the server Summary)
3 of 4 cohorts have paid back, median payback age M2 (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard). Overall ROAS 2.44x across
$190,000 spend and $463,000 revenue to date. Newest vs prior (at the common age
M1): the 2024-07 cohort is tracking below the 2024-06 cohort — a declining
trend, read at the same age. (Quoted from the server Summary, not re-derived.)

### Cohorts (served values, read verbatim)
| Cohort  | Spend    | Revenue to date | ROAS  | Break-Even | M1       | M2       | M3       | M4       |
| 2024-04 | $40,000  | $180,000        | 4.50x | M2         | $30,000  | $95,000  | $150,000 | $180,000 |
| 2024-05 | $45,000  | $150,000        | 3.33x | M2         | $28,000  | $92,000  | $150,000 | —        |
| 2024-06 | $50,000  | $95,000         | 1.90x | M2         | $22,000  | $60,000  | $95,000  | —        |
| 2024-07 | $55,000  | $38,000         | 0.69x | —          | $18,000  | —        | —        | —        |
(ROAS and Break-Even are server-computed and read verbatim — not recomputed.)

### Read at the same age
Comparing cohorts at the SAME age, not by totals: at M1 the 2024-04 cohort had
earned $30,000 against its spend, while the newest 2024-07 cohort has earned
$18,000 at M1 — lower at the same age, consistent with the declining trend the
Summary flags. The 2024-07 cohort's "—" cells (M2 onward) mean it is young, not
failing — it has not reached those ages yet, so its Break-Even is not yet
determined. Do not read the 0.69x ROAS as a loss: it is a young cohort still
accruing, compared only at M1.

### What shapes this read
What each month's spend went on to earn is shaped by the dates that select the
touches, by the next touch (on your Date range setting, a later visit takes
over), by how mature
each month is, and by tracking. A month that hasn't earned back yet is young,
not failing.

### Do this now
1. **Keep funding the matured cohorts; they've broken even.**
   *Why: the matured cohorts broke even by M2 on the server's own read (the BE column on the cohort page) (our rule: we step up from watching to testing before we cut or scale; this is the hold step). Confidence: high - served break-even, read verbatim.*
2. **Re-read the newest cohort before judging it.**
   *Why: its low ROAS is a young cohort still accruing, not a loss (our rule: young results are watched, not judged). Confidence: not final until it ages in.*
   **Plan** - judge by: the 2024-07 cohort's served cumulative revenue at the
   next age, against the prior cohorts at the same age (re-run this cohort
   report, counted the same way) · re-check: 2024-08-31 (the brain's calculation: cohort window end
   2024-07-31 + one monthly cohort period) · reverse: if it matches
   the prior cohorts at the same age, drop the watch.
3. **Watch the newest-vs-prior decline at the same age.**
   *Why: at the common age the newest cohort trails the prior one, a real
   at-same-age signal (our rule: young results are watched, not judged). Confidence: moderate - still maturing.*
   **Plan** - judge by: the server Summary's newest-vs-prior trend at the next
   common age (re-run this cohort report) · re-check: 2024-08-31 (the brain's calculation:
   as item 2) · reverse: if the gap closes, drop the watch; if it
   persists once matured, hand it to a pause or holdout test, where a holdout keeps some of your audience away from the ads as a comparison
   (our rule: a test settles an unclear result).

Our rules: your decision framework - the generic default, which you haven't customized.
Want me to save this as your plan and track the tests? I'll show you exactly what I'd record first. If you want it narrower or staged, say so - this plan is a proposal.
`Audit: framework rules - 1 DF-LADDER · 2 DF-MATURITY · 3 DF-MATURITY, DF-TEST`
Losers I can call from this read: none. Every loss-shaped cohort is still
immature, so nothing is handed to a test yet.

Next: compare the 2024-07 cohort against 2024-06 at M2 and M3 once it ages in,
to confirm whether the declining trend at M1 holds as the cohort matures.
