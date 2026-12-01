<!-- Pinned reference: over the step cap, staging is the default. SYNTHETIC: eval/synthetic-fixtures/staged-tests/. Two pause tests each sit under the 25% cap and together exceed it. The zero-everywhere LinkedIn groups rank first and go in the box; the Google campaign, which has deals entering the pipeline, is queued as the next test, not running yet, with its trigger and dates. Excerpt: the reads and section 5 only. -->
**The reads behind this section**

- **[R1] Won deals, main count: last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-ST-W1?dashboard_report_id=EXAMPLESTW1000000000000000000000000000000)
  `Audit: get_dashboard_report · "Won Deals - New Business 90d" (<won_new_business_90d_view_id>) · backward · lookback 90d · linear · Won Deal (synthetic) · 2026-07-01→09-30 · why: the settled verdict read, one full cycle`
- **[R2] Deals entering the pipeline: last quarter**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-ST-P1?dashboard_report_id=EXAMPLESTP1000000000000000000000000000000)
  `Audit: get_dashboard_report · "Default View" (<default_view_id>) · backward · lookback 90d · linear · Deal Created (synthetic) (override) · 2026-07-01→09-30 · why: the pipeline measure for the zero check`

## 5. What you should do

1. **Pause the LinkedIn campaign groups "Thought Leadership" and "Website Visits" for one sales cycle - as a test, not a cut.**
   *Why: $60,000.00 of spend last quarter (the brain's calculation: 40,000.00 + 20,000.00, [R1]) with nothing on any measure: no won deals [R1] and no deals entering the pipeline [R2] (our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result). Confidence: moderate - a later visit can take over credit.*
   **Plan** - judge by: deals entering your pipeline from every source, plus the untraced share (re-run counted the same way as [R2]) · re-check: 2027-01-05 (the brain's calculation: 2026-10-07 + 90-day sales cycle) · reverse: if deals entering the pipeline fall more than 20% below last quarter's baseline, restore the spend.

**The next test, not running yet: pause the Google Ads campaign "Search - Generic" for one sales cycle.**
   *Why: $50,000.00 of spend last quarter at 0.00x [R1], but 4.0 deals entered the pipeline from it [R2], so it ranks after the groups at zero on every measure (our rule: we cap how much spend moves at once).*
   **Trigger** - starts on 2027-01-05, once the LinkedIn test is judged, so the two pauses never overlap and a drop in deals entering the pipeline can be pinned on one of them · re-check: 2027-04-05 (the brain's calculation: 2027-01-05 + 90-day sales cycle).

Together the two tests would move 27.5% of last quarter's spend (the brain's calculation: 60,000.00 + 50,000.00 of 400,000.00), over the 25% per-period cap on spend changes (our rule: we cap how much spend moves at once), so they run one after the other. If you'd rather run both now, say so: that's your call.

Our rules: your decision framework - the generic default, which you haven't customized.
`Audit: framework rules - 1 DF-FLOOR, DF-TEST, DF-STEP`
