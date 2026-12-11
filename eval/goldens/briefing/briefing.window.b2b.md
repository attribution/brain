<!-- Pinned reference (../../basis-selection.md, Computed, not reasoned): on the SYNTHETIC company Acme (project 1234), B2B, as of Oct 22, 2026, a Claude chat. The window mode (get_brain_windows) returned the last full calendar quarter and, as the window line's bound, your sales cycle (never "horizon" on B2B); section 1's audit carries the line word for word, the same line the B2B page's appendix carries (dashboard.b2b's fixture and snapshot). Excerpt only. -->
## Section 1 - the main read and the study audit

- **[R1] Won deals by channel and campaign, Jul 1 to Sep 30, 2026** (the last full quarter)
  [Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0101)
  `Audit: get_dashboard_report · "Closed Won" (5678) · backward · lookback 365d · linear · Deal Won · 2026-07-01 to 2026-09-30 · why: the main read, the last full quarter (shared study window); deals younger than your sales cycle are still maturing`
- **[R2] Your whole pipeline: that quarter against the quarter before**
  [Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0102)
  `Audit: get_dashboard_comparison · "Closed Won" (5678) · backward · lookback 365d · linear · Deal Won · A 2026-07-01 to 2026-09-30 vs B 2026-04-01 to 2026-06-30 · why: the topline first`
- **[R3] Your whole pipeline: that quarter against the same quarter last year**
  [Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0103)
  `Audit: get_dashboard_comparison · "Closed Won" (5678) · backward · lookback 365d · linear · Deal Won · A 2026-07-01 to 2026-09-30 vs B 2025-07-01 to 2025-09-30 · why: seasonality`

`Audit: window: 2026-07-01 to 2026-09-30, calculated by Attribution (as of 2026-10-22, sales cycle 90 days)`
`Audit: Study reads: 5 of 5 (presence check: the main read [R1], already the widest backward view that counts revenue this way; tie-breaker: none, no other backward view counts revenue this way). Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool. Shares and sums: code tool, inputs shown inline. Calculations: python3. Reads issued together: 4 (R2 to R5). Settings: generic (none saved); yours: none. Dating reads: 0 of 3.`
