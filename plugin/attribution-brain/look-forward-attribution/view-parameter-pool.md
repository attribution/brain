## 1. A view is a parameter pool, not a report definition

A saved view holds no report type: it is a pool of parameters each report draws from, and which apply depends on
**the attribution type and the report**. A stored value the current report and type don't use is **not applicable**,
not stale, not a bug and not a signal.

**The rule for agents (the parameter-pool rule):** decide which parameters apply from the type and the report, then
read those. Never infer applicability, or a view's purpose, from which fields are present or absent in the served
record. Never explain a result by a parameter that doesn't apply to it.

### Parameter relevance by report

Vendor-confirmed. The comparison report is identical to the dashboard. Skills cite this table; they do not copy it.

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

**The Cohort report is revenue-only.** Never narrate or scope a cohort result by the conversion event or event
property filter; the fractional-conversion trap does not arise, the revenue gap still does. Never explain a cohort
spend change by the traffic option.

**Which forward view serves the cohort read (the one statement every skill follows).**
A look-forward view **narrowed only by its conversion event or an event property filter** **serves the cohort read**
(the cohort report ignores both), the same as an unnarrowed forward view on that revenue setting. A forward view
**narrowed by its revenue group** is **a different basis**: reading it is asked first (the ask-then-write rule in
`../../always-on.md`), and its result says what the revenue covers. Its direction is still checked first (the
look-forward rule for cohorts in `../../always-on.md`). The briefing's payback read and the dashboard's earned-back
line name the view they used: exactly in the audit line, and on the page in the earned-back caption.

The cutoff event applies only under "Include all Direct Traffic until Cutoff Event" and "Exclude all Traffic after
Cutoff Event."

**First-time purchasers follows the view's type** (section 12): read the type from the line under the title on every
call, and on a backward run name the lookback window it ran with.

**Paths under Lifetime:** conversions after the visitor's next visit past the range are added; touchpoints stay
inside the range.

### Three settings, three jobs

| Setting | Decides | Values |
|---|---|---|
| **Attribution type** (+ window or scope) | Which visits and which conversions the date range lets in | Lookback Window (presets 30 and 90 days, or any custom value 1 to 365); Marketer Spend View (Date range or Lifetime scope) |
| **Traffic option** (+ cutoff event) | Which of those visits may take credit | Include all; Exclude all Direct; Include Direct until cutoff; Exclude all traffic after cutoff |
| **Attribution model** | How credit splits among the visits that may take it | Linear, First Touch, Last Touch, Time Decay, Position-Based |

Only the model, conversion event and date range can be overridden per call. To change the type, window, scope, traffic
option, cutoff event or revenue group, use a different saved view.
