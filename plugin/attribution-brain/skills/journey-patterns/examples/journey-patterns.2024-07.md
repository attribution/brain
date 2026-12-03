Analysis: journey patterns

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_paths_report · "Default view" · linear (sent, not used by paths) · Order Paid · 2024-07-01 to 2024-07-31 · labels: channels · why: a full settled month of converting journeys

(Live report — no polling link for this read.)

### Headline (from the server Summary)
360 conversions across 12 distinct paths (the 8 shown below cover 340; the
remaining 20 conversions across 4 smaller paths are the long tail). Most common
path: Facebook → Email → Direct (90 conversions, 25.00%). Top revenue path:
Google → Google → Direct ($42,000). Avg touchpoints per conversion (paths
shown): 2.6. (Quoted from the server Summary, not re-derived.)

Whole-journey basis: these Conversions count whole converting journeys, NOT the
dashboard's fractional multi-touch credit — the two do not match up and are
never mixed in a sum, ratio, or change.

### Patterns (served, read verbatim)
| # | Conversions | Share  | Revenue | Avg Rev | Avg Time to Conv | Touches | Path |
| 1 | 90          | 25.00% | $18,000 | $200.00 | 2 days, 4 hours  | 3       | Facebook → Email → Direct |
| 2 | 70          | 19.44% | $42,000 | $600.00 | 5 days, 1 hours  | 3       | Google → Google → Direct |
| 3 | 55          | 15.28% | $9,900  | $180.00 | 3 hours          | 1       | Organic |
| 4 | 45          | 12.50% | $8,100  | $180.00 | 1 day, 2 hours   | 2       | AI Referral → Direct |
| 5 | 30          | 8.33%  | $7,500  | $250.00 | 4 days           | 4       | Facebook → Facebook → Email → Direct |
| 6 | 25          | 6.94%  | $5,000  | $200.00 | 6 hours          | 2       | Email → Direct |
| 7 | 15          | 4.17%  | $3,300  | $220.00 | 2 days           | 2       | Google → Organic |
| 8 | 10          | 2.78%  | $2,200  | $220.00 | 1 hours          | 1       | Direct |

### Read
Facebook assists heavily — it opens the most common journey (Facebook → Email →
Direct) and appears in the Facebook → Facebook → Email → Direct pattern too,
usually with Email and Direct downstream. Google → Google → Direct is the top
revenue path ($42,000) at a higher Avg Revenue ($600.00). Organic and AI
Referral → Direct convert on short, low-touch journeys. All figures are on the
whole-journey basis above.

### If empty or thin
This report is not empty. Note for future runs: an empty or single-degenerate-
path result would not mean "no activity" — conversions with no web-visit
journey (CRM-imported / offline, or heavy Unknown-Source credit) carry no paths,
which is a data question, not a finding.

### Do this now
1. **Treat Facebook as an assist, not a last-click loser.**
   *Why: it opens the most common journey (Facebook → Email → Direct) at 25.00%
   of conversions — credit it may not get on a last-touch read.*
2. **Protect the Google → Direct revenue path.**
   *Why: it's the top revenue path at $42,000 on longer, higher-value journeys.
   Trigger: revisit if its share slips.*
3. **Read these as whole journeys — never mix with dashboard credit.**
   *Why: paths count whole converting journeys, not fractional multi-touch
   credit; the two never match up.*

Next: re-run with repeated same-channel visits combined, to collapse the repeated Facebook and
Google touches and confirm the distinct assist patterns.
