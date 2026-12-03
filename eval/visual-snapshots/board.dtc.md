# Marketing recap, Q3 2026

Acme (project 1234) · Q3 2026 (Jul 1 to Sep 30, 2026) · as of 2026-10-08 · prepared for the leadership meeting

Every figure is sourced in the appendix.

> Revenue grew to $412.9K in Q3 2026, up 17.3% on the same quarter last year, while spend stayed close to plan.

## At a glance

- **Revenue, Q3 2026:** $412.9K; ▲ +17.3% vs Q3 2025; ▲ +6.1% vs Q2 2026
- **Ad spend, Q3 2026:** $96.4K; ▲ +9.2% vs Q3 2025
- **Return on ad spend, Q3 2026:** 4.28x
- **Profit after ad spend, Q3 2026:** $316.5K

## Revenue: Q3 2026 against Q2 2026 and Q3 2025

- Q3 2026: $412.9K
- Q2 2026: $389.1K
- Q3 2025: $351.9K

## Revenue from paid and unpaid channels, Q3 2026

- Paid channels: $268.3K
- Unpaid channels: $144.6K

## What each month's spend has earned so far (March to June 2026 spend months, to Sep 30, 2026)

- Mar 2026: Spend $18.2K; Earned $24.4K
- Apr 2026: Spend $17.7K; Earned $22.0K
- May 2026: Spend $19.0K; Earned $20.1K
- Jun 2026: Spend $21.5K; Earned $18.7K

June's spend is the youngest month, so it has had the least time to earn.

## What went well

- Meta brought in $58.2K of revenue in Q3 2026, the highest of any paid channel.
- March and April 2026 spend has already earned back more than it cost.

## Problems, and what we are doing

- **Two search keywords spent $3.4K in Q3 2026 with no orders.** We are pausing them as a test and judging it on total orders from every source. (Search team, by 2026-10-14)
- **14.2% of Q3 2026 revenue has no traceable source.** We are fixing the checkout tracking so every order keeps its source. (Web team, by 2026-10-31)

## What we are watching

- TikTok, below the minimum for a verdict in Q3 2026; we read it again when it has more orders. (Paid social team, re-check 2026-11-15)

## The one ask

Keep Meta prospecting at its current budget until the keyword test is judged on Nov 11, 2026.

## Still unknown

- Attributed revenue is shared credit, not proof that the ads caused the sales; the paused-keyword test is how we find out.

---

Prepared from Attribution data read on 2026-10-08 (no new data pulled).

Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate the brain by saving preferences to a Claude Project or forking it from the [GitHub repo](https://github.com/attribution/brain).

## Appendix: where every figure comes from

### Every figure on the summary page

Rounded on the page; the full figure is the one the report or calculation gave.

| Figure | On the page | Full figure | Source |
|---|---:|---:|---|
| Revenue, Q3 2026 | $412.9K | $412,880.50 | 1 (R1) |
| Revenue, Q2 2026 | $389.1K | $389,140.20 | 1 (R1) |
| Revenue, Q3 2025 | $351.9K | $351,902.10 | 2 (R2) |
| Revenue change, Q3 2026 vs Q2 2026 | +6.1% | +6.1% | 1 (R1) |
| Revenue change, Q3 2026 vs Q3 2025 | +17.3% | +17.3% | 5 (D1) |
| Ad spend, Q3 2026 | $96.4K | $96,410.00 | 1 (R1) |
| Ad spend change, Q3 2026 vs Q3 2025 | +9.2% | +9.2% | 6 (D2) |
| Return on ad spend, Q3 2026 | 4.28x | 4.28x | 3 (R3) |
| Profit after ad spend, Q3 2026 | $316.5K | $316,470.50 | 1 (R1) |
| Revenue from paid channels, Q3 2026 | $268.3K | $268,300.00 | 7 (D3) |
| Revenue from unpaid channels, Q3 2026 | $144.6K | $144,580.50 | 8 (D4) |
| Generic search keywords spend, Q3 2026 | $3.4K | $3,412.60 | 3 (R3) |
| Meta revenue, Q3 2026 | $58.2K | $58,210.40 | 3 (R3) |
| Share of Q3 2026 revenue with no traceable source | 14.2% | 14.2% | 9 (D5) |
| Spend, Mar 2026 spend month | $18.2K | $18,200.00 | 4 (R4) |
| Earned so far, Mar 2026 spend month | $24.4K | $24,410.75 | 4 (R4) |
| Spend, Apr 2026 spend month | $17.7K | $17,650.40 | 4 (R4) |
| Earned so far, Apr 2026 spend month | $22.0K | $21,980.10 | 4 (R4) |
| Spend, May 2026 spend month | $19.0K | $19,020.00 | 4 (R4) |
| Earned so far, May 2026 spend month | $20.1K | $20,115.60 | 4 (R4) |
| Spend, Jun 2026 spend month | $21.5K | $21,480.25 | 4 (R4) |
| Earned so far, Jun 2026 spend month | $18.7K | $18,740.90 | 4 (R4) |

### Reports, calculations and settings

1. R1 · Report: Revenue, spend and profit, Q3 2026 against Q2 2026 (all channels).
   https://dashboard.attributionapp.com/reports/poll/example-0001 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-07-01..2026-09-30 · B 2026-04-01..2026-06-30`
2. R2 · Report: Revenue and spend, Q3 2026 against Q3 2025 (all channels).
   https://dashboard.attributionapp.com/reports/poll/example-0002 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-07-01..2026-09-30 · B 2025-07-01..2025-09-30`
3. R3 · Report: Channel performance, Q3 2026.
   https://dashboard.attributionapp.com/reports/poll/example-0003 - `get_dashboard_report · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · 2026-07-01..2026-09-30`
4. R4 · Report: What each month's spend has earned so far, March to June 2026 spend months.
   https://dashboard.attributionapp.com/reports/poll/example-0004 - `get_cohort_report · "Net Revenue - Marketer Spend" (5679) · forward · Date range · linear · Order Paid · 2026-03-01..2026-06-30 · Month`
5. D1 · The brain's calculation: Revenue change, Q3 2026 against Q3 2025. Inputs: $412,880.50 (Q3 2026) and $351,902.10 (Q3 2025), both from report 2. Method: (this year minus last year) divided by last year.
6. D2 · The brain's calculation: Spend change, Q3 2026 against Q3 2025. Inputs: $96,410.00 and $88,300.40, report 2. Method: (this year minus last year) divided by last year.
7. D3 · The brain's calculation: Revenue from channels with spend, Q3 2026. Inputs: the revenue of every channel row with spend above zero, report 3. Method: sum.
8. D4 · The brain's calculation: Revenue from channels without spend, Q3 2026. Inputs: total revenue $412,880.50 (report 1) and paid revenue $268,300.00 (calculation 3). Method: total minus paid.
9. D5 · The brain's calculation: Share of Q3 2026 revenue with no traceable source. Inputs: Unknown Source revenue and total revenue, report 3. Method: Unknown Source divided by total.
