# Plan ledger - SYNTHETIC FIXTURE (no customer topology)

Authored for the recap golden (SPEC §18, eval/advisory.test.ts). Every name,
figure, and link below is synthetic. Shape follows `shared/config-resolution`,
Plan and test ledger.

- brain: b2b-enterprise-slg
- project: Synthetic B2B Project (EXAMPLE-PROJECT)
- created: 2026-06-15
- framework: shared/decision-framework (generic default, not customized)

## (a) Standing plan

### P-20260929 (current)
Prescribed 2026-09-29 by break-even payback by channel (R1 - get_cohort_report · view "B2B Look-Forward (Marketer Spend)" · linear · Won Deal (synthetic) · cohorts 2026-03-01 to 2026-07-31).

1. Fix tracking and identity resolution first. Unknown Source carries $455,000 of revenue (as your revenue setting counts it) (R2), above the alert share (per DF-LADDER). Confidence: high.
2. Pause the zero-return keyword groups "Search - Generic Terms" and "Search - Competitor Terms" for one sales cycle - as a test, not a cut (per DF-TEST). Tests T-20260929-01 and T-20260929-02.
3. Re-read the youngest cohorts (2026-06, 2026-07) before judging them (per DF-MATURITY). Re-check: 2026-10-29 (brain-derived: cohort window end 2026-07-31 + 90-day sales cycle, code tool).

Watch (your own call, recorded 2026-10-06 - not a brain recommendation): you turned off "Channel Echo - Paid Social" outright. Watched: won deals from every source, same view / model / event (re-run R2's call). Re-check: 2026-12-05 (brain-derived: recorded 2026-10-06 + 60 days, code tool).

Verification note recorded with the plan: the zero on "Search - Competitor Terms" was re-read on the backward long-window view (R3) and held; the plan did not change.

### P-20260615 (superseded by P-20260929)
1. Pause "Channel Delta - Display" for one sales cycle - as a test, not a cut (per DF-TEST). Test T-20260615-01.

## (b) Tests

### T-20260929-01 - Pause "Search - Generic Terms" as a test (pause-and-watch)
- status: active
- prescribed: 2026-09-29 by break-even payback by channel (R2 - get_dashboard_report · view "B2B Look-Forward (Marketer Spend)" · linear · Won Deal (synthetic) · 2026-06-01 to 2026-08-31)
- action as prescribed: Pause the zero-return keyword groups for one sales cycle - as a test, not a cut. (per DF-TEST)
- baseline: won deals from every source in the "Search - Generic Terms" segment = 4, 2026-06-01 to 2026-08-31 (B1 - get_dashboard_report · view "B2B Look-Forward (Marketer Spend)" · linear · Won Deal (synthetic) · 2026-06-01 to 2026-08-31 · segment filter)
- adjudicating metric: won deals from every source in the segment, plus the Unknown-Source share, same view / model / event (re-run B1's call over detected start to re-check)
- decision rule: restore if won deals fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-12-28 (brain-derived: prescribed 2026-09-29 + 90-day sales cycle, code tool)
- execution: DATA-VERIFIED · spend on "Search - Generic Terms" served $0 from the week of 2026-09-28 · verified through the week of 2026-10-12 (S1 - get_dashboard_report weekly, scoped to the keyword group) · buyer confirmed intent and scope 2026-10-06: "Both keyword groups are paused in every campaign."
- outcome notes: none yet

### T-20260929-02 - Pause "Search - Competitor Terms" as a test (pause-and-watch)
- status: active
- prescribed: 2026-09-29 by break-even payback by channel (R2)
- action as prescribed: Pause the zero-return keyword groups for one sales cycle - as a test, not a cut. (per DF-TEST)
- baseline: won deals from every source in the "Search - Competitor Terms" segment = 3, 2026-06-01 to 2026-08-31 (B2 - get_dashboard_report · same view / model / event · segment filter)
- adjudicating metric: as T-20260929-01, for this segment
- decision rule: restore if won deals fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-12-28 (brain-derived: prescribed 2026-09-29 + 90-day sales cycle, code tool)
- execution: DATA-VERIFIED · spend on "Search - Competitor Terms" served $0 from the week of 2026-09-28 · verified through the week of 2026-10-12 (S2 - get_dashboard_report weekly, scoped to the keyword group) · buyer confirmed intent and scope 2026-10-06: "Both keyword groups are paused in every campaign."
- outcome notes: none yet

### T-20260615-01 - Pause "Channel Delta - Display" as a test (pause-and-watch)
- status: adjudicated-kept
- prescribed: 2026-06-15 by break-even payback by channel
- action as prescribed: Pause Channel Delta display for one sales cycle - as a test, not a cut. (per DF-TEST)
- baseline: won deals from every source in the display segment = 6 (A1 - get_dashboard_report · same view / model / event · 2026-03-01 to 2026-05-31)
- decision rule: restore if won deals fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-09-13 (brain-derived: prescribed 2026-06-15 + 90-day sales cycle, code tool)
- execution: DATA-VERIFIED · spend served $0 from the week of 2026-06-15 · verified through the week of 2026-09-07 · buyer confirmed intent and scope 2026-06-22
- outcome notes: adjudicated 2026-09-14. Won deals from every source in the segment = 6 (A2 - same call, 2026-06-15 to 2026-09-13); the rule says keep it off. Status: adjudicated-kept.

## (c) Covariates

(none recorded)

## Links (each with its report call)

- R1: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R1?cohort_report_id=EXAMPLERECAPR100000000000000000000 - get_cohort_report · view "B2B Look-Forward (Marketer Spend)" · linear · Won Deal (synthetic) · cohorts 2026-03-01 to 2026-07-31 · period Month
- R2: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R2?dashboard_report_id=EXAMPLERECAPR200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31
- R3: https://app.attributionapp.com/reports/EXAMPLE-RECAP-R3?dashboard_report_id=EXAMPLERECAPR300000000000000000000 - get_dashboard_report · backward long-window view · linear · Won Deal (synthetic) · 2026-06-01 to 2026-08-31 · scoped to "Search - Competitor Terms"
- B1: https://app.attributionapp.com/reports/EXAMPLE-RECAP-B1?dashboard_report_id=EXAMPLERECAPB100000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31 · "Search - Generic Terms" segment
- B2: https://app.attributionapp.com/reports/EXAMPLE-RECAP-B2?dashboard_report_id=EXAMPLERECAPB200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-01 to 2026-08-31 · "Search - Competitor Terms" segment
- A1: https://app.attributionapp.com/reports/EXAMPLE-RECAP-A1?dashboard_report_id=EXAMPLERECAPA100000000000000000000 - get_dashboard_report · same view / model / event · 2026-03-01 to 2026-05-31 · display segment
- A2: https://app.attributionapp.com/reports/EXAMPLE-RECAP-A2?dashboard_report_id=EXAMPLERECAPA200000000000000000000 - get_dashboard_report · same view / model / event · 2026-06-15 to 2026-09-13 · display segment
