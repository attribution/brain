# DTC Ecommerce - Decision Framework Overrides

This file carries **only** the DTC brain's overrides to the shared decision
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
| `DF-FLOOR` | The spend floor below which a leaf carries no verdict | `materiality_floor` |
| `DF-MATURITY` | The settling horizon for a window's returns | `conversion_settling_days` |
| `DF-STEP` | The maximum share of spend moved per period | `max_spend_shift_per_period` |
| `DF-LADDER` (review vs cut candidate) | The action-label thresholds | `kill_loss_threshold`, `fix_loss_threshold` |
| `DF-LADDER` (below target) | The ROAS target a leaf is compared against | `per_channel_targets` |
| `DF-TEST` (minimum duration) | The settling horizon, added to the test window | `conversion_settling_days` |
| `DF-TEST` (a long read's test) | The read length that counts as long, and the window its test runs | `long_read_days`, `long_read_test_window_days` |
| `DF-TEST` (decision rule) | How far the adjudicating metric must move against its recorded baseline | `test_moved_threshold` |

## DF-TEST - DTC override

- **Minimum duration:** a test window the same length as the read that fired
  it, plus the settling horizon, so the test's outcomes have landed before the
  re-check. **A test fired by a long read (the keyword leak
  report's window)**, one longer than `long_read_days`, runs
  `long_read_test_window_days` plus the settling horizon, and its comparison
  baseline is the same number of days before the pause, on the same basis,
  with no rate conversion; the long read is named as the trigger, never as the
  baseline, and all three are printed with the test. Why: a pause as long as
  the long read runs through a whole season with its re-check after it, while
  a line that turns out to be assisting loses revenue the whole time; two full
  weeks are enough for a pause to show on orders from every source, and two
  equal windows compare on one basis. A customer's own test window (the
  setting) replaces it. The B2B brain keeps its sales cycle.
- **Adjudicating metric:** conversions and revenue in the affected segment from
  every source, plus the Unknown-Source share, on the same view, model, and
  conversion event as the read that fired the test.

## DF-LADDER - DTC override

- **A zero-return leaf above the floor** (`profit-leak-finder`'s highlighted
  subset) is a pause-test, never a cut, until a test adjudicates it or the
  zero drill-down completes. The reason: a "pause, no ambiguity" call on
  attributed zeros can be revised once a long-window check surfaces credit
  elsewhere.
- **Reallocation scenarios are sized, not verdicts.** `budget-reallocation-grounded`'s
  Aggressive and Moderate scenarios describe cut depths; the action box
  prescribes a scenario as a pause-test set until adjudicated.
