## 1. A view is a parameter pool, not a report definition

A saved view does **not** contain a report type. It is storage for report settings: a pool of
parameters that each report draws from. Which parameters apply depends on **the attribution type
selected and the report the view is applied to**. So a view can legitimately hold a
`lookback_window` and a `look_forward_scope` at the same time, a cutoff event while its traffic
option is Include all, or an aggregation period that the dashboard never uses. A stored value
that the current report and type don't use is **not applicable**, not stale, not a bug and not a
signal (vendor-confirmed).

**The rule for agents (the parameter-pool rule):** decide which parameters apply from the type and
the report, then read those. Never infer applicability, or a view's purpose, from which fields
are present or absent in the served record. Never explain a result by a parameter that doesn't
apply to it.

### Parameter relevance by report

Vendor-confirmed. The comparison report is
identical to the dashboard (it runs two dashboard reports; only the dates differ). Skills cite
this table; they do not copy it.

| Parameter | Dashboard / Comparison | Cohort | First-time purchasers | Paths |
|---|---|---|---|---|
| Date range | yes | yes | yes | yes |
| Attribution type | yes | yes; must be forward (refuse on backward) | yes: runs with the view's type (section 12) | yes: changes which conversions and visits are included |
| Lookback window | when backward | when backward (never valid here) | when backward (API default 30 days if the view has none) | when backward |
| Look-forward scope | when forward | when forward | when forward | when forward |
| Conversion event | yes | **no** | no (all revenue events in the group count) | yes |
| Revenue group | yes | yes (filters revenue) | yes (its scoping mechanism) | **no**: revenue is what the conversion events themselves carry |
| Traffic option | yes | yes, **revenue only; spend ignores it** | yes | yes |
| Attribution model | yes | yes (revenue is split by the model) | yes | **no**: the code never reads it |
| Cutoff event | when the traffic option uses one | same | same | same |
| Aggregation period | **no** | yes (view's period unless passed) | yes (same) | no |
| Event property filter | yes | **no** (it filters conversions; cohort computes none) | refused on property-filtered views | yes |

**The Cohort report is revenue-only.** It computes no conversions, which is why it ignores the
conversion event and the event property filter. Never narrate or scope a cohort result by either.
The Lifetime fractional-conversion trap therefore does not arise there; the rows-vs-collected
revenue gap still does. The traffic option changes cohort **revenue**, never cohort **spend**:
never explain a cohort spend change by the traffic option.

**Which forward view serves the cohort read (the one statement every skill follows).**
A look-forward view **narrowed only by its conversion event or an event property filter** (a form
setup filtered to one page, say) **serves the cohort read**: the cohort report ignores both (this
table; the report's own description lists
what it takes from the view, attribution type, look-forward scope, lookback, traffic option, cutoff
event and revenue group, and no event filter), so its earned-back is the cohort of the view's revenue
setting, the same as an unnarrowed forward view on that revenue setting. A forward view **narrowed by
its revenue group** (one product's revenue) is **a different basis**: reading it is asked first
(the ask-then-write rule in `../../always-on.md`), and its result says what the revenue covers. Its direction is still checked
first (the look-forward rule for cohorts in `../../always-on.md`). The briefing's payback read and the dashboard's earned-back line follow
this statement and name the view they used: exactly in the audit line, and on the page in the
earned-back caption.

The cutoff-event row is general: the cutoff event applies only under "Include all Direct Traffic
until Cutoff Event" and "Exclude all Traffic after Cutoff Event."

**First-time purchasers follows the view's type** (section 12). On a backward view it reads the
view's lookback window (30 days when the view has none); on a forward view the stored lookback is
inert and the report reads like a cohort. Read the type from the line under the report's title on
every call, and on a backward run name the lookback window it ran with.

**Paths under Lifetime:** conversions after the visitor's next visit past the range are added;
touchpoints stay inside the range.

### Three settings, three jobs

For the attribution reports, three independent settings decide a number. None can be overridden
per report call; all are read from the saved view server-side.

| Setting | Decides | Values |
|---|---|---|
| **Attribution type** (+ window or scope) | Which visits and which conversions the date range lets in | Lookback Window (presets 30 and 90 days, or any custom value 1 to 365); Marketer Spend View (Date range or Lifetime scope) |
| **Traffic option** (+ cutoff event) | Which of those visits may take credit | Include all; Exclude all Direct; Include Direct until cutoff; Exclude all traffic after cutoff |
| **Attribution model** | How credit splits among the visits that may take it | Linear, First Touch, Last Touch, Time Decay, Position-Based |

Only the model, conversion event and date range can be overridden per call. To change the type,
window, scope, traffic option, cutoff event or revenue group, use a different saved view.

---
