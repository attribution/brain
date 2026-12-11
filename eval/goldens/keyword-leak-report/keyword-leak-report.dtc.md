<!-- Pinned reference: the keyword leak report on the SYNTHETIC store Acme (project 1234), with the customer's saved judging rule "corporate keywords: leads count too". Not the session's first analysis, so the warranty is not repeated. Zero orders and zero leads earns a pause test, never a cut; a corporate keyword with leads is kept off by the customer's rule and says so; fell-off lines are a review; same-text entries are a question for the search team; a long list gets the hand-off offer. Figures are synthetic. -->
> **Analysis: keyword leak report** (your search keywords, Jul 8 to Oct 5, 2026)

- **[R1] Search keywords, Jul 8 to Oct 5, orders**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KW-R1?dashboard_report_id=EXAMPLEKWR1)
  `Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · 2026-07-08→10-05 · scoped: Google Ads, Microsoft Ads · why: 90-day keyword window (default, not customized)`
- **[R2] Search keywords, Jul 8 to Oct 5, corporate leads (your rule for corporate keywords, on Attribution setup 9002)**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KW-R2?dashboard_report_id=EXAMPLEKWR2)
  `Audit: get_dashboard_report · "Acme Corporate Leads" (9002) · backward · lookback 30d · linear · the setup's own event and filter (no event passed) · 2026-07-08→10-05 · scoped: Google Ads, Microsoft Ads · why: judging rule "corporate keywords: leads count too", read on its stored setup`
- **[R3] Search keywords, Aug 22 to Oct 5 against Jul 8 to Aug 21**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-KW-R3A?comparison_report_id=EXAMPLEKWR3A)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-08-22→10-05 vs B 2026-07-08→08-21 · scoped: Google Ads, Microsoft Ads · why: did any keyword stop producing`

I checked 90 days because a keyword needs that long to prove itself; that's the brain's starting window, which you haven't changed.

### Keywords with no orders in 90 days, under your rules

- "quartz watch repair" (Google Ads, Search - Generic): $1,240.00 spent from Jul 8 to Oct 5, no orders [R1] and no leads [R2].
- "cheap watches bulk" (Google Ads, Search - Generic): $860.00 spent from Jul 8 to Oct 5, no orders [R1] and no leads [R2].
- "watch battery near me" (Microsoft Ads, Search - Local): $410.00 spent from Jul 8 to Oct 5, no orders [R1] and no leads [R2].

Kept off by your rule: "corporate watch gifts" (Google Ads, Search - Corporate) had no orders from Jul 8 to Oct 5 [R1] but 14 leads [R2], and you judge corporate keywords on leads too.

### Keywords whose results fell off

- "womens quartz watch" (Google Ads, Search - Generic): 6 orders from Jul 8 to Aug 21, none from Aug 22 to Oct 5, on $520.00 of spend in the later half [R3].

### The same keyword in more than one place

- "luxury watch" is entered in Search - Generic ($2,100.00 from Jul 8 to Oct 5) and Search - Brand ($1,350.00) [R1]. Whether these compete depends on their match settings, which I can't see.

### What you should do

1. **Pause-test the three keywords with no orders or leads for 30 days - as a test, not a cut.**
   *Why: $2,510.00 of spend from Jul 8 to Oct 5 with nothing on either measure you count (our rule: a test settles an unclear result).*
   **Plan** - judge by: orders and leads from every source on Search - Generic and Search - Local, counted the same way as [R1] and [R2] · re-check: 2026-11-12 (the brain's calculation: start 2026-10-13 + 30 days) · reverse: if orders or leads from every source fall, restore them.
2. **Review "womens quartz watch" with your search team (judgment).**
   *Why: it produced orders until Aug 21 and none since [R3].*
3. **Ask your search team whether the two "luxury watch" entries are meant to overlap (judgment).**
   *Why: the same text runs in two campaigns [R1].*

`Audit: $2,510.00 = 1,240.00 + 860.00 + 410.00 (code tool, brain-derived); the step-size check: 2,510.00 ÷ 31,400.00 search spend = 8.0%, under the 25% cap (code tool).`

Next: start the pause test on Monday Oct 13, after your search team confirms the three keywords aren't needed for anything outside sales.
