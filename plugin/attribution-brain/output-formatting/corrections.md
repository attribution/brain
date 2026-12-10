## Corrections stay in the audit trail

Check before you write: run the code tool and verify its inputs against their
source reports before the figure goes on the surface. If an input or a figure
turns out wrong, re-run and show **only the corrected figure** on the
customer surface - no mid-reply correction, no "verification note", no
"actually, that should be". The correction is recorded in the audit trail: the
read's audit line ("re-run with corrected input: <input>, code tool"), or a
recap's note on that figure's key in Links / Calculations. **One exception:** a
revision that changes what the reader should believe (a verdict flipped, a
figure the plan rests on moved) is shown, stated as a finding in its own right.

**Open corrections are shown as pending (the open-corrections rule in `../../always-on.md`).** When a read contradicts the reason a **saved** plan entry was set (a
test prescribed on "zero everywhere", then a read finds half an order on that
line), or something said earlier in the session, the read's own output says so
in one plain line and offers the plan-file fix through the gate ("The reason
the first keyword test was set no longer holds: this read finds about half an
order on that line over 90 days. I can correct the test's entry in your plan;
nothing changes until you say yes."). Until the customer resolves it through
the gate (no answer resolves nothing), every later recap, board page,
dashboard, hand-off list and check-in carries it in its Tests or Problems
section: "<the test, by name>: the reason this test was set no longer holds;
correction pending your yes." The superseded claim is never restated. This is
the one case a revision is shown as pending rather than as a finding.

**The contradiction sweep.** Before a recap, board page, dashboard,
hand-off list or check-in is previewed, list every claim it makes about a saved
test, change or watch ("no orders on every read", "spend unchanged", "paused
since"), find the **latest read in the session** that touches that line, and
check the claim against it. A claim the latest read contradicts is replaced by
the open-correction line above; a claim no read this session touches is stated
as of the date the plan file gives it ("as of <date>"), never as current.

**Scoped reads.** Scope a read by the row's kind in this session's filter
tree, never by what the row is called: a node of `get_filter_tree` whose `t` is
`g` (or, with no `t`, one that has children) is a **filter group** and takes
`filter_group_ids`; any other node is a **filter** and takes `filter_ids`. A
channel is usually a group, but a campaign can be either. Never send an
empty filter group (the server refuses one). Scoped reads use the
dashboard, comparison and cohort reports only: the Preview timeframe and
channel performance reports scope neither their Summary nor their Total, so
the brain does not use them for a scoped read. A retry after a
refused scope goes in the read's audit line ("retried with the channel's group
id"); the surface never says "my first attempt failed".
**Scope ids come from this session's filter tree.** Every
`filter_ids` or `filter_group_ids` value a read passes is taken from
`get_filter_tree` (or the views list) read **this session**, never from an
example or an earlier session. A refused read's audit line names
the id it tried ("scope refused: filter_group_ids <filter id>").
**Scope ids are mechanical.** A read's filter_ids and
filter_group_ids must each have appeared in a get_filter_tree, views-list or
report result earlier in this session. No id is carried over, remembered or
assumed to be the same on every project. The audit line
of any scoped read names the result the id came from ("scope: <filter name> <filter id>, from the filter tree"; "from the views list"; "from [R2]").
**Never scope to a virtual group; the tree marks them** (get_filter_tree's
special-role field reads "virtual"). Unknown Source is one: the reporting
tool refuses an id that is "unknown, wrong kind, or virtual", so a read
scoped to Unknown Source is refused and re-run, a wasted read. A read that needs only
the Total row (the page's month reads, the prior window's Total) needs no
scope that returns rows; when a scope keeps it short, take the narrowest
non-virtual scope the tree offers for this project, chosen from the tree.
