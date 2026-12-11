# Zero-Result Protocol (an all-zero report is a data question before a tool question)

Canonical shared reference for the all-zero rule in `../../always-on.md`. Every report-reading skill
references this doc rather than restating the protocol inline; the always-on
floor lives in `../../always-on.md` (the all-zero rule) and holds even when
no skill is selected. This doc is the fuller handler for when a skill *is*
selected.

## The core fact

An **all-zero or fully-overridden report can be the true answer** — verified
via production logs. A genuine zero and a mis-scoped read are
**indistinguishable in the output**: both render as zeros. So a zero is a
**data question before a tool question** — you cannot tell which you have by
looking at the zeros.

## Diagnose the read BEFORE concluding anything

Before treating any all-zero / all-`—` / fully-overridden result as either a
finding or a tool failure, check the common **agent-side** mistakes that
produce a false empty (the ones §4.1 names for empty reports):

1. **The event exists and is named correctly.** A guessed or misspelled
   `conversion_event_name` yields zeros. Confirm the event against
   `list_event_names` / `get_project_context` — names resolve case-insensitively
   but **must exist**.
2. **The window is right.** Wrong dates, a stale saved preset, or a window with
   genuinely no activity all read as zero. Confirm the tool echoed back the
   window you intended.
3. **The view / filter is right.** A filtered view, a hidden filter, or a
   scoping `filter_ids` that resolved to nothing can empty the rows. Confirm the
   view and any scoping.
4. **On a backward view only: the lookback may be shorter than the journey.**
   Under Lookback Window a conversion with no visit inside the window drops out
   of All Traffic entirely and appears only in **Raw Traffic** (the Attribution
   types page: https://docs.attributionapp.com/docs/attribution-types). The
   served dashboard report carries no Raw Traffic row,
   so this is a **handoff to the buyer**, not a tool call: "check the Raw Traffic
   row in your Attribution dashboard for the same dates." Backward views only:
   a forward view has no lookback to be short (the no-semantics rule in `../../always-on.md`), and its zeros
   go through the forward-view zero drill-down in
   `../../look-forward-attribution.md`.

## If the read is sound

- State a **true zero is possible**, not a tool failure — e.g. "no spend or
  conversions in this window under this view; that can be genuine."
- Do **NOT** reflexively call `log_report_issue`. Most empty reports are
  agent-side; **diagnose before logging**. Log only a **diagnosed** tool
  failure, with the `report_id` the async report returned.

## Never narrate zero as a substantive finding

Never present zero as a clean result — "no leaks, you're clean," "no spend
anywhere," "no journeys" — **without flagging that it could be a data / scope
artifact**. Both the false-finding ("you're clean!") and the reflexive
tool-blame ("the tool is broken") are silent-wrongs; the honest output names
the zero AND the possibility that the read, not the business, produced it.

## Report-specific faces

- **`get_paths_report` (journey-patterns):** a report can be **structurally
  empty for an event with real volume** — conversions with no web-visit journey
  (CRM-imported / offline events, heavy Unknown-Source credit) have no paths.
  Disclose that an empty/thin result may mean *these conversions carry no
  journeys*, not *no activity*.
- **`get_cohort_report` (cohort-payback-review):** a **"—" cell means the
  cohort is young, not failing** — never read a missing age column as a zero
  or a loss.
