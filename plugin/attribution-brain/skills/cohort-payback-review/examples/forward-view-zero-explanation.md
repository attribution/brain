<!-- Pinned reference: the correct explanation of a forward-view zero. The mechanism lives in the audit lines; the surface is plain words. -->
Spend with no return yet, on what that spend went on to earn

A channel shows real spend but $0.00 earned when its spend is followed forward
to what it went on to earn. This is a **drill-down offer, never a certainty
stamp**, and it is **NEVER** explained by a forward time-window cap: no such
window exists when spend is followed forward. Revenue keeps accruing with no
time limit. On the default Date range setting a journey stops counting only at
the next visit, or where your setup says a journey ends; on the Lifetime
setting no later visit takes over.

`Audit: mechanism (../../look-forward-attribution.md): on a look-forward (Marketer Spend) view a stored lookback_window is inert (parameter-pool rule); forward accrual has no time cap; forward reach is bounded by the next touch and the view's traffic/cutoff rule under Date range scope, and by no visit under Lifetime scope.`

Work the checks in order of cheapness:

1. **Basis check** - re-read the same spend with credit traced back from each
   sale, counting touches over the longest period any of your measures uses;
   the sales may exist, anchored to the other end of the journey. This only
   tells us whether credit exists at all: the two readings count different
   things, so their amounts are never compared. If even that
   is shorter than your sales cycle, the check is weakened and a zero does not
   clear it.
   `Audit: basis check = the backward view with the widest saved lookback (chosen by config, not name).`
2. **Reassignment** - a later touch may have started a new journey and pulled
   the revenue to it (the next-touch boundary, on the Date range setting only),
   under the rule for where a journey stops counting.
3. **Immaturity** - the dates select the touches, so a recent month has not had
   time to earn; young, not failing.
4. **Tracking** - if none of the above explains it, the touches may carry no
   resolvable identity (untagged, imported from your CRM, heavy Unknown Source);
   diagnose it like any all-zero read.

Only after these does the zero become a finding, and even then it is disclosed as
**possible**, not certain. It is never attributed to spend "falling off the end of
the window," a "30-day lookahead," or being "outside the forward window" - those
mechanisms do not exist when spend is followed forward.

Next: run the basis check first - the cheapest of the four - and report which
check resolves the zero.
