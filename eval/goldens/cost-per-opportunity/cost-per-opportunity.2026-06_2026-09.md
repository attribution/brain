Analysis: cost per opportunity

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_report · "B2B Default View" · linear · New Opportunity (synthetic) · last 90 days · why: the opportunity event over a full sales cycle

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-B2B-OPP?dashboard_report_id=EXAMPLEB2BOPP000000000000000000000)

### Headline (from the server Summary)
117 opportunities over the window at a blended cost per opportunity of $2,564
(the server's Total Cost Per Conversion, read verbatim — not re-derived). Channel
Alpha is the cheapest at $2,000; Channel Gamma the most expensive at $40,000.
(Quoted from the server Summary, not re-computed.)

### Cost per opportunity by channel (served Cost Per Conversion, read verbatim)
| Channel        | Spend    | Cost Per Conversion (CPO) | Opportunities |
| Channel Alpha  | $120,000 | $2,000                    | 60            |
| Channel Beta   | $100,000 | $4,000                    | 25            |
| Channel Gamma  | $80,000  | $40,000                   | 2             |
| Unknown Source | $0       | $0.00                     | 30            |
(Cost Per Conversion IS cost-per-opportunity — the server divided spend by
opportunity conversions; it is read verbatim, never recomputed.)

### Small-N (one opportunity moves every ratio)
Channel Gamma generated **2 opportunities**, below the minimum of 3 (a
Generic B2B SLG default you haven't customized). So
its $40,000 CPO is reported as an
**observation, not a verdict** — at single-digit counts one opportunity moves the
whole ratio. The served number is shown; no CPO verdict is issued on Channel
Gamma.

### Unknown-Source disclosure (never a verdict)
Unknown Source carried 30 of 117 opportunities and $455,000 of $1,375,000 revenue
over the window — above the 0.25 alert share. This is **disclosed, never
redistributed, and never ranked as a channel win**: Unknown-Source opportunities
are touchless / CRM-imported, an identity-resolution reality of B2B, not an
acquisition channel with a CPO to optimize.

### Target
You haven't set a target cost per opportunity yet, so the served-CPO-vs-target
comparison is skipped — CPO is reported in absolute terms only. Tell me your
target and I can save it, so each channel's served CPO is read against it.

(No opportunity→won rate is produced — that spans two stage events and is the
deferred stage-level half of this brain.)

### Maturity
The most recent portion of this window is still inside the sales cycle, so
recent-period opportunity counts and CPOs are **not final yet** — opportunities are
still landing. Read the latest weeks as not-yet-settled.

### Do this now
1. **Fix identity resolution before comparing channel costs.**
   *Why: Unknown Source carries $455,000 of revenue over the window — well above
   the alert share, so every cost-per-opportunity read above covers the visible
   remainder only.*
2. **Fund Channel Alpha — the cheapest opportunity source.**
   *Why: served cost per opportunity of $2,000 (report link above), the lowest
   tracked. Confidence: high — served, read verbatim.*
3. **Don't act on Channel Gamma's cost — it's below the count floor.**
   *Why: it produced too few opportunities to trust the ratio, so its number is
   an observation, not a verdict.*

Next: tell me your target cost per opportunity so each channel's served CPO
can be read against it, not just in absolute terms.
