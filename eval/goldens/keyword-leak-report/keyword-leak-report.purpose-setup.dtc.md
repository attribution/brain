<!-- Pinned reference: the keyword leak report on the SYNTHETIC store Acme (project 1234), built from the corporate keywords of eval/synthetic-fixtures/keyword-purpose/keywords.json (the customer asked for those only). The customer's saved judging rule counts corporate gift forms for the corporate keywords, stored as a setup: Attribution setup 9001 (the form event, filtered to the corporate gifts page). The forms read runs on that setup, never on the bare form event on the session's view, which counts every form on the site (3 and 4 forms for the two keywords below, none of them corporate). Not the session's first analysis, so the warranty is not repeated. Figures are synthetic. -->
> **Analysis: keyword leak report** (your corporate search keywords, Jul 28 to Oct 25, 2026)

- **[R1] Corporate keywords, Jul 28 to Oct 25, orders**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KP-R1?dashboard_report_id=EXAMPLEKPR1)
  `Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-07-28→10-25 · scoped: Search - Corporate · why: 90-day keyword window (default, not customized)`
- **[R2] Corporate keywords, Jul 28 to Oct 25, corporate gift forms (your rule, on Attribution setup 9001)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KP-R2?dashboard_report_id=EXAMPLEKPR2)
  `Audit: get_dashboard_report · "Acme Corporate Form" (9001) · backward · lookback 30d · linear · the setup's own event and filter (no event passed) · 2026-07-28→10-25 · scoped: Search - Corporate · why: judging rule "corporate keywords: corporate gift forms count too", read on its stored setup`
- **[R3] Corporate keywords, Sep 11 to Oct 25 against Jul 28 to Sep 10**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KP-R3?comparison_report_id=EXAMPLEKPR3)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-09-11→10-25 vs B 2026-07-28→09-10 · scoped: Search - Corporate · why: did any keyword stop producing`

I checked 90 days because a keyword needs that long to prove itself; that's the brain's starting window, which you haven't changed. Your corporate keywords are judged on corporate gift forms, forms on the corporate gifts page (Attribution setup 9001), as your rule says.

### Keywords with no orders in 90 days, under your rules

- "corporate gift boxes" (Google Ads, Search - Corporate): $1,180.00 spent from Jul 28 to Oct 25, no orders [R1] and no corporate gift forms [R2].
- "bulk gift baskets" (Google Ads, Search - Corporate): $940.00 spent from Jul 28 to Oct 25, no orders [R1] and no corporate gift forms [R2].

Kept off by your rule: "employee appreciation gifts" (Google Ads, Search - Corporate) had no orders from Jul 28 to Oct 25 [R1] but 5 corporate gift forms [R2], and you judge corporate keywords on corporate gift forms too.

### Keywords whose results fell off

None: no keyword went from orders in Jul 28 to Sep 10 to none in Sep 11 to Oct 25, and none turned from a profit to a loss [R3].

### The same keyword in more than one place

None: every keyword's text appears in one place only [R1].

### What you should do

1. **Pause-test the two corporate keywords with no orders or corporate gift forms for 14 days - as a test, not a cut.**
   *Why: $2,120.00 of spend from Jul 28 to Oct 25 with nothing on either measure you count (our rule: a test settles an unclear result).*
   **Plan** - judge by: orders and corporate gift forms from every source on Search - Corporate, counted the same way as [R1] and [R2], against the 14 days before the pause (Oct 13 to Oct 26); the 90-day read [R1] [R2] is why the test started · re-check: 2026-11-17 (the brain's calculation: start 2026-10-27 + 14 days + 7 days for orders to settle) · reverse: if orders or corporate gift forms from every source fall, restore them.

`Audit: $2,120.00 = 1,180.00 + 940.00 (the brain's calculation, python3); the step-size check: 2,120.00 ÷ 31,400.00 total spend Jul 28 to Oct 25 [R1] = 6.8%, under the 25% cap (generic) (python3); test window: 14 days plus the 7-day settling horizon (generic), DF-TEST, fired by a 90-day read.`

Next: start the pause test on Tuesday Oct 27, after your search team confirms the two keywords aren't needed for anything outside corporate gift forms.
