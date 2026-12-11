# B2B Enterprise SLG - Decision Framework Overrides

Only the B2B brain's overrides to the shared framework (`../../decision-framework.md`), by section ID, and the
`brain-config.md` field that supplies each number. Nothing here restates a number. Until customized,
outputs disclose that prescriptions rest on the generic default.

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

- **The measures are won deals and deals entering the pipeline.** A campaign group or channel with neither, in every
  window the study read (short, main and long won-deal counts and the pipeline read), and spend at or above the test
  spend field, is **test-eligible**: a pause or holdout test for one sales cycle, never a cut or a watch-only item.
  Fractional credit or one pipeline entry anywhere keeps it a watch.
- **A first test takes the zero-everywhere groups only**; a group that fills the pipeline without closing gets its own
  test later, judged on whether its deals close.

## DF-STEP - B2B override

- **The staging order: zero on every measure first.** When the tests exceed the cap, the zero-everywhere test ranks
  first, then low-return tests (no won-deal credit, but pipeline entries); among equals, the box's order.
- **The queued test's trigger.** It starts on the first test's re-check date, once that test is judged; its own
  re-check is one sales cycle later (code tool).

## DF-MATURITY - B2B override

Read maturity in **months against the sales cycle**, never weeks. A cohort younger than one sales cycle is young, not
failing: a watch re-checked one sales cycle past the cohort window's end, or a test.

## DF-TEST - B2B override

- **Minimum duration:** one full sales cycle. **Sales cycle not set:** no test length or re-check date here; ask once,
  in plain words, how long deals take to close (never in a scheduled run).
- **Adjudicating metric:** deal creation in the affected segments from every source, plus the Unknown-Source share, on
  the same view, model, and conversion event as the read that fired the test.

## DF-LADDER - B2B override

- **A payback loser hands off to an experiment, not a reallocation.** A verdict-eligible channel (above the
  deal-count floor, matured past the cycle) that does not break even inside target gets a pause or holdout test
  (`DF-TEST`); there is no B2B reallocation skill.
