## Dating a spend change

The brain dates the change; the customer only says why. Never ask the customer when a change happened. Rank the flagged
lines by the size of their spend change (code tool), take the top **three**
(more go to one line: "Spend also moved on <line>, <line> and <line>; ask
me to date them."), and date each with the dating allowance (step 5):
- **The cohort route (semantics vendor-confirmed; switched off).** For a flagged line that is a **filter group**
  (a channel or a campaign row, `../../output-formatting/corrections.md`, Scoped reads; never
  a keyword or ad-group filter) on a session with a spend-forward view:
  `get_cohort_report`, `period: Day`, the last 30 days, `filter_group_ids`
  holding **exactly that one group** (never empty, never two), on the
  spend-forward lens (the look-forward rule for cohorts in `../../always-on.md`): one call per line, read the Spend
  column by day. **This route is switched off**: the comparison route below
  dates every line. TODO: once this route is checked on a live account,
  switch it on. **What
  a Day row's Spend is (vendor-confirmed):** the raw spend
  on that date across every filter in the group, sub-groups included; not
  cumulative, not attributed, not split; only the revenue age columns are
  cumulative. **The caveats, said once with the dates this route gives**, in
  plain words: spend dates are as each platform reports them, with no
  timezone conversion; spend entered by hand for a date range is spread
  evenly across its days, so it never shows a single-day step (a hand-entered
  line is dated to the range, not a day); a group with no cost data shows 0,
  which is checked before it is called a stop (the all-zero rule in `../../always-on.md`).
- **The comparison route (in use).** Beat 1 states the window-level change
  from the read in hand: "Spend on <line> went from $<B> (<dates>) to
  $<A> (<dates>) [Rn]", the two served ends, exact, and
  their periods, never the expression (the expression and its result go in
  the read's audit line: `` `Audit: change = |A − B| ÷ B = <n>%, <runtime>` ``;
  `../../output-formatting/briefing-surface-contract.md`, No math notation on the surface). Beat 2 dates
  it: scoped `get_dashboard_comparison` reads over the last 28 days, **weekly
  windows first** (week 4 against week 3, week 2 against week 1), then **days
  inside the week that moved** (day pairs), at most **6 calls per line and
  2 lines per session** (the two largest; a third flagged line is named in
  one line: "Spend also moved on <line>; ask me to date it."), each read listed
  with its audit line. (Under growth
  in a peak period the ramp read covers the lines past these two: Ramping,
  above.) **Narrow to the
  day:** the weekly reads find the week; the day pairs inside it find
  the day, inside the same 6-per-line cap (a multi-line scoped read counts
  once for each line it covers). Stop at weekly precision only when the cap is
  spent, and say so in the audit note ("weekly precision: the 6 reads for this
  line were spent"). **Beat 2's dating reads run on this route's own cap,
  never on beat 1's dating allowance** (step 5): the allowance is beat 1's and
  is never spent in beat 2 (never stop at the week "to stay
  inside the dating allowance"). Beat 2's audit note reads "Dating reads,
  beat 2: <n> (at most 6 per line, 2 lines)".
- **A line that stopped spending** is dated from the comparison in hand
  (the last window with a spend row) plus at most **one** scoped read, to
  the precision those reads give ("<line> last spent in the week of
  <Monday>", or "on <date>").
**Finding the step (code tool, over the daily or weekly spend rows):** a
step is a day-over-day (or week-over-week) change larger than the step cap
(`max_spend_shift_per_period`) that holds (the mean of the next three
periods against the three before also moves by more than the cap); the
level before and after is the mean daily spend between steps; a stop is the
last day with spend, and a drop to zero is a stop, never a step. State it:
"Spend on <line> stepped up on <date> from $<a> a day to $<b> a day (the
brain's calculation) [Rn]" / "<line> last spent on <date> [Rn]" (each mean to the cent, as the code tool printed it), then ask only **"was this
you, and why?"** (in beat 1 the ask lives in the closing paragraph, so each
beat keeps one question). The customer's why, with the brain's dated change,
is offered for the plan file's Changes you made (`../../config-resolution.md`,
brain-dated K-entries).

**A flagged spend change not in the plan file is asked about first, in every session:** in a later session's one-beat update,
date it as above, state it, and make "was this you, and why?" the update's
single closing question; the update does not prescribe on that line until the
answer.
