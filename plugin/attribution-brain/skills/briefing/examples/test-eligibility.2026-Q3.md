<!-- Pinned reference: small-N vs test-eligibility, as the briefing renders it. SYNTHETIC: eval/synthetic-fixtures/test-eligibility/. One LinkedIn campaign group is zero on every measure in every window read, with material spend: it is a pause test in the box. The near-misses (pipeline entries, spend under the test line, fractional credit) stay in the watching list. Excerpt: the reads and section 5 only. -->
**The reads behind this section**

- **[R1] Won deals, short count: LinkedIn last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TE-W1?dashboard_report_id=EXAMPLETEW1000000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 30d" (<won_new_business_30d_view_id>) · backward · lookback 30d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · scoped LinkedIn Ads · why: triangulates R2 on a shorter count`
- **[R2] Won deals, main count: LinkedIn last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TE-W2?dashboard_report_id=EXAMPLETEW2000000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 90d" (<won_new_business_90d_view_id>) · backward · lookback 90d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · scoped LinkedIn Ads · why: the settled verdict read, one full cycle`
- **[R3] Won deals, long count: LinkedIn last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TE-W3?dashboard_report_id=EXAMPLETEW3000000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 180d" (<won_new_business_180d_view_id>) · backward · lookback 180d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · scoped LinkedIn Ads · why: triangulates R2 on a longer count`
- **[R4] Deals entering the pipeline: LinkedIn last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-TE-P1?dashboard_report_id=EXAMPLETEP1000000000000000000000000000000)
  `Audit: get_dashboard_report · "Default View" (<default_view_id>) · backward · lookback 90d · linear · Deal Created (synthetic) (override) · 2026-07-01→09-30 · scoped LinkedIn Ads · why: the pipeline measure for the zero check`

## 5. What you should do

1. **Pause the LinkedIn campaign group "Thought Leadership" for one sales cycle - as a test, not a cut.**
   *Why: $35,000.00 of spend last quarter with nothing on any measure: no won deals on the short, main and long counts [R1, R2, R3] and no deals entering the pipeline [R4]. Too few deals for a verdict, but there is no deal for one more to move, so it earns a test (our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result). Confidence: moderate - these ads may work in ways I can't see.*
   **Plan** - judge by: deals entering your pipeline from every source, plus the untraced share, counted the same way as [R4] · re-check: 2027-01-04 (the brain's calculation: 2026-10-06 + 90-day cycle) · reverse: deals entering the pipeline fall 20% or more against the baseline - restore the spend.

Our rules: your decision framework - the generic default, which you haven't customized.
`Audit: framework rules - 1 DF-FLOOR, DF-TEST`

> **Watching, not acting** (under the 3-deal bar)
> - **"Lead Gen - Content" ($28,000.00 last quarter).** No won deals on any count [R1, R2, R3], but 2 deals entered the pipeline from it [R4], so the zero isn't on every measure. Resolves when its deals close or don't; re-read 2027-01-04 (the brain's calculation, as above).
> - **"Brand Video" ($3,200.00 last quarter).** Nothing on any measure [R1, R2, R3, R4], but under the $5,000 spend line where I start recommending a test (a generic starting value). Re-read 2027-01-04.
> - **"Lead Gen - Target Accounts" ($40,000.00 last quarter).** about 2 won deals on the main count [R2] (1.6 exactly): something, but under the 3-deal bar for a verdict. Re-read 2027-01-04.
