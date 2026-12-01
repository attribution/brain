<!-- Pinned reference (../../basis-selection.md): on the SYNTHETIC store Acme (project 1234), as of Oct 8, 2026, a Claude chat. The briefing's main read is the settled 30 days (Sep 2 to Oct 1, the 7-day settling horizon before the as-of date), the window the dashboard draws, so the page asked for afterwards reuses the briefing's main read, comparison, recent-change read and presence check and runs only what it lacks. One window, no duplicate read; the audit line names the reused reads. -->
## Part 1 - the briefing's main read (its head)

- **[R1] Your business by channel, campaign by campaign, Sep 2 to Oct 1, 2026** (the settled 30 days)
  [Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0101)
  `Audit: get_dashboard_report · "Net Revenue" (5678) · look-forward, date range · linear · Order Paid · 2026-09-02 to 2026-10-01 · why: the main read, the settled 30 days (shared study window)`

## Part 2 - the dashboard, later in the same chat

**Customer:** Make me a dashboard.

**Brain:**

This needs a few more reads: the six calendar months, the prior window's total and the first-time read. The rest are the briefing's, on the same window. Running them now.

Here's your dashboard for Sep 2 to Oct 1, 2026: acme-dashboard-2026-10-08a.html (the page), with the same content in acme-dashboard-2026-10-08a.md. Every figure is sourced in the page's appendix, with a link to its report. The plan lives in the briefing and the recap, not on this page.

`Audit: marketing dashboard · as of 2026-10-08 (this session's date) · window: 2026-09-02 to 2026-10-01, python3 (as of 2026-10-08, horizon 7 days), the briefing's · reused from the briefing: R1, R2, R5, R13 (the main read, the comparison, the recent-change read, the presence check) · new reads: R3, R4, R6 to R12 · reads issued together: 9 (R3, R4, R6 to R12) · calculations: python3 · pdf: print from the browser (no fit tool in this session) · settings: generic (none saved)`
