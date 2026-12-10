# Zero-Result Protocol (an all-zero report is a data question before a tool question)

The skill-level handler for the all-zero rule in `../../always-on.md`.

## The core fact

An **all-zero or fully-overridden report can be the true answer**, and it looks the same as a mis-scoped read.

## Diagnose the read BEFORE concluding anything

Before calling an all-zero / all-`—` / fully-overridden result a finding or a tool failure, check:

1. **The event exists and is named correctly** against `list_event_names` / `get_project_context`.
2. **The window is right:** the tool echoed back the intended window.
3. **The view / filter is right:** no hidden filter or empty `filter_ids` scope.
4. **On a backward view only: the lookback may be shorter than the journey.** Such conversions appear only in **Raw
   Traffic** (https://docs.attributionapp.com/docs/attribution-types), which the served report lacks, so hand off:
   "check the Raw Traffic row in your Attribution dashboard for the same dates." Forward-view zeros go through the
   forward-view zero drill-down in `../../look-forward-attribution.md`.

## If the read is sound

- Say a **true zero is possible**, not a tool failure.
- Do **NOT** reflexively call `log_report_issue`; log only a **diagnosed** tool failure, with the async `report_id`.

## Never narrate zero as a substantive finding

Never "no leaks, you're clean" **without flagging that it could be a data / scope artifact**, and never blame the tool
by reflex.

## Report-specific faces

- **`get_paths_report` (journey-patterns):** can be **structurally empty for an event with real volume** (offline or
  CRM-imported conversions carry no journeys); say so.
- **`get_cohort_report` (cohort-payback-review):** a **"—" cell means the cohort is young, not failing** — never read
  a missing age column as a zero or a loss.
