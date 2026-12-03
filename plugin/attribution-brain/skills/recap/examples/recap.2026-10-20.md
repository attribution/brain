**Analysis: recap for leadership** (from your saved plan and this session's reads - no new data pulled)

# Marketing recap for Acme, as of 2026-10-20

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

### Do this now
1. **Fix tracking and identity resolution first.**
   *Why: Unknown Source carries $455,000 of revenue (as your revenue setting counts it) [2], above your alert
   share, so no channel verdict climbs past review (our rule: while tracking has
   a gap this size, no channel call goes past review). Confidence: high.*
2. **Keep both keyword-group pauses off until the re-check.**
   *Why: spend on both served $0 from the week of 2026-09-28 [3, 4], so the
   tests are live (our rule: an attributed zero earns a test, not a cut).
   Confidence: moderate until they read.*
   **Plan** - judge by: won deals from every source in both segments plus the
   Unknown-Source share (re-run this report counted the same way) · re-check:
   2026-12-28 [5] · reverse: if won deals fall more than 20% below their
   baselines [6, 7], restore the spend.
3. **Re-read the two youngest cohorts before judging them.**
   *Why: on a 90-day cycle they haven't matured; blank means young, not failing
   (our rule: young results are watched, not judged).*
   **Plan** - judge by: served Break-Even age (the BE column on the cohort page) for 2026-06 and 2026-07 (re-run
   this cohort report) · re-check: 2026-10-29 [8] · reverse: if they don't
   break even inside target, hand their channels to a pause test (our rule: an
   attributed zero earns a test, not a cut).

Our rules: the generic starting set in your decision framework, which you haven't customized.

### What we learned
- Three of five acquisition cohorts have paid back, median payback age M3 (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard) [1].
- Two keyword groups spent real money with zero attributed won deals over a
  settled window [2]. That earns a test, not a cut: attributed credit isn't
  proof a channel caused the sale.
- An earlier test (display, June) finished: won deals from every source held at
  6 against a baseline of 6 [9, 10]. The spend stays off.

### Tests
In flight:

| Test | Status | Running | What decides it | Re-check |
|---|---|---|---|---|
| Pause "Search - Generic Terms" | Running - spend off from the week of 2026-09-28, verified through the week of 2026-10-12 [3]; scope confirmed by you 2026-10-06 | day 22 [11] | won deals from every source vs baseline 4 [6], threshold 20% | 2026-12-28 |
| Pause "Search - Competitor Terms" | Running - spend off from the week of 2026-09-28, verified through the week of 2026-10-12 [4]; scope confirmed by you 2026-10-06 | day 22 [11] | won deals from every source vs baseline 3 [7], threshold 20% | 2026-12-28 |

Decided:

| Test | Outcome | Judged by |
|---|---|---|
| Pause display (June) | Kept off - won deals held, 6 vs a baseline of 6 [9, 10] | its own rule: restore if deals fell more than 20% below baseline; decided 2026-09-14 |

### What we are watching
- Won deals after you turned off "Channel Echo - Paid Social" (your own call, not a recommendation) - the marketing lead, re-check 2026-12-05.
- The two youngest cohorts, still maturing - the marketing lead, re-read 2026-10-29.

### Still unknown
- The tracking gap: until it shrinks, every channel read is capped at review.
- These are before-and-after tests, the weaker design; a seasonal swing in Q4
  could move results either way.
- Two cohorts are still maturing.

### When to re-check
- 2026-10-29, re-read: the two youngest cohorts (your saved plan, item 3).
- 2026-12-05, watch: won deals after you turned off "Channel Echo - Paid
  Social" (your own call, not a recommendation).
- 2026-12-28, test: both keyword-group tests.

**For:** your CEO or head of marketing. Forward as-is. The one thing to ask them
to back is keeping both pauses off through 2026-12-28, even if November pipeline
looks thin.

Sources (each figure's number; a report with the call that reproduces it, or the brain's calculation with its inputs):
1. R1 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R1?cohort_report_id=EXAMPLERECAPR100000000000000000000 - get_cohort_report · view "B2B Look-Forward (Marketer Spend)" · linear · Won Deal (synthetic) · cohorts 2026-03-01 to 2026-07-31 · period Month
2. R2 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R2?dashboard_report_id=EXAMPLERECAPR200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31
3. S1 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-S1?dashboard_report_id=EXAMPLERECAPS100000000000000000000 - get_dashboard_report · same view / model / event · 2026-10-12 to 2026-10-18 · scoped to "Search - Generic Terms"
4. S2 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-S2?dashboard_report_id=EXAMPLERECAPS200000000000000000000 - get_dashboard_report · same view / model / event · 2026-10-12 to 2026-10-18 · scoped to "Search - Competitor Terms"
5. D2 · The brain's calculation: re-check 2026-12-28 = prescribed 2026-09-29 + your 90-day sales cycle.
6. B1 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-B1?dashboard_report_id=EXAMPLERECAPB100000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31 · "Search - Generic Terms" segment
7. B2 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-B2?dashboard_report_id=EXAMPLERECAPB200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31 · "Search - Competitor Terms" segment
8. D3 · The brain's calculation: re-check 2026-10-29 = cohort window end 2026-07-31 + your 90-day sales cycle.
9. A1 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-A1?dashboard_report_id=EXAMPLERECAPA100000000000000000000 - get_dashboard_report · same view / model / event · 2026-03-01 to 2026-05-31 · display segment
10. A2 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-A2?dashboard_report_id=EXAMPLERECAPA200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-15 to 2026-09-13 · display segment
11. D1 · The brain's calculation: day 22 = 2026-10-20 (today, project time) minus 2026-09-28 (the week spend went to $0) - both keyword-group tests.
12. R3 · Report: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R3?dashboard_report_id=EXAMPLERECAPR300000000000000000000 - get_dashboard_report · backward long-window view · linear · Won Deal (synthetic) · 2026-06-01 to 2026-08-31 · scoped to "Search - Competitor Terms" · note: re-read to double-check the zero on "Search - Competitor Terms" when the plan was made; it held, so the final state is shown

---

`Audit: "B2B Look-Forward (Marketer Spend)" · forward · linear · Won Deal (synthetic) · reads from 2026-09-29 [1, 2] and spend checks through the week of 2026-10-12 [3, 4] · as of 2026-10-20`

Here is the recap as a file to forward: acme-recap-2026-10-20a.md.

Next: get tracking and identity resolution fixed first - it caps every channel
verdict; then on 2026-10-29, ask me to re-read the youngest cohorts. I'll pick up
from your saved plan.
