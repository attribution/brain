<!-- Pinned reference (../../config-resolution.md, The outcome block and In Flight and Decided; ../../decision-framework.md, Adjudicating a test, step 5; ../orientation/SKILL.md, A5c step 6; ../recap/SKILL.md, Tests). SYNTHETIC account Acme (project 1234), a chat inside the Acme Project with the Projects tool. Part 1: on its re-check date the pause test is re-read on its recorded basis; the outcome block is shown, the customer says yes, and the plan doc is written once, the entry moved from In flight to Decided. Part 2: the recap's Tests read In flight and Decided straight from the plan doc. Part 3: the plan doc as written, its first lines carrying the project id. Part 4: on 2027-05-10, more than 180 days after the test's outcome, a save that adds a new entry also folds that Decided entry to one line, shown in the same preview and written in the same one write. Part 5: a turn that saves nothing writes nothing and folds nothing. -->
## Part 1 - the re-check settles the test

**Customer:** Re-read the Display - Prospecting pause test.

**Brain:**

> **Analysis: plan re-read - the Display - Prospecting pause test**

[Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0101)

Orders across all channels came in at 612 for Oct 19 to Nov 1, against the baseline of 598 [R1]. The rule said restore Display - Prospecting if orders fell more than 5% below the baseline; they did not fall, so the rule says keep it paused.

The outcome I'd record, the plan's only change:

```
- outcome (2026-11-02):
  - read: R1 (https://dashboard.attributionapp.com/reports/poll/example-0101 - get_dashboard_report · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · 2026-10-19..2026-11-01)
  - against the baseline: 612 orders against 598 orders, Oct 19 to Nov 1 against Oct 5 to 18 (up 2.3%, the brain's calculation: (612 - 598) / 598)
  - reversal rule: did not fire
  - what was done next: kept
```

Its status moves to decided: kept, under Decided. Nothing is saved until you say yes.

`Audit: plan re-read · T-20261019-01 · recorded basis kept · python3 · framework rule DF-TEST`

**Customer:** yes

`Audit: tool calls: Projects project_read path acme/plan.md · Projects project_write path acme/plan.md content (the whole doc)`

**Brain:** Saved to acme/plan.md.

## Part 2 - the recap reads the plan doc

**Customer:** Recap this for my boss.

**Brain (the recap's Tests, from the plan doc):**

### Tests

- **In flight:** the tracking re-check on Microsoft consumer search, owner the search team, re-check Nov 9 [3].
- **Decided:** pausing Display - Prospecting: kept. Orders came in at 612 against a baseline of 598 over Oct 19 to Nov 1, so the rule to restore it did not fire [4].

## Part 3 - the plan doc as written

```
# Plan for Acme (project 1234)
project_id: 1234
format_version: 2

## In flight

### W-20261019-01 - Tracking re-check on Microsoft consumer search
- status: running
- re-check: 2026-11-09

## Decided

### T-20261019-01 - Pause "Display - Prospecting" as a test (pause-and-watch)
- status: decided: kept
- judged on: orders, same view / model / event
- decision rule: restore if orders fall more than 5% below the baseline; keep off if it holds
- outcome (2026-11-02):
  - read: R1 (https://dashboard.attributionapp.com/reports/poll/example-0101 - get_dashboard_report · "Net Revenue" (5678) · backward · 30d · linear · Order Paid · 2026-10-19..2026-11-01)
  - against the baseline: 612 orders against 598 orders (up 2.3%, the brain's calculation)
  - reversal rule: did not fire
  - what was done next: kept
- audit: framework rule: a test settles an unclear result
```

## Part 4 - the fold, inside a save that was writing anyway

**Customer (2027-05-10):** Save the new Search - Brand step test to my plan.

**Brain:**

The plan's change, the new entry:

```
### T-20270510-01 - Raise "Search - Brand" by 25% as a step test
- status: proposed
- re-check: 2027-06-07
```

As part of this same save, one Decided entry is more than 180 days past its outcome, so it folds to one line:

```
- T-20261019-01 · Pause "Display - Prospecting" as a test (pause-and-watch) · decided: kept · 2026-11-02
```

Nothing is saved until you say yes.

**Customer:** yes

`Audit: tool calls: Projects project_read path acme/plan.md · Projects project_write path acme/plan.md content (the whole doc, the new entry and the fold in one write)`

**Brain:** Saved to acme/plan.md.

## Part 5 - no save, no fold

**Customer (2027-05-10, a later chat):** How did last week go?

`Audit: tool calls: get_dashboard_comparison (one read). No Projects write: nothing was saved this turn, so nothing folds, however old a Decided entry is.`

**Brain (its close):** Next: on 2027-06-07, ask me to re-read the Search - Brand step test.
