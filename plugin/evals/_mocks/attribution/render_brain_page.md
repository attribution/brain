Page drawn. A client that draws inline pages shows it to the user with this result; the text below is its markdown twin, and the page itself is not in this result.

# Six-month revenue trend

Acme (project 1234) · Apr to Sep 2026, against Apr to Sep 2025 · as of 2026-10-08

## Revenue by month, Apr to Sep 2026 against the same months of 2025

| Month | 2026 | 2025 |
|---|---:|---:|
| Apr | $118,220.40 [1] | $101,840.15 [1] |
| May | $126,480.90 [2] | $109,320.70 [2] |
| Jun | $131,900.25 [3] | $121,150.00 [3] |
| Jul | $128,310.60 [4] | $112,480.35 [4] |
| Aug | $139,770.10 [5] | $118,920.80 [5] |
| Sep (still maturing) | $144,799.80 [6] | $120,501.95 [6] |

September is still settling: late orders are still being matched to the visits that led to them.

---

Analysis: six-month trend (six reads, run on request)

Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate the brain by saving preferences to a Claude Project or forking it from the [GitHub repo](https://github.com/attribution/brain).

## Appendix: where every figure comes from

1. R1 · Report: Revenue, Apr 2026 against Apr 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0021 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-04-01..04-30 · B 2025-04-01..04-30`
2. R2 · Report: Revenue, May 2026 against May 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0022 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-05-01..05-31 · B 2025-05-01..05-31`
3. R3 · Report: Revenue, Jun 2026 against Jun 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0023 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-06-01..06-30 · B 2025-06-01..06-30`
4. R4 · Report: Revenue, Jul 2026 against Jul 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0024 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-07-01..07-31 · B 2025-07-01..07-31`
5. R5 · Report: Revenue, Aug 2026 against Aug 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0025 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-08-01..08-31 · B 2025-08-01..08-31`
6. R6 · Report: Revenue, Sep 2026 against Sep 2025.
   https://dashboard.attributionapp.com/reports/poll/example-0026 - `get_dashboard_comparison · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · A 2026-09-01..09-30 · B 2025-09-01..09-30`
