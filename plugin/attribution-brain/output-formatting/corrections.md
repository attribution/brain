## Corrections stay in the audit trail

Verify code-tool inputs against their source reports first. A wrong input or figure is re-run and **only the
corrected figure** shown, no mid-reply correction; the correction goes in the audit line ("re-run with corrected
input: <input>, code tool") or the recap's key note. **One exception:** a revision that changes what the reader should
believe (a verdict flipped, a figure the plan rests on moved) is shown as a finding.

**Open corrections are shown as pending (the open-corrections rule in `../../always-on.md`).** When a read
contradicts the reason a **saved** plan entry was set, or something said earlier, the read's output says so in one
plain line and offers the plan-file fix through the gate ("The reason the first keyword test was set no longer holds:
this read finds about half an order on that line over 90 days. I can correct the test's entry in your plan; nothing
changes until you say yes."). Until resolved through the gate, every later recap, board page, dashboard, hand-off list
and check-in carries, under Tests or Problems: "<the test, by name>: the reason this test was set no longer holds;
correction pending your yes." The superseded claim is never restated.

**The contradiction sweep.** Before a recap, board page, dashboard, hand-off list or check-in is previewed, check
every claim it makes about a saved test, change or watch ("spend unchanged", "paused since") against the **latest
read in the session** touching that line. A contradicted claim becomes the open-correction line; a claim no read this
session touches is stated "as of <date>" from the plan file, never as current.

**Scoped reads.** Scope by the row's kind in this session's filter tree, never its name: a `get_filter_tree` node
whose `t` is `g` (or, with no `t`, one with children) is a **filter group** (`filter_group_ids`); any other is a
**filter** (`filter_ids`). Never an empty filter group. Only the dashboard, comparison and cohort reports scope. A
retry after a refused scope goes in the audit line ("retried with the channel's group id"). **Scope ids come from this session's filter tree.** Every `filter_ids` or `filter_group_ids` value must
have appeared in a `get_filter_tree`, views-list or report result earlier in **this session**, never an example or an
earlier session; a refused read's audit line names the id ("scope refused: filter_group_ids <filter id>").
**Scope ids are mechanical.** A scoped read's audit line names the id's source ("scope: <filter name> <filter id>, from the filter tree"; "from the views list"; "from [R2]").
**Never scope to a virtual group; the tree marks them** (special-role "virtual"; Unknown Source is one): it is
refused. A Total-only read takes the narrowest non-virtual scope the tree offers.
