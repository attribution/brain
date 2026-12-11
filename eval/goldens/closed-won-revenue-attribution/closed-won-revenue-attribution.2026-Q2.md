Analysis: closed-won revenue by channel

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_report · "B2B Default View" · linear · Won Deal (synthetic) · revenue: All Revenue (not verified won-deals-only) · last quarter · why: the revenue-bearing event over a full quarter

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-B2B-WON?dashboard_report_id=EXAMPLEB2BWON000000000000000000000)

### What "revenue" means here
Revenue here is revenue as your revenue setting counts it. I haven't confirmed
that it counts won deals only, so I don't call it closed-won revenue; that is a
correctable assumption. If it counts won deals alone, tell me and I'll say so.

### Headline (from the server Summary)
$2,920,000 in revenue across 30 won deals last quarter. The top driver by
the server Summary is Unknown Source ($2,000,000), then Channel Alpha ($490,000)
and Channel Beta ($150,000); Channel Gamma is the one drain (-$20,000). (Quoted
from the server Summary, not re-ranked or re-summed.)

### Revenue by channel (served values, read verbatim)
| Channel        | Revenue    | Deals | ROAS  | Cost per won deal | Profit (loss) |
| Unknown Source | $2,000,000 | 15    | —     | $0.00             | $2,000,000    |
| Channel Alpha  | $610,000   | 8     | 5.08x | $15,000           | $490,000      |
| Channel Beta   | $250,000   | 5     | 2.50x | $20,000           | $150,000      |
| Channel Gamma  | $60,000    | 2     | 0.75x | $40,000           | -$20,000      |
(ROAS, Cost per won deal, and Profit are server-computed and read verbatim — not
recomputed.)

### Unknown-Source disclosure (load-bearing; never a verdict)
**Unknown Source carried $2,000,000 of the $2,920,000 in revenue** — the
single largest block, and **15 of 30 deals** — far above the 0.25 alert share.
This is **disclosed prominently, never redistributed across channels, and never
ranked as a channel win**: Unknown-Source deals are touchless / CRM-imported, an
identity-resolution reality of B2B, not an acquisition channel you can optimize.
Read the channel attribution below as covering only the **non-Unknown
remainder** — $2,000,000 of this quarter's $2,920,000 is not channel-attributable.

### Small-N (one deal moves every ratio)
Channel Gamma won on **2 deals**, below the minimum of 3 (a Generic B2B
SLG default you haven't customized). So its
attribution is an **observation, not a verdict** — at single-digit deal counts one
deal moves every ratio. Channels above the floor keep their read.

### Maturity
Last quarter's revenue is **understated**: deals lag the sales cycle, so the
most recent period has not yet booked all the deals that will attribute to it.
Read recent revenue as not-yet-settled — a low recent figure is the cycle
lag, **not** a channel failing.

### Do this now
1. **Take the Unknown-Source block to your CRM team first.**
   *Why: $2,000,000 of revenue is touchless — channel attribution covers only
   the visible remainder until identity resolution improves.*
2. **Credit Channel Alpha as the top tracked driver.**
   *Why: it drove $490,000 in attributed profit, the largest non-Unknown
   block. Confidence: high — served, read verbatim.*
3. **Don't act on Channel Gamma — it's below the count floor and still maturing.**
   *Why: too few deals to trust the ratio, and recent revenue lags the sales
   cycle; treat as an observation.*

Next: take the Unknown-Source share to your CRM team — a $2,000,000 touchless
block means channel attribution here covers only the visible remainder, and
closing that gap is a tracking-setup task, not a media decision.
