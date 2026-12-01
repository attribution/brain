# Plan ledger - SYNTHETIC FIXTURE (no customer topology)

Authored for the open-correction check (always-on rule 16;
eval/briefing-two-beats.test.ts). Every name, figure and link below is synthetic.
Shape follows `shared/config-resolution`, Plan and test ledger, in its plain
labels.

- brain: dtc-ecommerce
- project: Synthetic Store (EXAMPLE-PROJECT)
- created: 2026-10-09
- framework: shared/decision-framework (generic default, not customized)

## (a) Standing plan

### P-20261009 (current)
Prescribed 2026-10-09 by keyword leak report (R4, R6).

1. Pause "engraved pens bulk" and "branded notebooks wholesale" for 30 days - as a test, not a cut (our rule: an attributed zero earns a test, not a cut). Tests T-20261009-01 and T-20261009-02.
2. Pause "desk calendars custom" for 30 days - as a test, not a cut (our rule: an attributed zero earns a test, not a cut). Test T-20261009-03.

## (b) Tests

### T-20261009-01 - Pause "engraved pens bulk" as a test (pause-and-watch)
- status: running
- prescribed: 2026-10-09 by keyword leak report (R6 - get_dashboard_report · view "Net Revenue" · linear · Order Paid · 2026-07-10 to 2026-10-07 · scoped to the search channel)
- action as prescribed: Pause "engraved pens bulk" for 30 days - as a test, not a cut. (our rule: an attributed zero earns a test, not a cut)
- why it was set: no orders and no form submissions in every read (R4 30 days, R6 90 days)
- baseline: orders from every source in the search channel = 41.0, 2026-07-10 to 2026-10-07 (B1 - get_dashboard_report · same view / model / event · scoped to the search channel)
- judged on: orders from every source in the search channel, same view / model / event (re-run B1's call)
- decision rule: restore if orders fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-11-08 (the brain's calculation: 2026-10-09 + 30 days)
- execution: not started yet · prescribed 2026-10-09; no complete week since
- outcome notes: none yet
- audit: framework rule DF-TEST

### T-20261009-02 - Pause "branded notebooks wholesale" as a test (pause-and-watch)
- status: running
- prescribed: 2026-10-09 by keyword leak report (R6)
- action as prescribed: Pause "branded notebooks wholesale" for 30 days - as a test, not a cut. (our rule: an attributed zero earns a test, not a cut)
- why it was set: no orders and no form submissions in every read (R4 30 days, R6 90 days)
- baseline: orders from every source in the search channel = 41.0, 2026-07-10 to 2026-10-07 (B1)
- judged on: orders from every source in the search channel, same view / model / event (re-run B1's call)
- decision rule: restore if orders fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-11-08 (the brain's calculation: 2026-10-09 + 30 days)
- execution: not started yet · prescribed 2026-10-09; no complete week since
- outcome notes: none yet
- audit: framework rule DF-TEST

### T-20261009-03 - Pause "desk calendars custom" as a test (pause-and-watch)
- status: running
- prescribed: 2026-10-09 by keyword leak report (R6)
- action as prescribed: Pause "desk calendars custom" for 30 days - as a test, not a cut. (our rule: an attributed zero earns a test, not a cut)
- why it was set: no orders and no form submissions in every read (R4 30 days, R6 90 days)
- baseline: orders from every source in the search channel = 38.5, 2026-07-12 to 2026-10-09 (B2 - get_dashboard_report · same view / model / event · scoped to the search channel)
- judged on: orders from every source in the search channel, same view / model / event (re-run B2's call)
- decision rule: restore if orders fall more than 20% below the baseline; keep off if they hold (threshold: 20%, default)
- re-check: 2026-11-15 (the brain's calculation: 2026-10-16 + 30 days)
- execution: not started yet · prescribed 2026-10-09; no complete week since
- outcome notes: none yet
- audit: framework rule DF-TEST
