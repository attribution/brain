# B2B Enterprise SLG - Decision Framework Overrides

This file carries **only** the B2B brain's overrides to the shared decision
framework (`../../decision-framework.md`), keyed by section ID, plus the map from
each section to the `brain-config.md` field that supplies its number. The rules
themselves live in the shared core; the numbers live in `brain-config.md` (and
any value you set, saved to your setup after your yes). Nothing here restates a number.

Until you customize the framework, outputs disclose that their prescriptions
rest on the generic default (the framework-selection field in
`brain-config.md` carries the loud marker).

## Section-to-config map

| Section | Number it needs | `brain-config.md` field |
|---|---|---|
| `DF-FLOOR` | The deal count below which a channel carries no verdict | `deal_count_materiality_floor` |
| `DF-FLOOR` (test-eligibility) | The spend over the read window at which a zero-everywhere segment is test-eligible | `zero_segment_test_spend_floor` |
| `DF-MATURITY` | The sales cycle a cohort must age past | `sales_cycle_days` |
| `DF-STEP` | The maximum share of spend moved per period | `max_spend_shift_per_period` |
| `DF-LADDER` (payback verdict) | The break-even target a matured cohort is compared against | `payback_target_months` |
| `DF-TEST` (minimum duration) | One full sales cycle | `sales_cycle_days` |
| `DF-TEST` (decision rule) | How far the adjudicating metric must move against its recorded baseline | `test_moved_threshold` |

## DF-FLOOR - B2B override

- **The measures are won deals and deals entering the pipeline.** A campaign
  group or channel with no won-deal credit and no deals entering the pipeline,
  in every window the study read (the short, main and long won-deal counts and
  the pipeline read), with spend at or above the test spend field over the read
  window, is **test-eligible**: prescribe a pause or holdout test for one sales
  cycle, never a cut and never a watch-only item. Fractional credit or one
  pipeline entry anywhere keeps it a watch.
- **A first test takes the zero-everywhere groups only**: a group that fills the pipeline without
  closing gets its own test later, judged on whether its deals close.

## DF-STEP - B2B override

- **The staging order: zero on every measure first.** When the tests together
  exceed the cap, the first-ranked test is the one on groups at zero on every
  measure (the test-eligible groups, DF-FLOOR - B2B override); a test resting
  on a low return (no won-deal credit, but deals entering the pipeline) comes
  after it. Among equals, the box's order holds.
- **The queued test's trigger.** It starts once the first test is judged, on
  that test's re-check date, so the two changes never overlap and a drop in
  deals entering the pipeline can be pinned on one of them. Its own re-check
  is one sales cycle after its start (code tool).

## DF-MATURITY - B2B override

Read maturity in **months against the sales cycle**, never in weeks. A cohort
younger than one sales cycle is young, not failing: a watch with a re-check
dated one sales cycle past the cohort window's end, or a test.

## DF-TEST - B2B override

- **Minimum duration:** one full sales cycle, so deals the test affects have
  time to be created and to close.
- **Adjudicating metric:** deal creation in the affected segments from every
  source, plus the Unknown-Source share, on the same view, model, and
  conversion event as the read that fired the test.

> **Note (logged; not a rule change).** Deal creation can trip
> "restore" for a channel that fills the pipeline without closing: pausing it
> lowers deals entering the pipeline even if those deals never close. The
> methodology fix is deferred. Interim shape: limit a first test to groups at
> zero on every measure (no revenue on the won-deals read and no deals entering the pipeline);
> pipeline-filling campaigns get their own test later, judged on whether their
> deals close. The first-test limit is a rule (DF-FLOOR - B2B
> override, above); the adjudication fix stays deferred.

## DF-LADDER - B2B override

- **A payback loser hands off to an experiment, not a reallocation.** A
  verdict-eligible channel (above the deal-count floor, matured past the
  cycle) that does not break even inside target is prescribed a pause or
  holdout test (`DF-TEST`). The brain has no B2B reallocation skill: a
  dashboard-basis reallocation would misread recent spend on a long cycle
  (`../../look-forward-attribution.md`).
