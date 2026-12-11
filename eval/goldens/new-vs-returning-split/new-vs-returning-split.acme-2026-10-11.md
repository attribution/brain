<!-- Pinned reference (the customer-segment gate): on the SYNTHETIC store Acme Store (project 1234), the account already confirmed this session, the view "Net Revenue" (5678, backward, 30-day lookback, no event property filter). The first practitioner's question: acquisition plus long-term repeat purchase and value. Every figure is read from the first-time purchasers report as served (plugin/evals/_mocks/attribution/get_first_time_purchasers_report.md); none is worked out. The first-use label on CAC (New), first-time CAC and First-Time ROAS; the dashboard tile note on First-Time ROAS; Meta under the first-time credit floor; the long-term half pointed to the cohort payback review. -->
**Customer:** Are we acquiring new customers or just recapturing existing ones? And what are the new ones worth over the long term?

**Brain:**

**Analysis: new vs returning customers**

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

- **[R1] First-time and repeat buyers, Sep 12 to Oct 11, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-EVAL-F?first_time_purchasers_report_id=EXAMPLEEVALF000000000000000000000000)
  `Audit: get_first_time_purchasers_report · "Net Revenue" (5678) · Attribution Type: Backward (from the report) · lookback 30 days (from the header) · linear · revenue setting: the view's (group -1) · 2026-09-12 to 2026-10-11 · all channels · the view's event Order Paid not used (this report counts every revenue event) · first-time credit floor 1.0 (generic)`

Counted by looking back from each purchase: it is credited to the touches in the 30 days before it, and a first-time purchaser is someone whose first purchase ever falls in this window. Channels share credit for each purchase, so counts can be fractional: 0.4 new customers means less than half of one customer's worth of credit.

### Headline (from Attribution's summary)

You are doing both, and recapturing more than acquiring: 150.0 first-time purchasers brought $16,500.00 and 250.0 repeat purchasers brought $31,500.00 [R1]. First-time buyers were 37.5% of purchases and 34.4% of revenue, the report's own shares [R1]. Your first-time CAC was $80.00 (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard) [R1].

### By channel (as served)

Every figure in this table is served by Attribution's reporting connection; the brain's own calculations are marked.

| Channel | Spend | New customers | New revenue | CAC (New) | First-Time ROAS | Repeat customers | Repeat revenue | First-time share |
|---|---|---|---|---|---|---|---|---|
| Google Ads: Acme | $7,000.00 | 45.0 | $5,300.00 | $155.56 | 0.76x | 95.0 | $10,100.00 | 32.1% |
| · Search - Brand | $3,000.00 | 30.0 | $2,700.00 | $100.00 | 0.90x | 90.0 | $9,300.00 | 25.0% |
| · Search - Generic | $4,000.00 | 15.0 | $2,600.00 | $266.67 | 0.65x | 5.0 | $1,000.00 | 75.0% |
| Meta Ads: Acme | $5,000.00 | 0.4 | $70.00 | not read | not read | 19.6 | $3,430.00 | 2.0% |
| Direct Traffic | $0.00 | 80.0 | $8,600.00 | — | — | 100.0 | $11,400.00 | 44.4% |
| Unknown Source | $0.00 | 24.6 | $2,530.00 | — | — | 35.4 | $6,570.00 | 41.0% |

CAC (New) and First-Time ROAS are computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard. The dashboard's "First Time Purchasers Return on Ad Spend" tile is a dollar amount (first-time revenue minus spend), not a ratio, so it is not the same figure as First-Time ROAS here.

### What it shows

- **Search - Generic adds new customers most:** 75.0% of its purchases are first-time ones, at a CAC (New) of $266.67 [R1].
- **Search - Brand mostly brings people back:** 25.0% of its purchases are first-time ones [R1].
- **Meta Prospecting Broad brings almost only returning buyers in this window:** 2.0% of its purchases are first-time ones [R1]. It has too little first-time credit (0.4, under the floor of 1.0, the generic value, which you haven't customized) to read a cost per new customer, so I don't.
- **What new customers are worth over time** is not in this report: it counts the purchases in this window only. The cohort payback review shows what each month's new visitors went on to spend over the following months (it groups people by their first visit, not their first purchase).

Next: ask me for the cohort payback review to see what this autumn's new visitors are worth over the months after their first visit.
