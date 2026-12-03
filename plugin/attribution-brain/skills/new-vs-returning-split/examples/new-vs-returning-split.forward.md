<!-- Pinned reference (the customer-segment gate; new-vs-returning-split, It runs with the view's attribution type): on the SYNTHETIC store Acme (project 1234), the account already confirmed this session, the session's view "Net Revenue" (5678, look-forward, Date range scope), the session's first output of this skill. The first-time purchasers report runs with the view's attribution type; the report's settings line under its title says "Attribution Type: Forward", and the audit line records it as the report's, with no lookback (the no-semantics rule). The basis is said in one sentence the first time a forward first-time figure appears: each period holds what its visits went on to produce, recent periods are still accruing (first-time purchases undercounted, CAC (New) high, the split unsettled), periods compared only at equal age, forward accrual has no cap. The week younger than the 7-day settling horizon is marked provisional, in the customer's words "not final yet, still coming in" (output-formatting's word list). Part 2: the same read when the output carries no Attribution Type field: the views list stands in, and the audit line says so. The backward form is new-vs-returning-split.acme-2026-10-11.md. -->
## Part 1 - a forward read, the type from the report

**Customer:** Are we bringing in new customers?

**Brain:**

**Analysis: new vs returning customers**

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

- **[R1] First-time and repeat buyers, Sep 21 to Oct 18, 2026, by week**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-EVAL-G?first_time_purchasers_report_id=EXAMPLEEVALG000000000000000000000000)
  `Audit: get_first_time_purchasers_report · "Net Revenue" (5678) · Attribution Type: Forward (from the report) · forward: no lookback · linear · revenue setting: the view's (group -1) · 2026-09-21 to 2026-10-18 · by week · all channels · the view's event Order Paid not used (this report counts every revenue event) · first-time credit floor 1.0 (generic) · settling horizon 7 days (generic)`

### Headline (from Attribution's summary)

Visits in these four weeks have so far produced 120.0 first-time purchasers worth $13,200.00 and 180.0 repeat purchasers worth $22,500.00 [R1]. Your first-time CAC is $100.00 so far (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard) [R1].

Counted forward from each visit: each period holds what that period's visits went on to produce, so recent periods are still accruing: their first-time purchases are undercounted, CAC (New) reads high and the new-versus-returning split isn't settled yet; I compare periods only at the same age, and forward accrual has no cap, so older periods can still grow.

### By week (as served)

Every figure in this table is served by Attribution's reporting connection; the brain's own calculations are marked.

| Week | First-time purchasers | First-time revenue | Repeat purchasers | Repeat revenue |
|---|---|---|---|---|
| Sep 21 to Sep 27 | 38.0 | $4,180.00 | 52.0 | $6,500.00 |
| Sep 28 to Oct 4 | 35.0 | $3,850.00 | 49.0 | $6,125.00 |
| Oct 5 to Oct 11 | 29.0 | $3,190.00 | 44.0 | $5,500.00 |
| Oct 12 to Oct 18 (not final yet, still coming in) | 18.0 | $1,980.00 | 35.0 | $4,375.00 |

### What it shows

- **The newest week is not a drop:** Oct 12 to 18 is younger than your 7-day settling horizon (generic), so its visits are still producing purchases; it is not compared with the weeks before it [R1].
- **The three older weeks are compared only at the same age**, which this read can't give: each was read at a different age, so their order says nothing about a trend [R1].

Next: ask me for this split again next week, once the newest week is past your settling horizon; I'll read it beside the week before it at the same age.

## Part 2 - the same read, the type missing from the output

**Brain (the audit line only; the rest as above):**

`Audit: get_first_time_purchasers_report · "Net Revenue" (5678) · Attribution Type: Forward (from the views list: no Attribution Type line in the output) · forward: no lookback · linear · revenue setting: the view's (group -1) · 2026-09-21 to 2026-10-18 · by week · all channels · the view's event Order Paid not used (this report counts every revenue event) · first-time credit floor 1.0 (generic) · settling horizon 7 days (generic)`
