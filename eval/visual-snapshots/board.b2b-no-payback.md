# Pipeline and revenue recap, Q3 2026

Acme (project 1234) · Q3 2026 (Jul 1 to Sep 30, 2026) · as of 2026-10-08 · prepared for the quarterly review

Every figure is sourced in the appendix.

> Won revenue reached $1.84M in Q3 2026, +40.2% on Q3 2025, though below a strong Q2.

## At a glance

- **Won revenue, Q3 2026:** $1.84M; ▲ +40.2% vs Q3 2025; ▼ -13.2% vs Q2 2026
- **Won deals, Q3 2026:** about 38
- **Deals entering the pipeline, Q3 2026:** 212
- **Ad spend, Q3 2026:** $61.2K

## Won revenue: Q3 2026 against Q2 2026 and Q3 2025

- Q3 2026: $1.84M
- Q2 2026: $2.12M
- Q3 2025: $1.31M

## Won revenue from paid and unpaid channels, Q3 2026

- Paid channels: $702.4K
- Unpaid channels: $1.14M

## What went well

- 212 deals entered the pipeline in Q3 2026.

## Problems, and what we are doing

- **61.5% of Q3 2026 won deals have no traceable source.** We are asking the CRM admin to keep each deal's source when it is created. (Marketing operations, by 2026-11-01)
- **One LinkedIn campaign spent $9.1K in Q3 2026 with no deals of any kind.** It is held until the lead-form check is done, then judged as a pause test. (Paid social, by 2026-12-01)

## The one ask

Approve the CRM change so each deal keeps its source; every channel figure depends on it.

## Still unknown

- Payback by spend month needs a report setting that follows each month's spend forward, and your account doesn't have one yet; ask whoever manages your Attribution account to add one.
- Deals take a full sales cycle to close, so Q3 2026 spend is still earning.

---

Prepared from Attribution data read on 2026-10-08 (no new data pulled).

Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate the brain by saving preferences to a Claude Project or forking it from the [GitHub repo](https://github.com/attribution/brain).

## Appendix: where every figure comes from

### Every figure on the summary page

Rounded on the page; the full figure is the one the report or calculation gave.

Channels share credit for each conversion, so counts can be fractional; the summary page rounds them to the nearest whole number with "about", and this list gives each exact figure.

| Figure | On the page | Full figure | Source |
|---|---:|---:|---|
| Won revenue, Q3 2026 | $1.84M | $1,840,250.00 | 1 (R1) |
| Won revenue, Q2 2026 | $2.12M | $2,120,400.00 | 1 (R1) |
| Won revenue, Q3 2025 | $1.31M | $1,312,780.00 | 2 (R2) |
| Won revenue change, Q3 2026 vs Q3 2025 | +40.2% | +40.2% | 4 (D1) |
| Won revenue change, Q3 2026 vs Q2 2026 | -13.2% | -13.2% | 1 (R1) |
| Won deals, Q3 2026 | about 38 | 38.4 | 1 (R1) |
| Ad spend, Q3 2026 | $61.2K | $61,240.55 | 1 (R1) |
| Deals entering the pipeline, Q3 2026 | 212 | 212 | 3 (R3) |
| LinkedIn campaign spend with no deals, Q3 2026 | $9.1K | $9,120.40 | 3 (R3) |
| Share of Q3 2026 won deals with no traceable source | 61.5% | 61.5% | 5 (D2) |
| Won revenue from paid channels, Q3 2026 | $702.4K | $702,400.00 | 6 (D3) |
| Won revenue from unpaid channels, Q3 2026 | $1.14M | $1,137,850.00 | 7 (D4) |

### Reports, calculations and settings

1. R1 · Report: Won revenue, deals and spend, Q3 2026 against Q2 2026.
   https://dashboard.attributionapp.com/reports/poll/example-0011 - `get_dashboard_comparison · "Closed Won" (5678) · backward · 90d · linear · Won Deal (synthetic) · A 2026-07-01..2026-09-30 · B 2026-04-01..2026-06-30`
2. R2 · Report: Won revenue, Q3 2026 against Q3 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0012 - `get_dashboard_comparison · "Closed Won" (5678) · backward · 90d · linear · Won Deal (synthetic) · A 2026-07-01..2026-09-30 · B 2025-07-01..2025-09-30`
3. R3 · Report: Deals entering the pipeline by channel, Q3 2026.
   https://dashboard.attributionapp.com/reports/poll/example-0013 - `get_dashboard_report · "Closed Won" (5678) · backward · 90d · linear · New Opportunity (synthetic) · 2026-07-01..2026-09-30`
4. D1 · The brain's calculation: Won revenue change, Q3 2026 against Q3 2025. Inputs: $1,840,250.00 and $1,312,780.00, report 2. Method: (this year minus last year) divided by last year.
5. D2 · The brain's calculation: Share of Q3 2026 won deals with no traceable source. Inputs: Unknown Source deals and all won deals, report 1. Method: Unknown Source divided by all.
6. D3 · The brain's calculation: Won revenue from channels with spend, Q3 2026. Inputs: every channel row with spend above zero, report 1. Method: sum.
7. D4 · The brain's calculation: Won revenue from channels without spend, Q3 2026. Inputs: total $1,840,250.00 (report 1) and paid $702,400.00 (calculation 3). Method: total minus paid.
