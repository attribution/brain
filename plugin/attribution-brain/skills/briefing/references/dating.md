## Dating a spend change

The brain dates the change; the customer only says why. Never ask the customer when a change happened. Rank the flagged
lines by spend change (code tool), take the top **three** (the rest in one
line: "Spend also moved on <line>, <line> and <line>; ask me to date them."),
and date each with the dating allowance (step 5):
- **The cohort route (switched off).** `get_cohort_report`, `period: Day`, the
  last 30 days, `filter_group_ids` holding exactly one group, on the
  spend-forward lens: this route is not used; the comparison route below
  dates every line.
- **The comparison route (in use).** Beat 1 states the window-level change
  from the read in hand: "Spend on <line> went from $<B> (<dates>) to
  $<A> (<dates>) [Rn]", the two served ends, exact, never the expression
  (that goes in the audit line: `` `Audit: change = |A − B| ÷ B = <n>%, <runtime>` ``;
  `../../output-formatting/briefing-surface-contract.md`, No math notation on the surface). Beat 2 dates
  it: scoped `get_dashboard_comparison` reads over the last 28 days, **weekly
  windows first** (week 4 against week 3, week 2 against week 1), then **day
  pairs inside the week that moved**, at most **6 calls per line and 2 lines
  per session** (the two largest; a third: "Spend also moved on <line>; ask me
  to date it."), each read with its audit line (a multi-line scoped read
  counts once per line). Stop at the week only when the cap is spent, saying
  so ("weekly precision: the 6 reads for this line were spent"). **Beat 2's
  dating reads run on this route's own cap, never on beat 1's dating
  allowance**; its audit note reads "Dating reads, beat 2: <n> (at most 6 per
  line, 2 lines)". (Under growth in a peak period the ramp read covers further
  lines: Ramping.)
- **A line that stopped spending** is dated from the comparison in hand plus
  at most **one** scoped read ("<line> last spent in the week of <Monday>", or
  "on <date>").
**Finding the step (code tool, over the daily or weekly spend rows):** a step
is a period-over-period change larger than the step cap
(`max_spend_shift_per_period`) that holds (the mean of the next three periods
against the three before also moves past the cap); levels are mean daily spend
between steps; a drop to zero is a stop, never a step. State it: "Spend on
<line> stepped up on <date> from $<a> a day to $<b> a day (calculated by code)
[Rn]" / "<line> last spent on <date> [Rn]", then ask only **"was this you, and
why?"** (in beat 1, inside the closing paragraph). The why, with the dated
change, is offered for the plan file's Changes you made
(`../../config-resolution.md`, brain-dated K-entries).

**A flagged spend change not in the plan file is asked about first, in every session:** in a later session's update,
date it, state it, and make "was this you, and why?" the update's single
closing question; nothing is prescribed on that line until the answer.
