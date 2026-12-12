# DTC Ecommerce - Decision Framework Overrides

Only the DTC brain's overrides to the shared framework (`../../decision-framework.md`), keyed by section ID, and the
map to the `brain-config.md` field that supplies each number. Nothing here restates a number. Until customized,
outputs disclose that prescriptions rest on the generic default.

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

- **Minimum duration:** the length of the read that fired it, plus the settling horizon. After a read longer than
  `long_read_days`: `long_read_test_window_days` plus the settling horizon, against the same number of days before
  the pause, same basis, no rate conversion; the long read is the trigger, never the baseline; all three are printed
  with the test. A customer's own test window replaces it.
- **Adjudicating metric:** conversions and revenue in the affected segment from every source, plus the
  Unknown-Source share, on the same view, model, and conversion event as the read that fired the test.

## DF-LADDER - DTC override

- **A zero-return leaf above the floor** (`profit-leak-finder`'s highlighted subset) is a pause-test, never a cut,
  until a test adjudicates it or the zero drill-down completes.
- **Reallocation scenarios are sized, not verdicts.** `budget-reallocation-grounded`'s Aggressive and Moderate
  scenarios describe cut depths; the action box prescribes a scenario as a pause-test set until adjudicated.
