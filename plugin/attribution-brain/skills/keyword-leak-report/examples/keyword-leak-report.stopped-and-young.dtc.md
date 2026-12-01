<!-- Pinned reference (../keyword-leak-report/SKILL.md, step 5b): the keyword leak report on the SYNTHETIC store Acme (project 1234), every keyword of eval/synthetic-fixtures/keyword-purpose/keywords.json. A no-results keyword is a pause-test candidate only when it spent in both halves of the window (the halves comparison [R3], no other read): two stopped spending in the first half (already stopped, confirm it was intended), one first spent in the second half and one sits in a campaign the customer ramped (too young to judge, a watch on its own line). The corporate keywords are judged on the stored setup, as in keyword-leak-report.purpose-setup.dtc.md. Not the session's first analysis, so the warranty is not repeated. Figures are synthetic. -->
> **Analysis: keyword leak report** (your search keywords, Jul 28 to Oct 25, 2026)

- **[R1] Search keywords, Jul 28 to Oct 25, orders**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KA-R1?dashboard_report_id=EXAMPLEKAR1)
  `Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-07-28→10-25 · scoped: Google Ads · why: 90-day keyword window (default, not customized)`
- **[R2] Corporate keywords, Jul 28 to Oct 25, corporate gift forms (your rule, on Attribution setup 9001)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KA-R2?dashboard_report_id=EXAMPLEKAR2)
  `Audit: get_dashboard_report · "Acme Corporate Form" (9001) · backward · lookback 30d · linear · the setup's own event and filter (no event passed) · 2026-07-28→10-25 · scoped: Search - Corporate · why: judging rule "corporate keywords: corporate gift forms count too", read on its stored setup`
- **[R3] Search keywords, Sep 11 to Oct 25 against Jul 28 to Sep 10**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KA-R3?comparison_report_id=EXAMPLEKAR3)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-09-11→10-25 vs B 2026-07-28→09-10 · scoped: Google Ads · why: did any keyword stop producing, and which keywords spent in each half`

I checked 90 days because a keyword needs that long to prove itself; that's the brain's starting window, which you haven't changed.

### Keywords with no orders in 90 days, under your rules

- "corporate gift boxes" (Google Ads, Search - Corporate): $1,180.00 spent from Jul 28 to Oct 25, no orders [R1] and no corporate gift forms [R2]; it spent in both halves [R3].
- "bulk gift baskets" (Google Ads, Search - Corporate): $940.00 spent from Jul 28 to Oct 25, no orders [R1] and no corporate gift forms [R2]; it spent in both halves [R3].

Kept off by your rule: "employee appreciation gifts" (Google Ads, Search - Corporate) had no orders from Jul 28 to Oct 25 [R1] but 5 corporate gift forms [R2], and you judge corporate keywords on corporate gift forms too.

### Already stopped: confirm it was intended

- "wholesale holiday gift sets" (Google Ads, Search - Generic): $610.00 spent from Jul 28 to Sep 10, none from Sep 11 to Oct 25, no orders [R1] [R3]. Nothing is running to pause; confirm it was meant to stop.
- "custom logo gift box" (Google Ads, Search - Generic): $380.00 spent from Jul 28 to Sep 10, none from Sep 11 to Oct 25, no orders [R1] [R3]. Nothing is running to pause; confirm it was meant to stop.

### Too young to judge: watching

First spend inside the last 45 days:
- "advent calendar gift box" (Google Ads, Search - Advent): first spent inside the last 45 days, $290.00 from Sep 11 to Oct 25, no orders yet [R1] [R3]. Re-read when it has a full 90 days.

Under a line you ramped:
- "advent calendar for adults" (Google Ads, Search - Seasonal): under Search - Seasonal, which you ramped on Oct 12 (ramping in this morning's briefing); $240.00 spent, no orders yet [R1]. Re-read once the campaign has a full week after the ramp.

### Keywords whose results fell off

None: no keyword went from orders in Jul 28 to Sep 10 to none in Sep 11 to Oct 25, and none turned from a profit to a loss [R3].

### The same keyword in more than one place

None: every keyword's text appears in one place only [R1].

### What you should do

1. **Pause-test the two corporate keywords with no orders or corporate gift forms for 14 days - as a test, not a cut.**
   *Why: $2,120.00 of spend from Jul 28 to Oct 25 with nothing on either measure you count, spending in both halves (our rule: a test settles an unclear result).*
   **Plan** - judge by: orders and corporate gift forms from every source on Search - Corporate, counted the same way as [R1] and [R2], against the 14 days before the pause (Oct 13 to Oct 26); the 90-day read [R1] [R2] is why the test started · re-check: 2026-11-17 (the brain's calculation: start 2026-10-27 + 14 days + 7 days for orders to settle) · reverse: if orders or corporate gift forms from every source fall, restore them.
2. **Ask your search team whether the two stopped keywords were meant to stop (judgment).**
   *Why: they spent until Sep 10 and nothing since [R3]; there is nothing to pause.*
3. **Watch the two young keywords (our rule: young results are watched, not judged).**
   *Why: one first spent inside the last 45 days, and the other sits under a line you ramped; neither has a full window yet.*

`Audit: $2,120.00 = 1,180.00 + 940.00 (the brain's calculation, python3); the step-size check: 2,120.00 ÷ 31,400.00 total spend Jul 28 to Oct 25 [R1] = 6.8%, under the 25% cap (generic) (python3); the half's length: 45 days (python3); age and activity from [R3]'s served spend per half, no other read; test window: 14 days plus the 7-day settling horizon (generic), DF-TEST, fired by a 90-day read; the young keywords, DF-MATURITY.`

Next: start the pause test on Tuesday Oct 27, and ask your search team about the two stopped keywords the same day.
